"""Transparent garment cutouts, computed locally on CPU. Photos are never uploaded.

    python -m pip install -r scripts/requirements-cutouts.txt
    python scripts/cutout_photos.py            # build and validate every cutout
    python scripts/cutout_photos.py --check    # validate the saved PNGs only

The first run downloads public model weights (about 1.1 GB) into --work.
"""
import argparse
import hashlib
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
WARDROBE = ROOT / "public" / "images" / "wardrobe"
PHOTOS = WARDROBE / "photos"
CUTOUTS = WARDROBE / "cutouts"
MATTE_MODEL = "birefnet-general"
PARSER_REPO = "mattmdjaga/segformer_b2_clothes"
PARSER_REVISION = "584abc1e1d260e23c0fc627c5217a09b2b461046"
SKIN = [11, 12, 13, 14, 15]
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

# Hangers and neck forms that the matting model keeps as foreground. Each entry holds the
# photo's SHA-256 prefix, the lowest affected row, and the pixels to erase.
HARDWARE = {
    "argyle sweater": ("aaf21b", 85, lambda y, r, g, b: (y < 48) | ((y < 80) & (r - b > 35))),
    "black sheer blouse": ("5b9dc0", 210, lambda y, r, g, b: y < 196),
    "blush blouse": ("3e4c92", 135, lambda y, r, g, b: (y < 125) & ~((r - g > 12) & (r > 100))),
    "floral skirt": ("d65e8a", 195, lambda y, r, g, b: y < 181),
    "green knit": ("3be060", 125, lambda y, r, g, b: (y < 112) & (r > 150) & (g > 140)),
    "houndstooth": ("95618d", 55, lambda y, r, g, b: y < 43),
    "Pale pink cropped poplin blouse": ("678262", 105, lambda y, r, g, b: (y < 100) & (np.maximum(np.maximum(r, g), b) < 115)),
    "red cardigan": ("bfe378", 470, lambda y, r, g, b: (y < 455) & ((r > 110) | ((y < 440) & (r < 50)))),
}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_rgb(path):
    with Image.open(path) as image:
        return ImageOps.exif_transpose(image).convert("RGB")


def photo_list():
    photos = sorted((p for p in PHOTOS.iterdir() if p.suffix.lower() in EXTENSIONS), key=lambda p: p.name.lower())
    if len({p.stem.lower() for p in photos}) != len(photos):
        sys.exit("Two photos share a stem, so their cutouts would overwrite each other.")
    return photos


