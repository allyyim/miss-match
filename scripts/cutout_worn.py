"""Cut Alice's jeans out of product photos and fit them to the 240x560 doll canvas.

Run with the cutout environment (scripts/requirements-cutouts.txt, plus pillow 11.3+ or
pillow-avif-plugin to read AVIF). Everything is computed locally.
"""
import base64
import io

import numpy as np
from PIL import Image
from scipy import ndimage

from cutout_photos import ROOT, Models, disk, load_rgb

try:
    import pillow_avif  # noqa: F401
except ImportError:
    pass

FOLDER = ROOT / "public" / "images" / "wardrobe" / "alice"
PANTS, BELT = 6, 8
NOT_JEANS = [1, 2, 3, 4, 9, 10, 11, 12, 13, 14, 15]
SCALE = 4
WAIST, HEM = 238, 521
# (source file, worn by a model, reference width, (row, centre line, doll units per pixel) at that width)
PIECES = {
    "bow-jeans": ("original.avif", True, 768, [(70, 462, .180), (250, 468, .188), (500, 432, .196), (750, 402, .205), (1000, 388, .212)]),
    "indigo-jeans": ("original.avif", False, 768, [(70, 383, .262), (250, 385, .235), (600, 388, .230), (890, 385, .220)]),
    "plaid-jeans": ("original.avif", False, 768, [(50, 383, .270), (250, 383, .240), (500, 384, .230), (905, 385, .220)]),
    "star-jeans": ("original.webp", False, 500, [(80, 251, .200), (250, 251, .215), (450, 250, .200), (700, 250, .220), (975, 252, .230)]),
}


def largest(mask):
    components, _ = ndimage.label(mask)
    sizes = np.bincount(components.ravel())[1:]
    return components == sizes.argmax() + 1


def soften(matte, keep):
    alpha = np.where(ndimage.binary_dilation(keep, disk(1)), matte, 0).astype(np.uint8)
    alpha[alpha < 16] = 0
    return alpha


def jeans_alpha(matte, labels):
    core = np.isin(labels, [PANTS, BELT])
    components, _ = ndimage.label(core)
    sizes = np.bincount(components.ravel())[1:]
    core = np.isin(components, np.flatnonzero(sizes >= sizes.max() * 0.04) + 1)
    # The bows stick out past the legs and are not always labelled as pants.
    keep = (matte > 128) & (core | (ndimage.binary_dilation(core, disk(6), iterations=8) & ~np.isin(labels, NOT_JEANS)))
    return soften(matte, largest(keep))


def fit(rgba, width, anchors):
    unit = rgba.shape[1] / width
    rows = np.nonzero((rgba[..., 3] > 128).any(1))[0]
    top, bottom = rows.min(), rows.max()
    ys, xs = np.mgrid[0:560 * SCALE, 0:240 * SCALE] / SCALE
    source_y = top + (ys - WAIST) / (HEM - WAIST) * (bottom - top)
    at = [row * unit for row, _, _ in anchors]
    centre = np.interp(source_y, at, [c * unit for _, c, _ in anchors])
    ratio = np.interp(source_y, at, [s / unit for _, _, s in anchors])
    source_x = centre + (xs - 120) / ratio
    premultiplied = rgba.astype(np.float32)
    premultiplied[..., :3] *= premultiplied[..., 3:] / 255
    out = np.dstack([ndimage.map_coordinates(premultiplied[..., i], [source_y, source_x], order=1) for i in range(4)])
    out[..., :3] /= np.maximum(out[..., 3:], 1) / 255
    return Image.fromarray(np.clip(out + .5, 0, 255).astype(np.uint8), "RGBA")


def write_svg(path, image, box):
    data = io.BytesIO()
    image.save(data, "PNG", optimize=True)
    href = "data:image/png;base64," + base64.b64encode(data.getvalue()).decode()
    path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {box[0]} {box[1]}" width="{box[0] * SCALE}" height="{box[1] * SCALE}">'
                    f'<image href="{href}" width="{box[0]}" height="{box[1]}"/></svg>\n', encoding="utf-8")


def main():
    models = Models(ROOT / ".cutout-work")
    for name, (source, worn, width, anchors) in PIECES.items():
        folder = FOLDER / name
        photo = load_rgb(folder / source)
        matte, labels = models.predict(photo)
        alpha = jeans_alpha(matte, labels) if worn else soften(matte, largest(matte > 128))
        rgba = np.dstack([np.array(photo), alpha])
        cut = Image.fromarray(rgba, "RGBA")
        cut = cut.crop(cut.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox())
        fitted = fit(rgba, width, anchors)
        write_svg(folder / "fitted.svg", fitted, (240, 560))
        cut.thumbnail((600, 900), Image.LANCZOS)
        write_svg(folder / "illustration.svg", cut, cut.size)
        bounds = fitted.getchannel("A").point(lambda a: 255 if a > 128 else 0).getbbox()
        print(name, photo.size, "cutout", cut.size, "fitted bounds", tuple(v / SCALE for v in bounds))


if __name__ == "__main__":
    main()
