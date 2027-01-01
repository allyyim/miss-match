"""Fit bundled transparent garment photos to the shared 240 x 560 doll pose.

Run after cutout_photos.py. Uses local, calibrated scanline meshes, not a generative
model. Photos, seams and patterns are sampled from the original cutout. This is a
2-D styling approximation, not reconstruction of hidden fabric or physical fit.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'public' / 'images' / 'wardrobe'
SCALE = 3
SIZE = (240 * SCALE, 560 * SCALE)
# Body hem and side seams are measured in each tightly cropped source photograph.
TOPS = {
	'tops/white-drapey-blouse': (.80, .22, 'elbow', 256),
	'tops/blush-bodysuit': (.69, .25, 'long', 254),
	'tops/black-sheer-blouse': (.84, .26, 'long', 249),
	'tops/black-kindred-top': (.99, .08, 'sleeveless', 254),
	'tops/white-short-sleeve-boatneck': (.99, .20, 'short', 250),
	'tops/pink-ruffle-tank': (.99, .2, 'sleeveless', 250),
	'tops/buttercream-linen-top': (.99, .08, 'sleeveless', 254),
	'tops/green-knit-top': (.648, .25, 'long', 246),
	'tops/black-boatneck-top': (.80, .23, 'long', 250),
	'tops/pink-boatneck-top': (.80, .23, 'long', 250),
	'tops/white-boatneck-top': (.80, .23, 'long', 250),
	'tops/cacao-square-neck-bodysuit': (.70, .23, 'long', 250),
	'tops/yellow-cashmere-tee': (.99, .20, 'short', 254),
	'tops/poolside-cardigan': (.71, .27, 'long', 254),
	'tops/plum-cardigan': (.71, .27, 'long', 254),
	'tops/oatmeal-scallop-cardigan': (.88, .26, 'long', 254),
	'tops/argyle-sweater': (.74, .25, 'long', 246),
	'tops/pink-poplin-blouse': (.88, .23, 'short', 254),
	'tops/red-cardigan': (.74, .25, 'long', 249),
	'tops/pink-chenille-polo': (.99, .24, 'short', 248),
	'tops/white-teddy-tee': (.99, .20, 'short', 246),
	'tops/navy-sleeveless-cardigan': (.99, .08, 'sleeveless', 254),
	'tops/black-halter-top': (.99, .0, 'halter', 254),
	'tops/baby-blue-croquet-vest': (.99, .08, 'sleeveless', 248),
	'tops/navy-ribbed-baby-tee': (.99, .20, 'short', 254),
	'tops/pink-crewneck-tee': (.99, .20, 'short', 254),
	'tops/light-birch-satin-squareneck-bustier': (.99, .08, 'sleeveless', 254),
}
SKIRTS = {'bottoms/black-linen-micro-skort': 312, 'bottoms/floral-midi-skirt': 410, 'bottoms/birch-twirl-skirt': 410, 'bottoms/houndstooth-mini-skirt': 329, 'bottoms/pine-houndstooth-belt-shorts': 326, 'bottoms/brown-beige-plaid-mini-skirt': 329,
		  'bottoms/denim-mini-skirt': 329, 'bottoms/grey-pleated-micro-skirt': 325}
PANTS = {'bottoms/blue-jeans': .35, 'bottoms/black-flared-trousers': .25,
		 'bottoms/chocolate-trousers': .44, 'bottoms/tan-wide-leg-trousers': .44, 'bottoms/black-high-rise-relaxed-jeans': .35, 'bottoms/levi-725-heritage-bootcut-jeans': .35}
# Front waist line as (top y, centre dip, half width) for photos that show the inside of the back.
LINING = {'bottoms/black-linen-micro-skort': (247, 5.5, 27), 'bottoms/denim-mini-skirt': (238, 5.5, 25), 'bottoms/black-flared-trousers': (249, 3.5, 27)}
# Polygons isolate one real shoe from overlapping pairs; its mate uses the mirrored photo.
SHOES = {
	'shoes/black-knee-boots': ('below-knee', [(0, 0), (.52, 0), (.50, .3), (.51, .66), (.56, .8), (.56, 1), (0, 1)], None),
	'shoes/brown-knee-boots': ('below-knee', [(0, 0), (.50, 0), (.52, 1), (0, 1)], None),
	'shoes/merlot-knee-boots': ('boots', [(0, 0), (.52, 0), (.52, .74), (.46, .79), (.37, .84), (.32, .9), (.32, 1), (0, 1)], None),
	'shoes/black-loafers': ('flat', [(0, .13), (.23, .18), (.70, .87), (.70, 1), (.40, 1), (.12, .65), (0, .40)], -33),
	'shoes/brown-mary-janes': ('flat', [(.03, .17), (.13, .20), (.22, .29), (.32, .41), (.42, .45), (.52, .44), (.62, .48), (.76, .54), (.91, .58), (1, .68), (1, .84), (.80, .96), (.42, .96), (.34, .82), (.16, .86), (0, .80), (0, .30)], -75),
	'shoes/black-patent-ballet-flats': ('flat', [(0, 0), (.5, 0), (.5, 1), (0, 1)], None),
	'shoes/nude-ballet-flats': ('flat', [(0, 0), (.5, 0), (.5, 1), (0, 1)], None),
	'shoes/white-sneakers': ('sneakers', [(0, 0), (.5, 0), (.5, 1), (0, 1)], None),
}


def cropped(image):
	bounds = image.getchannel('A').getbbox()
	if not bounds:
		raise ValueError('Empty cutout')
	return image.crop(bounds)


def load(stem):
	return cropped(Image.open(ASSETS / stem / 'cutout.png').convert('RGBA'))


def canvas():
	return Image.new('RGBA', SIZE)


def rows(image, side=None, run=False):
	a = np.array(image.getchannel('A')) > 64
	if side == 'left':
		a[:, int(a.shape[1] * .48):] = False
	elif side == 'right':
		a[:, :int(a.shape[1] * .52)] = False
	left, right = [], []
	for row in a:
		x = np.flatnonzero(row)
		if run and x.size:
			# Keep only the sleeve: stop at the first see-through gap, so it is not stretched into a white slit.
			gaps = np.flatnonzero(np.diff(x) > 3)
			if gaps.size:
				x = x[:gaps[0] + 1] if side == 'left' else x[gaps[-1] + 1:]
		left.append(float(x.min()) if x.size else np.nan)
		right.append(float(x.max()) if x.size else np.nan)
	axis = np.arange(len(left))
	def smooth(values):
		good = np.isfinite(values)
		if not good.any():
			raise ValueError('No foreground in source region')
		return ndimage.median_filter(np.interp(axis, axis[good], np.array(values)[good]), size=7)
	return smooth(left), smooth(right)


def strip(target, image, mapping, left, right, shade=True):
	"""Inverse-map a tapered mesh strip with premultiplied-alpha bilinear sampling."""
	data = np.asarray(image, dtype=np.float64) / 255
	data[..., :3] *= data[..., 3:4]
	y0, y1 = mapping[0][0], mapping[-1][0]
	ys = np.arange(int(y0 * SCALE), int(y1 * SCALE)) / SCALE
	source_y = np.interp(ys, [p[0] for p in mapping], [p[1] for p in mapping])
	tx0 = np.interp(ys, [p[0] for p in mapping], [p[2] for p in mapping])
	tx1 = np.interp(ys, [p[0] for p in mapping], [p[3] for p in mapping])
	sx0 = np.interp(source_y, np.arange(len(left)), left)
	sx1 = np.interp(source_y, np.arange(len(right)), right)
	xs = np.arange(SIZE[0]) / SCALE
	t = (xs[None, :] - tx0[:, None]) / np.maximum(1, (tx1 - tx0)[:, None])
	sx = sx0[:, None] + t * (sx1 - sx0)[:, None]
	sy = np.broadcast_to(source_y[:, None], sx.shape)
	result = np.stack([ndimage.map_coordinates(data[..., c], [sy, sx], order=1, mode='constant', cval=0)
					   for c in range(4)], axis=-1)
	result[(t < 0) | (t > 1)] = 0
	alpha = result[..., 3:4]
	result[..., :3] /= np.maximum(alpha, 1 / 255)
	if shade:
		result[..., :3] *= (1 - .075 * np.abs(2 * np.clip(t, 0, 1) - 1) ** 2)[..., None]
	layer = Image.fromarray(np.uint8(np.clip(result, 0, 1) * 255 + .5))
	target.alpha_composite(layer, (0, int(y0 * SCALE)))


# Cut loose on purpose, so they keep their own shape instead of following the waist.
LOOSE = {'tops/white-teddy-tee', 'tops/white-drapey-blouse'}


def body_strip(target, stem, image, mapping, left, right):
	layer = canvas()
	strip(layer, image, mapping, left, right)
	target.alpha_composite(layer if stem in LOOSE else snatch(layer))


def snatch(layer):
	"""Draw the torso in at the waist for an hourglass line; sleeves are placed separately."""
	data = np.asarray(layer, dtype=np.float64) / 255
	data[..., :3] *= data[..., 3:4]
	ys, xs = np.mgrid[0:data.shape[0], 0:data.shape[1]].astype(np.float64)
	factor = np.interp(ys / SCALE, [165, 180, 196, 214, 232, 248, 262], [1, .98, .91, .83, .88, .97, 1])
	sx = 120 * SCALE + (xs - 120 * SCALE) / factor
	result = np.stack([ndimage.map_coordinates(data[..., c], [ys, sx], order=1, mode='constant', cval=0)
					   for c in range(4)], axis=-1)
	result[..., :3] /= np.maximum(result[..., 3:4], 1 / 255)
	return Image.fromarray(np.uint8(np.clip(result, 0, 1) * 255 + .5))


def edges(image):
	# Ease out small bumps in the outline; following each one row by row ripples ruffles and seams.
	return tuple(ndimage.gaussian_filter1d(side, image.height * .035, mode='nearest') for side in rows(image))


def top(stem, settings):
	end, seam, sleeve, hem = settings
	hem = max(hem, 254)
	image = load(stem)
	if stem == 'tops/pink-ruffle-tank':
		# The mannequin leaves a ragged strip below the hem.
		image = image.crop((0, 0, image.width, int(image.height * .955)))
	if stem == 'tops/cacao-square-neck-bodysuit':
		# Remove the inside back and its label, leaving the real square front neckline.
		alpha = image.getchannel('A')
		ImageDraw.Draw(alpha).polygon([(198, 0), (560, 0), (546, 90), (524, 150), (520, 212), (236, 212), (222, 160), (198, 100)], fill=0)
		image.putalpha(alpha)
	w, h = image.size
	result = canvas()
	sy = np.arange(h)
	if sleeve == 'halter':
		# The backdrop shows inside the neckline; clear it so the doll's chest shows instead.
		data = np.array(image)
		upper = data[:int(h * .4)]
		backdrop = ndimage.binary_dilation(upper[..., :3].mean(-1) > 110, iterations=2) & (upper[..., :3].mean(-1) > 70)
		upper[backdrop, 3] = 0
		image = Image.fromarray(data)
		# Start below the neck tie so the straps disappear behind the doll's neck.
		body_strip(result, stem, image, [(133, h * .19, 108, 132), (153, h * .39, 95, 145), (174, h * .51, 90, 150),
							  (196, h * .66, 93, 147), (216, h * .75, 94.5, 145.5), (hem, h - 1 - h * .01, 93.5, 146.5)], *rows(image))
		return result
	if stem == 'tops/buttercream-linen-top':
		# Narrow straps sit on the shoulders and the split hem flares over the hips.
		body_strip(result, stem, image, [(140, 0, 86, 154), (159, h * .13, 86, 154), (178, h * .30, 89, 151), (214, h * .60, 93, 147),
							  (hem, h - 1, 90, 150)], *edges(image))
		return cover_torso(result)
	if sleeve == 'sleeveless':
		# No sleeves to pose: the whole silhouette, cap shoulders included, maps onto the torso.
		body_strip(result, stem, image, [(135, h * .03, 103, 137), (143, h * .13, 83, 157), (158, h * .30, 85, 155),
							  (176, h * .50, 90, 150), (200, h * .66, 95, 145), (hem, h - 1 - h * .03, 93, 147)], *edges(image))
		result = open_neck(cover_torso(result), stem)
		return clean_neckline(result) if stem == 'tops/pink-ruffle-tank' else result
	left = np.interp(sy, [0, h * .2, h * .55, h * end], [w * .25, w * seam, w * (seam + .015), w * seam])
	right = w - left
	shoulder_source = .28 if stem == 'tops/cacao-square-neck-bodysuit' else .14
	body = [(134, 0, 102, 138), (143, h * shoulder_source, 85, 155), (169, h * .35, 89, 151),
			(191, h * .55, 94, 146), (hem, h * end - 1, 91, 149)]
	if stem == 'tops/white-teddy-tee':
		# Boxy tee: straight sides from the chest to the waist.
		body = [(134, 0, 102, 138), (143, h * .14, 85, 155), (169, h * .35, 86, 154), (200, h * .62, 90, 150), (228, h * .74, 93.5, 146.5), (hem, h * end - 1, 93.5, 146.5)]
	if stem == 'tops/cacao-square-neck-bodysuit':
		body = [(134, 0, 102, 138), (151, h * .215, 85, 155), (171, h * .34, 90, 150), (200, h * .50, 96, 144),
				(230, h * .62, 94, 146), (242, h * .66, 93, 147), (hem, h * end - 1, 93, 147)]
		# This photo is off-centre; follow its real torso edges so neither side is pinched or cut off.
		torso = h * np.array([0, .1, .2, .35, .65, .8, 1])
		left = np.interp(sy, torso, w * np.array([.22, .20, .26, .28, .31, .29, .27]))
		right = np.interp(sy, torso, w * np.array([.86, .90, .90, .91, .89, .91, .93]))
	if stem == 'tops/blush-bodysuit':
		body = [(134, 0, 102, 138), (143, h * .14, 85, 155), (169, h * .35, 89, 151), (200, h * .55, 95, 145),
				(230, h * .64, 94, 146), (242, h * .66, 93, 147), (hem, h * end - 1, 93, 147)]
	if sleeve == 'elbow':
		# Tucked blouse: soft fullness above the waist, then gathered in under the waistband.
		body = [(134, 0, 102, 138), (144, h * .14, 85, 155), (174, h * .36, 87, 153), (212, h * .58, 86, 154),
				(230, h * .68, 90, 150), (242, h * .73, 93, 147), (hem, h * end, 93, 147)]
	# Long sleeves tuck under the torso, leaving a single seam from shoulder to underarm.
	if stem == 'tops/pink-poplin-blouse':
		# The photo is slightly off-centre; follow its real edges so the hem still spans the waist.
		outer_left, outer_right = rows(image)
		below = sy > h * .6
		left, right = np.where(below, outer_left, left), np.where(below, outer_right, right)
	if sleeve not in ['long', 'elbow']:
		body_strip(result, stem, image, body, left, right)
	# The bodysuit's right sleeve is mostly folded out of frame, so its left one is mirrored.
	mirrored = stem == 'tops/cacao-square-neck-bodysuit'
	for side in ['left'] if mirrored else ['left', 'right']:
		outer, inner = rows(image, side, run=True)
		if side == 'right':
			outer, inner = inner, outer
		if sleeve == 'long':
			support = np.array(image.getchannel('A')) > 128
			if side == 'left':
				support[:, int(w * .40):] = False
			else:
				support[:, :int(w * .60)] = False
			cuff_y = np.flatnonzero(support.any(axis=1))[-1]
			source_y = [h * .14, h * .36, h * .64, cuff_y - 1]
			outer_x, inner_x = [84, 76, 67, 59], [101, 98, 85, 74]
			target_y = [141, 169, 208, 244]
		elif sleeve == 'elbow':
			support = np.array(image.getchannel('A')) > 128
			columns = support[:, :int(w * .16)] if side == 'left' else support[:, int(w * .84):]
			cuff_y = np.flatnonzero(columns.any(axis=1))[-1]
			source_y = [h * .12, h * .26, h * .44, cuff_y - 1]
			outer_x, inner_x = [85, 73.5, 70.5, 68.5], [101, 98, 89, 83]
			target_y = [141, 164, 188, 204]
		else:
			source_y = [h * .14, h * .24, h * .40]
			# The cuff has to wrap slightly beyond the doll's upper arm, or skin edges show beside it.
			outer_x, inner_x = [85, 73, 71.5], [96, 94.5, 87.5]
			target_y = [142, 157, 176]
		if side == 'left':
			edge = np.minimum(inner, np.interp(sy, [0, h * .4, h * end, h - 1], [w * seam, w * seam, w * seam, w * .45]))
			if sleeve == 'long':
				edge[sy > h * end] = inner[sy > h * end]
			strip(result, image, list(zip(target_y, source_y, outer_x, inner_x)), outer, edge)
		else:
			edge = np.maximum(inner, np.interp(sy, [0, h * .4, h * end, h - 1], [w * (1-seam), w * (1-seam), w * (1-seam), w * .55]))
			if sleeve == 'long':
				edge[sy > h * end] = inner[sy > h * end]
			strip(result, image, list(zip(target_y, source_y, [240-x for x in inner_x], [240-x for x in outer_x])), edge, outer)
	if mirrored:
		result.alpha_composite(result.transpose(Image.Transpose.FLIP_LEFT_RIGHT))
	if sleeve in ['long', 'elbow']:
		body_strip(result, stem, image, body, left, right)
	return open_neck(cover_torso(result), stem)


def cover_torso(layer):
	"""Widen any row narrower than the doll's torso, so no skin shows beside the side seams."""
	data = np.array(layer)
	for y in range(152 * SCALE, 254 * SCALE):
		solid = data[y, :, 3] > 128
		if not solid[120 * SCALE]:
			continue
		gaps = np.flatnonzero(~solid)
		start = gaps[gaps < 120 * SCALE].max() + 1
		end = gaps[gaps > 120 * SCALE].min() - 1
		# Left half of the doll's torso outline; the right half mirrors it.
		edge = np.interp(y / SCALE, [144, 179, 194, 214, 232, 254], [86, 91, 95, 98.5, 96.5, 93]) - 1.2
		left, right = min(start, int(edge * SCALE)), max(end, int((240 - edge) * SCALE))
		if left < start or right > end:
			sample = np.linspace(start, end, right - left + 1)
			row = data[y, start:end + 1].astype(np.float64)
			data[y, left:right + 1] = np.stack([np.interp(sample, np.arange(start, end + 1), row[:, c]) for c in range(4)], axis=-1).round()
	return Image.fromarray(data)