class Models:
    def __init__(self, work):
        os.environ["U2NET_HOME"] = str(work / "models")
        os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
        import onnxruntime
        from huggingface_hub import hf_hub_download
        from rembg import new_session

        cpu = ["CPUExecutionProvider"]
        weights = hf_hub_download(PARSER_REPO, "onnx/model.onnx", revision=PARSER_REVISION,
                                  local_dir=work / "models" / "segformer")
        self.parser = onnxruntime.InferenceSession(weights, providers=cpu)
        self.matte = new_session(MATTE_MODEL, providers=cpu)

    def predict(self, image):
        matte = np.array(self.matte.predict(image)[0])
        pixels = np.asarray(image.resize((512, 512), Image.BILINEAR), np.float32) / 255
        pixels = (pixels - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
        tensor = pixels.transpose(2, 0, 1)[None].astype(np.float32)
        logits = self.parser.run(None, {self.parser.get_inputs()[0].name: tensor})[0][0]
        labels = np.array([np.array(Image.fromarray(c).resize(image.size, Image.BILINEAR)) for c in logits])
        return matte, labels.argmax(0).astype(np.uint8)


def disk(radius):
    y, x = np.ogrid[-radius:radius + 1, -radius:radius + 1]
    return x * x + y * y <= radius * radius


def build_alpha(photo, rgb, matte, labels):
    support = matte > 128
    # Only garment-only photos are supported: the matte keeps everything in the foreground,
    # and the parser's clothing classes are unreliable on flat lays, so they are not used to crop.
    skin = np.isin(labels, SKIN)[support].mean() if support.any() else 0
    if skin > 0.02:
        raise ValueError(f"{photo.name}: a person appears to be in frame ({skin:.1%} skin); "
                         "use a garment-only photo")

    rule = HARDWARE.get(photo.stem)
    if rule and not digest(photo).startswith(rule[0]):
        print(f"WARNING {photo.name}: photo changed, hanger rule skipped; review this cutout")
        rule = None
    if rule:
        _, limit, erase = rule
        y = np.indices(support.shape)[0]
        r, g, b = (rgb[..., i].astype(np.int16) for i in range(3))
        support &= ~erase(y, r, g, b)
        # Opening removes leftover wires and hook stubs near the erased hardware.
        support[:limit] = ndimage.binary_opening(support, disk(4))[:limit]

    components, count = ndimage.label(support)
    if not count:
        raise ValueError(f"{photo.name}: no foreground found")
    sizes = np.bincount(components.ravel())[1:]
    support = np.isin(components, np.flatnonzero(sizes >= sizes.max() * 0.04) + 1)

    edge = ndimage.binary_dilation(support, disk(2))
    if rule:
        edge &= support | (matte <= 128)
    alpha = np.where(edge, matte, 0).astype(np.uint8)
    alpha[alpha < 16] = 0
    alpha[alpha > 247] = 255
    return alpha


def padding(width, height):
    return max(8, round(max(width, height) * 0.03))


def cut_out(photo, rgb, matte, labels):
    from pymatting import estimate_foreground_ml

    alpha = build_alpha(photo, rgb, matte, labels)
    colors = rgb.copy()
    partial = (alpha > 0) & (alpha < 255)
    # Remove backdrop tint from soft edges; opaque pixels stay identical to the photo.
    estimated = estimate_foreground_ml(rgb / 255.0, alpha / 255.0)
    colors[partial] = np.clip(estimated[partial] * 255 + 0.5, 0, 255).astype(np.uint8)
    colors[alpha == 0] = 0

    rows, cols = np.nonzero(alpha)
    box = (slice(rows.min(), rows.max() + 1), slice(cols.min(), cols.max() + 1))
    rgba = np.dstack([colors[box], alpha[box]])
    pad = padding(rgba.shape[1], rgba.shape[0])
    return Image.fromarray(np.pad(rgba, ((pad, pad), (pad, pad), (0, 0))), "RGBA")


def locate(source, crop, solid):
    """Find where the crop sits in the photo, requiring exact color on every opaque pixel."""
    ys, xs = np.nonzero(solid)
    probes = np.linspace(0, ys.size - 1, min(ys.size, 64)).astype(int)
    height, width = solid.shape
    for top in range(source.shape[0] - height + 1):
        lefts = np.arange(source.shape[1] - width + 1)
        for i in probes:
            lefts = lefts[(source[top + ys[i], lefts + xs[i]] == crop[ys[i], xs[i]]).all(-1)]
            if not lefts.size:
                break
        for left in lefts:
            if np.array_equal(source[top:top + height, left:left + width][solid], crop[solid]):
                return left, top
    return None


def validate(photo):
    """Return (errors, measurements) for the saved cutout of one photo."""
    path = CUTOUTS / f"{photo.stem}.png"
    if not path.exists():
        return ["missing PNG"], ""
    with Image.open(path) as image:
        image.load()
        mode, kind = image.mode, image.format
        data = np.array(image)
    if mode != "RGBA" or kind != "PNG":
        return [f"expected RGBA PNG, got {mode} {kind}"], ""

    alpha = data[..., 3]
    height, width = alpha.shape
    rows, cols = np.nonzero(alpha)
    if not rows.size:
        return ["empty"], ""
    errors = []
    if any(alpha[y, x] for y in (0, -1) for x in (0, -1)):
        errors.append("opaque corner")
    top, bottom, left, right = rows.min(), rows.max() + 1, cols.min(), cols.max() + 1
    margins = (top, height - bottom, left, width - right)
    if len(set(margins)) != 1 or margins[0] != padding(right - left, bottom - top):
        errors.append(f"bad padding {margins}")
    opaque = (alpha == 255).mean()
    if opaque < 0.12:
        errors.append(f"too little opaque foreground ({opaque:.1%})")
    clear = (alpha == 0).mean()
    if clear < 0.05:
        errors.append("backdrop not removed")
    pieces = ndimage.label(alpha > 128)[1]
    if not 1 <= pieces <= 4:
        errors.append(f"{pieces} separate pieces")

    source = np.array(load_rgb(photo))
    crop = data[top:bottom, left:right]
    match = locate(source, crop[..., :3], crop[..., 3] == 255)
    if not match:
        return errors + ["opaque colors differ from the source photo"], ""
    x, y = match
    edges = [name for name, hit in (("top", y == 0), ("bottom", y + bottom - top == source.shape[0]),
                                    ("left", x == 0), ("right", x + right - left == source.shape[1])) if hit]
    info = (f"{width}x{height} pad={margins[0]} opaque={opaque:.1%} soft={1 - opaque - clear:.1%} "
            f"clear={clear:.1%} pieces={pieces} source_edges={','.join(edges) or 'none'}")
    return errors, info


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--work", type=Path, default=ROOT / ".cutout-work", help="model and mask cache folder")
    parser.add_argument("--check", action="store_true", help="validate existing cutouts without any models")
    parser.add_argument("--fresh", action="store_true", help="ignore cached model predictions")
    parser.add_argument("--only", nargs="+", help="photo stems to process")
    args = parser.parse_args()

    photos = photo_list()
    if args.only:
        unknown = sorted(set(args.only) - {p.stem for p in photos})
        if unknown:
            sys.exit(f"Unknown photo stems: {', '.join(unknown)}")
        photos = [p for p in photos if p.stem in args.only]
    if not photos:
        sys.exit("No matching photos.")

    if not args.check:
        CUTOUTS.mkdir(exist_ok=True)
        cache = args.work / "raw"
        cache.mkdir(parents=True, exist_ok=True)
        (args.work / ".gitignore").write_text("*\n")
        models = None
        for photo in photos:
            image = load_rgb(photo)
            key = f"{digest(photo)} {MATTE_MODEL} {PARSER_REVISION}"
            saved = cache / f"{photo.stem}.npz"
            prediction = None
            if saved.exists() and not args.fresh:
                with np.load(saved) as stored:
                    if "key" in stored and str(stored["key"]) == key:
                        prediction = stored["sal"], stored["lab"]
            if prediction is None:
                models = models or Models(args.work)
                prediction = models.predict(image)
                np.savez_compressed(saved, sal=prediction[0], lab=prediction[1], key=key)
            cut_out(photo, np.array(image), *prediction).save(CUTOUTS / f"{photo.stem}.png", optimize=True)
            print(f"wrote {photo.stem}.png", flush=True)

    failed = 0
    for photo in photos:
        errors, info = validate(photo)
        failed += bool(errors)
        print(f"{'FAIL' if errors else 'PASS'} {photo.name} -> cutouts/{photo.stem}.png {info} {'; '.join(errors)}")
    if not args.only:
        extra = sorted({p.name for p in CUTOUTS.glob("*.png")} - {f"{p.stem}.png" for p in photos})
        if extra:
            print(f"FAIL cutouts without a photo: {', '.join(extra)}")
            failed += 1
    print(f"{len(photos)} photos checked, {failed} failures")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()