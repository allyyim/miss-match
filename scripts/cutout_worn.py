"""Cut Alice's bow jeans out of a worn product photo and fit them to the 240x560 doll canvas.

Run with the cutout environment (scripts/requirements-cutouts.txt, plus pillow 11.3+ or
pillow-avif-plugin to read AVIF). Everything is computed locally.
"""
import base64
import io
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

from cutout_photos import ROOT, Models, disk, load_rgb

try:
	import pillow_avif  # noqa: F401
except ImportError:
	pass

FOLDER = ROOT / "public" / "images" / "wardrobe" / "alice" / "bow-jeans"
PANTS, BELT = 6, 8
NOT_JEANS = [1, 2, 3, 4, 9, 10, 11, 12, 13, 14, 15]
SCALE = 4
WAIST, HEM = 238, 521
# Source positions are for a 768px-wide copy of the photo: (row, centre line, doll units per pixel).
ANCHORS = [(70, 462, .180), (250, 468, .188), (500, 432, .196), (750, 402, .205), (1000, 388, .212)]


def jeans_alpha(matte, labels):
	core = np.isin(labels, [PANTS, BELT])
	components, _ = ndimage.label(core)
	sizes = np.bincount(components.ravel())[1:]
	core = np.isin(components, np.flatnonzero(sizes >= sizes.max() * 0.04) + 1)
	# The bows stick out past the legs and are not always labelled as pants.
	keep = (matte > 128) & (core | (ndimage.binary_dilation(core, disk(6), iterations=8) & ~np.isin(labels, NOT_JEANS)))
	components, _ = ndimage.label(keep)
	sizes = np.bincount(components.ravel())[1:]
	keep = components == sizes.argmax() + 1
	alpha = np.where(ndimage.binary_dilation(keep, disk(1)), matte, 0).astype(np.uint8)
	alpha[alpha < 16] = 0
	return alpha


def fit(rgba):
	unit = rgba.shape[1] / 768
	rows = np.nonzero((rgba[..., 3] > 128).any(1))[0]
	top, bottom = rows.min(), rows.max()
	ys, xs = np.mgrid[0:560 * SCALE, 0:240 * SCALE] / SCALE
	source_y = top + (ys - WAIST) / (HEM - WAIST) * (bottom - top)
	at = [row * unit for row, _, _ in ANCHORS]
	centre = np.interp(source_y, at, [c * unit for _, c, _ in ANCHORS])
	ratio = np.interp(source_y, at, [s / unit for _, _, s in ANCHORS])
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
	photo = load_rgb(FOLDER / "original.avif")
	matte, labels = Models(ROOT / ".cutout-work").predict(photo)
	rgba = np.dstack([np.array(photo), jeans_alpha(matte, labels)])
	cut = Image.fromarray(rgba, "RGBA")
	cut = cut.crop(cut.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox())
	cut.save(FOLDER / "cutout.png", optimize=True)
	fitted = fit(rgba)
	write_svg(FOLDER / "fitted.svg", fitted, (240, 560))
	thumbnail = cut.copy()
	thumbnail.thumbnail((600, 900), Image.LANCZOS)
	write_svg(FOLDER / "illustration.svg", thumbnail, (thumbnail.width, thumbnail.height))
	print("cutout", cut.size, "fitted bounds", tuple(v / SCALE for v in fitted.getchannel("A").point(lambda a: 255 if a > 128 else 0).getbbox()))
	opaque = rgba[..., 3] > 128
	print("labels kept", {int(k): int(v) for k, v in zip(*np.unique(labels[opaque], return_counts=True))})


if __name__ == "__main__":
	main()