def clean_neckline(layer):
	"""Recolor the dark backdrop specks left in the lace along the neckline."""
	data = np.array(layer)
	solid = data[..., 3] > 60
	dark = solid & (data[..., :3].sum(axis=-1, dtype=int) < 300)
	near_edge = ndimage.distance_transform_edt(solid) <= 3 * SCALE
	specks = dark & near_edge
	specks[172 * SCALE:] = False
	_, (rows_, columns) = ndimage.distance_transform_edt(~(solid & ~dark), return_indices=True)
	data[specks, :3] = data[rows_[specks], columns[specks], :3]
	return Image.fromarray(data)


def open_neck(result, stem):
	# Flat lays include the rear collar inside the opening; it belongs behind the neck.
	opening = Image.new('L', SIZE)
	draw = ImageDraw.Draw(opening)
	if stem == 'tops/cacao-square-neck-bodysuit':
		return result
	elif stem == 'tops/argyle-sweater':
		# Back collar and label only; the buttoned placket below stays.
		draw.polygon([(x*SCALE, y*SCALE) for x, y in [(107, 119), (133, 119), (133, 134), (120, 145), (107, 134)]], fill=255)
	elif stem == 'tops/baby-blue-croquet-vest':
		draw.polygon([(x*SCALE, y*SCALE) for x, y in [(104, 119), (136, 119), (121, 149), (119, 149)]], fill=255)
	elif stem in ['tops/white-drapey-blouse', 'tops/green-knit-top', 'tops/black-sheer-blouse', 'tops/pink-poplin-blouse']:
		depth = 168 if stem == 'tops/black-sheer-blouse' else 158
		draw.polygon([(104*SCALE, 120*SCALE), (136*SCALE, 120*SCALE), (136*SCALE, 135*SCALE), (120*SCALE, depth*SCALE), (104*SCALE, 135*SCALE)], fill=255)
	elif stem == 'tops/pink-chenille-polo':
		# Back collar, label and inside back; the front collar leaves stay.
		draw.polygon([(x*SCALE, y*SCALE) for x, y in [(108, 126), (132, 126), (131.5, 142), (127, 147.5), (120, 149.5), (113, 147.5), (108.5, 142)]], fill=255)
	else:
		bounds = (97, 121, 143, 148) if stem.endswith('-boatneck-top') else (103, 119, 137, 150)
		bounds = {'tops/red-cardigan': (106, 119, 134, 141), 'tops/oatmeal-scallop-cardigan': (106, 119, 134, 141), 'tops/yellow-cashmere-tee': (106, 119, 134, 140)}.get(stem, bounds)
		draw.ellipse(tuple(v*SCALE for v in bounds), fill=255)
	data = np.array(result)
	data[..., 3] = np.minimum(data[..., 3], 255-np.array(opening))
	return Image.fromarray(data)


