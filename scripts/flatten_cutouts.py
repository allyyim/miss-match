"""Even out studio lighting on garment cutouts without changing their shape or colors.

Reads each cutout-original.png (the exact matte from cutout_photos.py) and writes cutout.png.
Slow shading across the garment is divided out. Creases and seams are narrower than the
smoothing scale, so they stay. This is a lighting pass only: it does not remove folds or wrinkles.

	python scripts/flatten_cutouts.py          # write every cutout.png
	python scripts/flatten_cutouts.py --check  # verify the saved cutout.png files

Run scripts/fit_photos.py afterwards to rebuild the fitted layers.
"""
import argparse
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

from cutout_photos import WARDROBE, name_of

STRENGTH = 0.75
GAIN = (0.7, 1.4)
SMOOTHING = 0.06
MAX_DRIFT = 0.04


def load(path):
	with Image.open(path) as image:
		if image.format != "PNG" or image.mode != "RGBA":
			raise ValueError(f"{path}: expected RGBA PNG, got {image.mode} {image.format}")
		return np.array(image)


def illumination(light, solid):
	"""Normalized convolution: a smooth lighting estimate that ignores the transparent backdrop."""
	sigma = SMOOTHING * max(solid.shape)
	weight = ndimage.gaussian_filter(solid.astype(np.float64), sigma)
	return ndimage.gaussian_filter(light * solid, sigma) / np.maximum(weight, 1e-6)


def lighting_spread(data):
	solid = data[..., 3] > 128
	light = data[..., :3].astype(np.float64).mean(-1)
	return float(np.std(illumination(light, solid)[solid]))


def flatten(data):
	rgb = data[..., :3].astype(np.float64)
	solid = data[..., 3] > 128
	light = rgb.mean(-1)
	local = illumination(light, solid)
	gain = np.clip((np.median(light[solid]) / np.maximum(local, 1)) ** STRENGTH, *GAIN)
	body = data[..., 3] > 0
	out = data.copy()
	out[..., :3] = np.where(body[..., None], np.clip(np.rint(rgb * gain[..., None]), 0, 255), 0).astype(np.uint8)
	return out


def mismatch(original, saved):
	if original.shape != saved.shape or not np.array_equal(original[..., 3], saved[..., 3]):
		return ["silhouette differs from cutout-original.png"]
	keep = (original[..., 3] > 128) & (original[..., :3].sum(-1) > 60)
	before = original[keep, :3].astype(np.float64)
	after = saved[keep, :3].astype(np.float64)
	drift = np.abs(before / before.sum(-1, keepdims=True)
				   - after / np.maximum(after.sum(-1, keepdims=True), 1)).max(-1)
	worst = np.percentile(drift, 99.5)
	if not worst <= MAX_DRIFT:
		return [f"colour shifted beyond flattening (99.5th percentile {worst:.3f})"]
	return []


def main():
	parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
	parser.add_argument("--check", action="store_true", help="verify saved cutout.png files without rewriting them")
	args = parser.parse_args()

	originals = sorted(WARDROBE.glob("*/*/cutout-original.png"), key=name_of)
	failed = 0
	for original in originals:
		data = load(original)
		flat = flatten(data)
		path = original.parent / "cutout.png"
		if not args.check:
			Image.fromarray(flat, "RGBA").save(path, optimize=True)
		if not path.exists():
			errors = ["missing cutout.png"]
		else:
			saved = load(path)
			errors = mismatch(data, saved)
			if not errors and np.abs(saved.astype(int) - flat.astype(int)).max() > 2:
				errors = ["does not match flatten_cutouts.py output"]
		failed += bool(errors)
		print(f"{'FAIL' if errors else 'PASS'} {name_of(original)} lighting spread "
			  f"{lighting_spread(data):.1f} -> {lighting_spread(flat):.1f} {'; '.join(errors)}")

	extra = sorted({name_of(p) for p in WARDROBE.glob("*/*/cutout.png")} - {name_of(p) for p in originals})
	if extra:
		print(f"FAIL cutouts without cutout-original.png: {', '.join(extra)}")
		failed += 1
	print(f"{len(originals)} cutouts flattened, {failed} failures")
	sys.exit(1 if failed else 0)


if __name__ == "__main__":
	main()
