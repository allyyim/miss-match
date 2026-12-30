"""Draws Alice's demo pieces on the 240x560 doll canvas, plus a cropped wardrobe thumbnail of each."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / 'public' / 'images' / 'wardrobe' / 'alice'
LINE = '#4a3a40'


def p(d, fill, stroke=LINE, width=.8, extra=''):
	return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'


def line(d, color=LINE, width=.7, extra=''):
	return p(d, 'none', color, width, extra)


def both(shape):
	return shape + f'<g transform="translate(240 0) scale(-1 1)">{shape}</g>'


def star(x, y, r, fill, stroke='#f4efe8'):
	points = [(0, -1), (.24, -.32), (.95, -.31), (.39, .12), (.59, .81), (0, .4), (-.59, .81), (-.39, .12), (-.95, -.31), (-.24, -.32)]
	return p('M' + ' L'.join(f'{x + a * r:.1f} {y + b * r:.1f}' for a, b in points) + 'Z', fill, stroke, .7)


def bow(x, y, s, color):
	return (p(f'M{x} {y} q{-9*s} {-7*s} {-10*s} {-1*s} q{1*s} {7*s} {10*s} {1*s} q{9*s} {6*s} {10*s} {-1*s} q{-1*s} {-6*s} {-10*s} {1*s}Z', color, LINE, .5)
			+ line(f'M{x} {y} q{-2*s} {6*s} {-6*s} {13*s} M{x} {y} q{2*s} {6*s} {6*s} {14*s}', color, 1.6 * s))


LONG_SLEEVE = 'M91 142 Q82 146 78 158 C73 180 66 214 58 238 L75 246 C82 222 90 196 95 180 L97 160Z'
BODY = 'M108 135 Q98 139 88 144 L94 178 Q96 205 92 {hem} L148 {hem} Q144 205 146 178 L152 144 Q142 139 132 135 {neck}Z'


def body(fill, hem=250, neck='Q120 150 108 135'):
	return p(BODY.format(hem=hem, neck=neck), fill)


def jacket(fill, inside, hem=262, trim=LINE):
	half = f'M108 134 Q97 138 87 144 L92 180 Q90 222 86 {hem} L112 {hem} L113 170 L108 134Z'
	return inside + both(p(LONG_SLEEVE, fill)) + both(p(half, fill)) + both(line(f'M59 235 L76 243 M86 {hem - 6} L112 {hem - 6}', trim, 1))


def cami(fill='#fbfaf7', hem=226):
	return (line('M103 140 L104 158 M137 140 L136 158', fill, 2.4)
			+ p(f'M101 156 Q110 164 120 157 Q130 164 139 156 L142 180 Q141 202 143 {hem} Q120 {hem + 3} 97 {hem} Q99 202 98 180Z', fill))


def patch_jacket():
	inside = p('M108 134 Q120 148 132 134 L136 243 L104 243Z', '#fbf8f4')
	art = jacket('#f3e7df', inside, 258, '#e79db0')
	art += p('M89 196 L112 192 L112 224 L88 222Z', '#b9c9da') + p('M129 214 L150 212 L153 250 L129 248Z', '#eab8c4')
	art += p('M64 208 L78 214 L72 232 L60 228Z', '#eab8c4') + p('M162 178 L172 196 L163 204 L152 190Z', '#b9c9da')
	art += both(p('M108 134 L96 141 L105 165 L113 158Z', '#fbf3ee'))
	art += star(101, 174, 9, '#3c3038') + star(140, 196, 6, '#e79db0') + bow(70, 220, .8, '#e79db0') + bow(170, 220, .8, '#e79db0')
	return art + line('M112 144 Q120 158 128 144', '#b9bcc4', 1)


def hoodie():
	art = p('M105 130 Q90 132 88 150 L106 156Z M135 130 Q150 132 152 150 L134 156Z', '#4a474c')
	art += jacket('#57545a', cami() + bow(120, 162, .8, '#232025') + line('M108 178 Q120 196 132 178 M113 186 l14 0', '#4a3a48', 1), 250, '#8d8a91')
	return art + both(line('M82 156 C77 182 70 212 62 236', '#d9d7db', 1.6) + line('M109 156 L112 246', '#aaa7ae', 1.2))


def leather():
	inside = (p('M108 134 Q120 146 132 134 L134 200 L106 200Z', '#fbfaf7') + p('M117 144 L123 144 L125 180 L120 188 L115 180Z', '#53603f')
			  + both(p('M110 133 L119 146 L108 152Z', '#ffffff')))
	art = jacket('#232026', inside, 260, '#6b6670') + both(p('M108 134 L95 141 L104 164 L114 156Z', '#2f2b33', '#7b7682', .7))
	return art + line('M120 172 L120 258', '#b9b6bd', 1.4) + both(line('M94 222 L106 214 M82 160 Q78 176 76 186', '#8b8692', .9))


def floral_cardigan():
	fill = '#f6efdf'
	art = jacket(fill, p('M104 146 Q112 162 120 154 Q128 162 136 146 L140 240 Q130 250 120 244 Q110 250 100 240Z', '#fdf9f0'), 236, '#c9b89a')
	art += line('M120 156 L120 172 M120 162 q-8 -4 -7 2 q3 3 7 -2 q8 -4 7 2 q-3 3 -7 -2 l-4 12 m4 -12 4 12', '#9c8a6e', .8)
	for x, y in [(98, 156), (142, 156), (101, 186), (139, 190), (97, 214), (143, 218), (107, 228), (133, 232), (82, 166), (158, 166), (74, 196), (166, 196), (68, 222), (172, 222)]:
		art += f'<circle cx="{x}" cy="{y}" r="2" fill="#d98c9d"/><path d="M{x} {y + 2}l3 3" stroke="#8a9a68" stroke-width="1"/>'
	return art + line('M118 176 q-6 6 -3 14 M122 176 q6 6 3 14', '#9c8a6e', 1)


def corset():
	fill = '#fbf8f2'
	art = both(p('M92 143 Q76 140 73 156 Q72 170 82 174 Q92 170 97 162 L99 146Z', fill) + line('M76 169 q5 4 10 0 q5 2 9 -4', '#c9bfae', 1))
	art += p('M98 145 Q108 143 110 157 Q115 166 120 158 Q125 166 130 157 Q132 143 142 145 L146 178 Q140 208 146 240 Q133 248 120 244 Q107 248 94 240 Q100 208 94 178Z', fill)
	art += line('M108 170 Q104 205 108 242 M132 170 Q136 205 132 242 M94 236 q6 6 13 2 q6 5 13 1 q7 4 13 -1 q7 4 13 -2', '#c9bfae', 1)
	return art + ''.join(f'<circle cx="120" cy="{y}" r="1.7" fill="#c6c9d1" stroke="#77737c" stroke-width=".5"/>' for y in range(170, 238, 13))


def bow_cami():
	return cami() + bow(120, 166, 1, '#232025') + line('M106 188 q14 14 28 0 M110 200 l20 0', '#6d3a55', 1)


def layer_tee():
	art = p('M100 142 L104 156 L136 156 L140 142 L146 180 Q142 210 146 248 L94 248 Q98 210 94 180Z', '#672536')
	sheer = 'M87 156 C78 160 72 190 58 238 L75 246 C84 220 91 198 96 184Z'
	art += both(p(sheer, '#f1e6e2', '#9d8585', .7))
	art += p('M87 156 Q112 148 152 143 L146 178 Q144 196 146 218 Q120 224 94 218 Q96 196 94 184Z', '#f1e6e2', '#9d8585', .7, 'fill-opacity=".94"')
	art += line('M101 143 L104 153 M139 143 L140 147', '#672536', 2.4)
	art += '<text x="120" y="190" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="11" fill="#7c3146">dreamer</text>'
	return art + star(106, 170, 5, '#a25a6c') + star(136, 204, 4, '#a25a6c') + line('M110 134 Q120 162 130 134 M112 134 Q120 150 128 134', '#a9adb5', 1)


def lace_crop():
	fill = '#fcfaf5'
	sleeve = 'M98 146 Q82 146 78 160 C72 186 62 210 57 228 Q56 236 60 240 L73 245 Q80 238 81 232 C88 214 94 196 97 172Z'
	art = both(p(sleeve, fill) + p('M59 238 L74 244 L75 249 L58 242Z', fill))
	art += p('M97 158 Q106 148 120 164 Q134 148 143 158 L143 186 Q132 194 120 183 Q108 194 97 186Z', fill) + p('M97 188 Q120 194 143 188 L143 198 Q120 204 97 198Z', fill)
	return art + both(line('M99 162 q6 6 10 0 q4 6 9 6 M100 178 q9 8 19 3 M104 146 L99 158', '#c9bfae', 1)) + bow(120, 168, .5, '#e9e1d4')


def grey_knit():
	fill = '#a7a8ad'
	art = both(p('M91 142 Q80 146 76 160 C70 190 66 214 59 236 L76 246 C86 222 92 200 97 180Z', fill) + p('M59 234 L76 242 L75 248 L58 240Z', '#96979d'))
	art += p('M107 134 Q96 138 87 145 L92 180 Q90 214 86 250 Q103 244 120 250 Q137 256 154 250 Q150 214 148 180 L153 145 Q144 138 133 134 Q120 148 107 134Z', fill)
	art += line('M108 137 Q120 151 132 137', '#7e7f86', 2.4) + line('M88 242 Q120 236 152 242', '#7e7f86', .8)
	return art + ''.join(line(f'M{x} 241 l0 8', '#7e7f86', .8) for x in range(92, 152, 5))


def fuchsia_tee():
	fill = '#e3147f'
	art = both(p('M92 143 L76 160 L86 174 L98 162Z', fill))
	return art + body(fill, 228) + line('M108 137 Q120 151 132 137', '#8f0b50', 2) + star(120, 184, 13, '#fbfaf7', '#8f0b50')


def trousers(fill, left=68, hem=521, knee=None, waist=237):
	knee = knee or left + 16
	half = f'M96 {waist} L120 {waist + 2} L121 300 L118 330 Q117 420 {left + 48} {hem} L{left} {hem} Q{knee} 420 91 320 Q87 276 96 {waist}Z'
	return both(p(half, fill))


def waistband(color, stitch='#d8d2c8'):
	return p('M96 236 Q120 240 144 236 L145 246 Q120 250 95 246Z', color) + line('M120 248 L120 292 Q117 300 110 300', stitch, .7) + both(line('M97 252 Q106 260 107 272', stitch, .7))


def bow_jeans():
	art = trousers('#a9c3dc', 66) + waistband('#9ab6d2', '#f4f7fa') + both(line('M100 300 Q96 400 80 516 M116 330 Q108 420 104 516', '#d3e2f0', 2))
	for y in (392, 424, 456):
		art += bow(88 - (y - 392) * .17, y, .75, '#3f536d') + bow(152 + (y - 392) * .17, y, .75, '#3f536d')
	return art


def light_jeans():
	art = trousers('#a9c3dc', 70) + waistband('#9ab6d2', '#f4f7fa') + both(line('M102 290 Q96 400 90 516', '#d3e2f0', 4))
	return art + line('M96 240 Q120 246 144 240', '#fbfaf7', 4.5) + bow(108, 243, 1.1, '#fbfaf7')


def star_jeans():
	art = trousers('#1b191e', 66) + waistband('#121115', '#77737c') + both(line('M102 290 Q96 400 84 516', '#3b3840', 5))
	art += p('M70 396 L92 392 L94 436 L68 438Z', '#141317', '#77737c') + line('M70 406 L92 402', '#8c8891', .8)
	art += star(143, 470, 17, '#4d4a52', '#d8d5dc') + star(96, 488, 11, '#4d4a52', '#d8d5dc') + line('M136 380 l18 -3 M138 387 l17 -2 M135 424 l20 -4', '#c9c6cd', 1.6)
	art += line('M96 243 Q120 249 144 243', '#17151a', 5) + line('M100 245 Q96 290 108 262 M101 248 Q98 312 114 262', '#c9ccd3', 1.2)
	return art + star(100, 300, 4.5, '#c9ccd3', '#77737c')


def indigo_jeans():
	art = trousers('#19171c', 74, 512) + waistband('#121115', '#c39a5c') + both(line('M98 340 Q112 346 117 338 L114 470 Q100 476 86 470Z', '#c39a5c', .9))
	return art + both(p('M73 496 L123 496 L122 514 L72 514Z', '#4a474f') + line('M75 502 L121 502', '#2b2930', .8))


def cargo():
	art = trousers('#f4f1ea', 66) + waistband('#ebe6dc', '#bdb4a4')
	art += both(p('M70 368 L98 362 L100 412 L68 416Z', '#efeae0', '#a89f90') + p('M69 368 L99 362 L99 376 L69 382Z', '#e6e0d3', '#a89f90'))
	return art + both(line('M104 300 Q96 420 92 516', '#cfc7b8', 1.4)) + p('M95 242 L146 242 Q128 268 100 300 Q96 272 95 242Z', '#fbf9f4', '#c9bfae', .8, 'fill-opacity=".88"') + line('M100 300 l-4 22 M103 297 l2 24', '#c9bfae', 1.4)


def olive():
	art = trousers('#6d5a3e', 68, 514) + waistband('#614f35', '#a8916b') + both(line('M104 296 Q92 420 84 508', '#4c3f2b', 1.4) + line('M94 340 Q104 352 116 344', '#4c3f2b', 1))
	return art + line('M116 242 q-6 20 -4 40 M124 242 q6 20 3 42', '#3d3222', 1.8)


def joggers():
	half = 'M96 237 L120 239 L121 300 L119 338 Q116 420 113 498 L113 512 L96 512 L95 498 Q88 420 91 320 Q87 276 96 237Z'
	art = both(p(half, '#a7a8ad') + p('M95 496 L113 496 L113 512 L96 512Z', '#96979d') + ''.join(line(f'M{x} 498 l0 12', '#7e7f86', .7) for x in range(99, 112, 4)))
	return art + p('M96 236 Q120 240 144 236 L145 247 Q120 251 95 247Z', '#96979d') + line('M117 244 q-6 18 -5 34 M123 244 q6 18 5 34', '#6f7077', 2)


def platforms():
	shoe = (p('M96 506 L115 506 L117 520 Q116 527 105 527 Q90 527 90 521 Q91 514 98 512Z', '#5d1a2c') + p('M89 521 Q92 527 105 527 Q116 527 118 520 L118 531 Q104 536 89 531Z', '#1d171b')
			+ line('M96 514 Q105 519 116 514', '#c98a98', 1.2) + line('M93 520 q5 -5 11 -2', '#a9566a', 1.6))
	return both(shoe)


def grey_boots():
	boot = p('M97 488 L116 488 L117 524 Q117 529 108 529 Q90 529 89 523 Q90 516 99 514Z', '#77757a') + p('M89 523 Q95 530 108 529 Q116 529 117 525 L117 533 L90 532Z', '#4f4d53') + line('M99 511 L115 511 M113 490 L113 524', '#a9a7ac', .8)
	return both(boot)


def black_puff_top():
	fill = '#211d22'
	art = both(p('M99 141 Q82 132 73 148 Q67 166 75 176 Q86 182 95 171 L100 152Z', fill, '#6a626c') + line('M76 174 q5 3 9 -1 q5 2 9 -4 M80 146 q-4 12 -1 24 M89 143 q-6 12 -4 28', '#6a626c', .8))
	art += p('M98 143 L106 143 Q108 160 120 162 Q132 160 134 143 L142 143 L146 178 Q141 200 143 222 L148 248 L92 248 L97 222 Q99 200 94 178Z', fill, '#6a626c')
	art += line('M106 160 l3 7 m4 -5 l2 8 m5 -8 v9 m5 -9 l-2 8 m7 -10 l-3 7', '#6a626c', .8) + line('M97 206 Q120 210 143 206 M97 216 Q120 220 143 216', '#8a828c', 1.1)
	return art + bow(120, 212, .7, '#453f48')


def black_mini_skirt():
	art = p('M96 236 L144 236 Q159 264 160 345 Q120 350 80 345 Q81 264 96 236Z', '#211d22', '#6a626c')
	return art + line('M96 244 Q120 248 144 244 M112 250 Q106 300 100 344 M132 250 Q138 300 146 343', '#544e57', .9)


def laceup_boots():
	boot = p('M96.5 402 L117.5 402 Q118 440 115 466 Q114 484 116.5 500 L117.5 524 Q117 531 108 531 Q87 531 87 523 Q89 515 98 509 Q101 486 98 460 Q95 430 96.5 402Z', '#1d1a1d', '#6b656b')
	boot += p('M87 524 Q95 530 108 529 Q116 529 117.5 524 L117.5 535 L88 534Z', '#0f0d0f')
	boot += ''.join(line(f'M102 {y} l10 7 m0 -7 l-10 7', '#a9a3a9', .9) for y in range(408, 500, 9))
	return both(boot + line('M97 408 L117 408', '#6b656b', 1.4))


def white_tee():
	fill = '#fdfdfb'
	art = both(p('M92 143 L79 156 L74 172 L86 176 L97 162Z', fill, '#8f8a90'))
	return art + body(fill, 248) + line('M108 137 Q120 151 132 137', '#b9b5bb', 2.2)


def plaid_jeans():
	art = trousers('#1b191e', 60, 494, 78) + both(line('M100 320 Q92 410 84 492', '#46434c', 1.6) + line('M61 488 L107 488', '#c39a5c', .7))
	shirt = '#47506a'
	drape = 'M95 237 Q84 280 70 362 L94 374 Q100 318 112 254Z'
	check = lambda x: ''.join(line(d, '#c9cbd6', .7) for d in (f'M{x} 268 L{x - 16} 362', f'M{x + 9} 270 L{x - 6} 370', 'M87 280 L106 286', 'M80 312 L102 320', 'M74 344 L96 354'))
	art += both(p(drape, shirt, '#23283a') + check(95))
	art += p('M93 235 Q120 241 147 235 L148 251 Q120 258 92 251Z', shirt, '#23283a') + line('M94 243 Q120 249 146 243', '#c9cbd6', .8)
	art += p('M113 248 L107 302 L120 306 L124 252Z', '#3d4560', '#23283a') + p('M122 250 L131 294 L142 289 L129 248Z', shirt, '#23283a')
	return art + p('M111 243 Q120 237 130 244 Q131 255 121 256 Q110 255 111 243Z', '#525b77', '#23283a') + line('M110 270 L122 273 M126 270 L136 266', '#c9cbd6', .8)


def strappy_sandals():
	foot = p('M98 503 L115.5 503 L115 520 Q114 527 102 528 Q89 529 89 523 Q91 517 98 512Z', '#c4946c', '#8d6248', .6)
	sole = p('M87 524 Q95 530 107 529 Q117 529 117 524 L117 534 L88 534Z', '#1b181b')
	straps = line('M98 505 L116 505 M97 510 L115 517 M115 509 L98 515 M92 519 Q103 516 115 522 M105 505 L103 527', '#1b181b', 2.6)
	toes = ''.join(f'<circle cx="{x}" cy="525" r="1.2" fill="#b3263c"/>' for x in (92, 96, 100, 104))
	return both(foot + sole + straps + toes)


def check_vest():
	check = '<defs><pattern id="check" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#a99782"/><path d="M0 0h2v2h-2zM2 2h2v2h-2z" fill="#8d7a66"/></pattern></defs>'
	art = p('M100 141 L110 138 L120 180 L130 138 L140 141 Q137 164 148 180 Q143 210 149 250 L133 262 L120 248 L107 262 L91 250 Q97 210 92 180 Q103 164 100 141Z', 'url(#check)', '#5f5044')
	art += line('M110 138 L120 180 L130 138 M120 180 L120 248 M99 226 L110 224 M130 224 L141 226', '#5f5044', 1)
	art += ''.join(f'<circle cx="120" cy="{y}" r="2.3" fill="#2c2420"/>' for y in (188, 206, 224, 241))
	return check + art + line('M110 131 Q120 160 130 131', '#c9ccd3', 3, 'stroke-dasharray="1 3.4"')


def cream_trousers():
	art = trousers('#ecdfc4', 66, 520, 82) + waistband('#e3d4b5', '#b9a680')
	return art + both(line('M102 290 Q98 400 90 516', '#cdbb95', 1.3) + line('M80 380 Q94 420 92 470', '#cdbb95', .9))


TOP, JACKET, BOTTOM, SHOES = '40 122 160 148', '40 122 160 150', '58 228 124 304', '82 484 76 56'
SKIRT, BOOTS = '70 228 100 126', '76 396 88 144'
PIECES = {
	'patch-jacket': (patch_jacket, JACKET), 'charcoal-hoodie': (hoodie, JACKET), 'leather-jacket': (leather, JACKET), 'floral-cardigan': (floral_cardigan, JACKET),
	'lace-corset': (corset, TOP), 'bow-cami': (bow_cami, TOP), 'layer-tee': (layer_tee, TOP), 'lace-crop': (lace_crop, TOP), 'grey-knit': (grey_knit, TOP), 'fuchsia-tee': (fuchsia_tee, TOP),
	'bow-jeans': (bow_jeans, BOTTOM), 'light-jeans': (light_jeans, BOTTOM), 'star-jeans': (star_jeans, BOTTOM), 'indigo-jeans': (indigo_jeans, BOTTOM),
	'white-cargo': (cargo, BOTTOM), 'olive-trousers': (olive, BOTTOM), 'grey-joggers': (joggers, BOTTOM),
	'merlot-platforms': (platforms, SHOES), 'grey-boots': (grey_boots, SHOES),
	'black-puff-top': (black_puff_top, TOP), 'black-mini-skirt': (black_mini_skirt, SKIRT), 'laceup-boots': (laceup_boots, BOOTS),
	'white-tee': (white_tee, TOP), 'plaid-jeans': (plaid_jeans, BOTTOM), 'strappy-sandals': (strappy_sandals, SHOES),
	'check-vest': (check_vest, TOP), 'cream-trousers': (cream_trousers, BOTTOM),
}

for name, (draw, crop) in PIECES.items():
	folder = ROOT / name
	folder.mkdir(parents=True, exist_ok=True)
	art = draw()
	for file, box in (('fitted.svg', '0 0 240 560'), ('illustration.svg', crop)):
		w, h = box.split()[2:]
		(folder / file).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" width="{int(w) * 4}" height="{int(h) * 4}">{art}</svg>\n', encoding='utf-8')
print(len(PIECES), 'pieces drawn')