def trim_waist(image):
	# Start at the first solid waistband row; stretching the ragged rows above it blurs the waist.
	solid = (np.array(image.getchannel('A')) > 230).sum(axis=1)
	start = int(np.argmax(solid >= .95 * solid[int(image.height * .12)]))
	return image.crop((0, start, image.width, image.height))


def skirt(stem, hem):
	image = trim_waist(load(stem))
	left, right = rows(image)
	# Freeze near the hem to retain its real curved edge, instead of widening sparse last rows.
	for a in [left, right]:
		a[int(len(a) * .93):] = a[int(len(a) * .93)]
	result = canvas()
	width = 60 if hem > 350 else 49
	mapping = [(237, 0, 93, 147), (250, image.height * .12, 87.5, 152.5), (264, image.height * .25, 84.5, 155.5),
			   (hem, image.height-1, 120-width, 120+width)]
	if stem == 'bottoms/black-linen-micro-skort':
		# Low-rise: the waistband sits on the hips, below the natural waist.
		mapping = [(247, 0, 92.5, 147.5), (256, image.height * .1, 89, 151), (264, image.height * .2, 84.5, 155.5), (hem, image.height-1, 75, 165)]
	if stem == 'bottoms/pine-houndstooth-belt-shorts':
		# High-rise: the double belt sits at the natural waist, above a short A-line leg.
		mapping = [(228, 0, 93, 147), (242, image.height * .18, 93.5, 146.5), (264, image.height * .37, 85, 155),
				   (284, image.height * .53, 82.5, 157.5), (hem, image.height-1, 80, 160)]
	strip(result, image, mapping, left, right)
	if stem in LINING:
		result = hide_lining(result, *LINING[stem])
	return result


def hide_lining(layer, waist, dip, half):
	"""Cover the inner back waistband and label, which show above the front waist in a flat lay."""
	data = np.array(layer)
	out = data.copy()
	for x in range(int((120 - half) * SCALE), int((120 + half) * SCALE)):
		edge = int((waist + dip * (1 - ((x / SCALE - 120) / half) ** 2)) * SCALE)
		top = int((waist - 2) * SCALE)
		for y in range(top, edge):
			if data[y, x, 3]:
				# Mirror the front waistband fabric upward.
				out[y, x, :3] = data[min(2 * edge - y, data.shape[0] - 1), x, :3]
	return Image.fromarray(out)


def pants(stem, crotch):
	image = trim_waist(load(stem))
	h = image.height
	left, right = rows(image)
	result = canvas()
	waist = 249 if stem == 'bottoms/black-flared-trousers' else 237
	centre = (left + right) / 2
	alpha = np.array(image.getchannel('A')) > 128
	# 0 while the halves meet at the middle, 1 once the legs part and each follows its own inseam.
	joined = alpha[np.arange(h), centre.astype(int)]
	parted = np.flatnonzero(~joined & (np.arange(h) > h * .15))
	part = parted[0] if parted.size else h * crotch
	split = np.clip((np.arange(h) - part) / (h * .02), 0, 1)
	for side in ['left', 'right']:
		a, b = rows(image, side, run=True)
		half = alpha[:, :int(image.width * .48)] if side == 'left' else alpha[:, int(image.width * .52):]
		foot = int(np.flatnonzero(half.any(axis=1))[-1]) - 3
		# One mesh per side from waist to hem, so the hips and legs cannot step or seam apart.
		if side == 'left':
			sources = left, centre * (1 - split) + b * split
			# The legs part below the crotch and flare slightly, so they never read as one tube.
			outer, inner = [93, 89.5, 89, 89, 89.5, 89.5, 87.5, 85], [120.5, 120.5, 120.5, 120.5, 120.5, 118.5, 116.5, 114.5]
		else:
			sources = centre * (1 - split) + a * split, right
			outer, inner = [119.5, 119.5, 119.5, 119.5, 119.5, 121.5, 123.5, 125.5], [147, 150.5, 151, 151, 150.5, 150.5, 152.5, 155]
		mapping = list(zip([waist, waist+11, 269, 294, 319, 350, 425, 510],
						   [0, h*.06, h*.13, h*(.13+crotch)/2, h*crotch, h*.52, h*.76, foot], outer, inner))
		strip(result, image, mapping, *sources)
	# Sealing works row by row, so stop above the crotch to keep the gap between the legs.
	upper = (0, 0, result.width, 318 * SCALE)
	result.paste(seal(result, despeckle=False).crop(upper), upper)
	result = fill_hips(result, waist)
	if stem in LINING:
		result = hide_lining(result, *LINING[stem])
	return even_light(result) if stem == 'bottoms/chocolate-trousers' else result


def even_light(layer):
	"""Soften the flat-lay's uneven studio shading without losing creases."""
	data = np.array(layer).astype(np.float64)
	solid = data[..., 3] > 128
	light = data[..., :3].mean(-1)
	weight = ndimage.gaussian_filter(solid.astype(np.float64), 9 * SCALE)
	local = ndimage.gaussian_filter(light * solid, 9 * SCALE) / np.maximum(weight, 1e-6)
	gain = (np.median(light[solid]) / np.maximum(local, 1)) ** .75
	data[..., :3] = np.clip(data[..., :3] * gain[..., None], 0, 255)
	return Image.fromarray(data.astype(np.uint8))


def fill_hips(layer, waist):
	"""Close pinholes in the waist and hips using the nearest fabric pixel."""
	area = Image.new('L', SIZE)
	ImageDraw.Draw(area).polygon([(x*SCALE, y*SCALE) for x, y in
								  [(94, waist+1), (146, waist+1), (151, waist+11), (153, 270), (149, 318), (91, 318), (87, 270), (89, waist+11)]], fill=255)
	data = np.array(layer)
	solid = data[..., 3] > 230
	hole = (np.array(area) > 0) & ~solid
	if hole.any():
		y, x = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True)
		data[hole] = data[y[hole], x[hole]]
		data[hole, 3] = 255
	return Image.fromarray(data)


def seal(layer, despeckle=True):
	"""Fill slits between a garment's outer edges and paint over pale slivers in dark footwear."""
	data = np.array(layer)
	solid = data[..., 3] > 128
	if not solid.any():
		return layer
	inside = np.maximum.accumulate(solid, axis=1) & np.maximum.accumulate(solid[:, ::-1], axis=1)[:, ::-1]
	light = data[..., :3] @ np.array([.299, .587, .114])
	pale = np.zeros_like(solid)
	if despeckle and np.median(light[solid]) < 80:
		pale = ndimage.binary_dilation(solid & (light > 120), iterations=2)
	bad = inside & (~solid | pale)
	if bad.any():
		y, x = ndimage.distance_transform_edt(~(solid & ~pale), return_distances=False, return_indices=True)
		data[bad, :3] = data[y[bad], x[bad], :3]
		data[bad, 3] = 255
	return Image.fromarray(data)


def footwear(stem, settings):
	kind, polygon, angle = settings
	image = load(stem)
	mask = Image.new('L', image.size)
	ImageDraw.Draw(mask).polygon([(round(x*image.width), round(y*image.height)) for x,y in polygon], fill=255)
	data = np.array(image)
	data[..., 3] = np.minimum(data[..., 3], np.array(mask))
	image = cropped(Image.fromarray(data))
	if angle:
		image = cropped(image.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True))
	left, right = rows(image)
	for a in [left, right]:
		a[:max(1, len(a)//30)] = a[max(1, len(a)//30)]
		a[int(len(a)*.96):] = a[int(len(a)*.96)]
	result = canvas()
	# Left-side targets hug the leg (x 97-117) and stop short of x=120 so the mirrored pair never touches.
	mapping = [(382, 0, 95.5, 118.5), (414, image.height*.24, 96.5, 118),
			   (488, image.height*.75, 97, 117.5), (512, image.height*.90, 92, 118),
			   (531, image.height-1, 90, 117.5)] if kind == 'boots' else [
			   (406, 0, 95.5, 118.5), (434, image.height*.24, 96.5, 118),
			   (495, image.height*.75, 97, 117.5), (514, image.height*.90, 92, 118),
			   (531, image.height-1, 90, 117.5)] if kind == 'below-knee' else [
			   (498, 0, 99, 116), (510, image.height*.38, 95, 117.5),
			   (526, image.height*.87, 89, 117.5), (532, image.height-1, 91, 117)]
	strip(result, image, mapping, left, right, shade=False)
	result = seal(result)
	result.alpha_composite(result.transpose(Image.Transpose.FLIP_LEFT_RIGHT))
	return result


def validate(path, category):
	with Image.open(path) as image:
		if image.mode != 'RGBA' or image.size != SIZE:
			raise ValueError(f'{path.parent.name}: invalid mode or dimensions')
		a = np.array(image.getchannel('A'))
	if a.max() != 255 or any(a[y,x] for y,x in [(0,0), (0,-1), (-1,0), (-1,-1)]):
		raise ValueError(f'{path.parent.name}: empty image or opaque corner')
	if category == 'top':
		if np.mean(a[236*SCALE:250*SCALE, 102*SCALE:138*SCALE] > 200) < .98:
			raise ValueError(f'{path.parent.name}: exposed waist above waistband')
		if np.mean(a[175*SCALE:225*SCALE, 100*SCALE:140*SCALE] > 150) < .98:
			raise ValueError(f'{path.parent.name}: insufficient torso coverage')
		# Halter and strap-only tops leave the shoulders open by design.
		for left, right in [] if any(word in path.parent.name for word in ('halter', 'bustier')) else [(88, 98), (142, 152)]:
			if np.mean(a[151*SCALE:159*SCALE, left*SCALE:right*SCALE] > 150) < .95:
				raise ValueError(f'{path.parent.name}: shoulder does not reach body anchor')
	if category == 'bottom':
		# The torso/upper-leg junction must remain covered, including the shortest mini.
		if np.mean(a[270*SCALE:307*SCALE, 101*SCALE:139*SCALE] > 200) < .98:
			raise ValueError(f'{path.parent.name}: insufficient modesty coverage')
	return int(np.count_nonzero(a))


def main():
	parser = argparse.ArgumentParser(description=__doc__)
	parser.add_argument('--check', action='store_true')
	args = parser.parse_args()
	manifest = {}
	for category, recipes, build in [('top', TOPS, top), ('bottom', SKIRTS, skirt),
									 ('bottom', PANTS, pants), ('shoes', SHOES, footwear)]:
		for stem, recipe in recipes.items():
			path = ASSETS / stem / 'fitted.png'
			if not args.check:
				build(stem, recipe).save(path, optimize=True)
			pixels = validate(path, category)
			manifest[f'/images/wardrobe/{stem}/cutout.png'] = {'src': f'/images/wardrobe/{stem}/fitted.png', 'category': category}
			print(f'PASS {stem}: {pixels} fitted pixels')
	manifest_path = ROOT / 'src' / 'photoFits.json'
	if not args.check:
		manifest_path.write_text(json.dumps(manifest, indent=2) + '\n')
	elif json.loads(manifest_path.read_text()) != manifest:
		raise ValueError('Fitted-photo manifest is out of date')
	print(f'{len(manifest)} fitted photographic garments validated')


if __name__ == '__main__':
	main()
