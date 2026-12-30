// Alice's closet, outfits and style preferences.
import type { Category, Garment, Outfit, Preferences, Profile } from '../model';
import { demoWardrobe } from './alison';
import { emptyPreferences, item } from './shared';

const alicePreferences = (): Preferences => ({ ...emptyPreferences(), colorSeason: 'True Summer', styles: 'streetwear, coquette, hyperfeminine, androgynous', colors: 'navy, grey, plum, burgundy, muted turquoise, black, white, fuchsia, cobalt, emerald', patterns: 'tartan, stripes, checks', textures: 'denim, knit, lace', silhouettes: 'baggy, wide-leg, oversized, relaxed, fitted tops', jewelry: 'silver', comfort: 'more coverage, relaxed, easy movement', occasions: 'casual, weekend, picnic', seasons: 'spring, summer, autumn, winter', sustainability: 'rediscover pieces', customTags: 'masculine and feminine mix, bows, bright winter accents', onboarded: true });
const aliceCloset: Record<string, string> = { 'white-boatneck':'', 'blue-jeans':'streetwear,baggy', 'black-boots':'streetwear' };
// Borrowed pieces Alice no longer keeps.
const removed = new Set(['white-cropped-teddy-tee', 'navy-tank-cardigan', 'pink-ruffle-tank', 'pink-boatneck', 'pale-pink-cropped-poplin-blouse', 'baby-blue-vest', 'pink-chenille-polo', 'poolside-cardigan', 'plum-cardigan', 'taupe-wide-leg-trousers', 'black-trousers', 'heather-grey-pleated-micro-skirt', 'floral-skirt', 'white-tennis-sneakers', 'black-loafers', 'merlot-shiny-mary-janes', 'nine-west-flats']);
// Original artwork drawn by scripts/alice-artwork.py.
type AlicePiece = [string, string, Category, string, string, string, string, string, Garment['sleeveLength']?];
const alicePieces: AlicePiece[] = [
  ['patch-jacket','Pink patchwork star jacket','top','pink cream','graphic','quilted cotton','streetwear,coquette,hyperfeminine','relaxed oversized','long'],
  ['charcoal-hoodie','Washed charcoal zip hoodie','top','charcoal gray','solid','washed cotton','streetwear,androgynous','oversized','long'],
  ['leather-jacket','Black leather zip jacket','top','black','solid','leather','androgynous,streetwear','oversized','long'],
  ['floral-cardigan','Cream ditsy floral tie cardigan','top','cream','floral','fine knit','coquette,romantic','fitted','long'],
  ['lace-corset','White lace corset puff-sleeve top','top','white','solid','lace','coquette,hyperfeminine,romantic','fitted','short'],
  ['bow-cami','White ribbon-bow graphic cami','top','white','graphic','ribbed knit','coquette,streetwear','fitted cropped','sleeveless'],
  ['layer-tee','Burgundy layered off-shoulder tee','top','burgundy','graphic','sheer knit','streetwear,coquette','relaxed layered','long'],
  ['lace-crop','White puff-sleeve lace crop top','top','white','solid','lace','coquette,hyperfeminine','fitted cropped','long'],
  ['grey-knit','Heather grey relaxed knit sweater','top','gray','solid','knit','androgynous,streetwear','relaxed','long'],
  ['fuchsia-tee','Fuchsia star baby tee','top','fuchsia','graphic','cotton','coquette,streetwear','fitted cropped','short'],
  ['bow-jeans','Light blue low-rise baggy bow jeans','bottom','light blue denim','solid','denim','streetwear,coquette,baggy','low-rise baggy wide-leg'],
  ['light-jeans','Light-wash baggy jeans with white bow','bottom','light blue denim','solid','denim','coquette,streetwear,baggy','baggy wide-leg'],
  ['star-jeans','Grey star-camo wide-leg cargo jeans','bottom','gray','graphic','denim','streetwear,androgynous,baggy','relaxed wide-leg'],
  ['indigo-jeans','Black barrel-leg carpenter jeans','bottom','black denim','solid','denim','androgynous,streetwear,baggy','mid-rise relaxed barrel full-length'],
  ['white-cargo','White baggy cargo pants','bottom','white','solid','cotton','streetwear,hyperfeminine,baggy','baggy wide-leg'],
  ['olive-trousers','Olive brown baggy drawstring trousers','bottom','olive brown','solid','cotton twill','androgynous,streetwear,baggy','baggy wide-leg'],
  ['grey-joggers','Heather grey knit jogger pants','bottom','gray','solid','knit','streetwear,androgynous','relaxed tapered'],
  ['merlot-platforms','Merlot chunky platform loafers','shoes','merlot','solid','patent leather','androgynous,coquette','platform'],
  ['grey-boots','Grey suede ankle boots','shoes','gray','solid','suede','streetwear,androgynous','ankle'],
  ['black-puff-top','Black puff-sleeve milkmaid top','top','black','solid','linen','coquette,romantic','fitted','short'],
  ['black-mini-skirt','Black fitted mini skirt','bottom','black','solid','linen','coquette,streetwear','fitted mini'],
  ['laceup-boots','Black knee-high lace-up boots','shoes','black','solid','leather','streetwear,androgynous','knee-high'],
  ['white-tee','White fitted crew tee','top','white','solid','cotton','streetwear,androgynous','fitted','short'],
  ['plaid-jeans','Cargo Pant Hash Camo','bottom','olive green','camo','cotton ripstop','streetwear,androgynous,baggy','baggy wide-leg'],
  ['strappy-sandals','Black chunky strappy sandals','shoes','black','solid','leather','streetwear,androgynous','platform'],
  ['check-vest','Taupe check waistcoat with silver chain','top','taupe','checks','woven','androgynous,streetwear','fitted','sleeveless'],
  ['cream-trousers','Cream wide-leg trousers','bottom','cream','solid','cotton twill','androgynous,streetwear','wide-leg relaxed']
];
const aliceFolder = '/images/wardrobe/alice/';
const productDetails: Record<string, Pick<Garment, 'price' | 'material' | 'notes'>> = {
  'bow-jeans': {price: 24, material: '100% cotton', notes: 'Low rise waist. Baggy fit. Bow detailing. Rigid denim fabric. Owner-provided price: $24 USD.'},
  'indigo-jeans': {price: 240, material: '100% cotton', notes: 'The Barrel Jean Carpenter Black. Mid-rise, relaxed barrel leg that tapers at the ankle, full length, no stretch. Black overdyed nailhead canvas with a soft stone wash and subtle wear. Front carpenter patches with rivets, five-pocket styling, zip fly, anti-silver Ksubi branded hardware, T-box branding, 3x4 cross embroidery and a removable woven pocket tag. Owner-provided price: $240 USD.'},
  'star-jeans': {price: 65, material: '98% cotton, 2% elastane', notes: 'Wide-leg washed denim with silver-tone zip pockets and studs. Relaxed through hip and thigh, straight to the hem, mid-rise. Pigment-printed grey star camo on pre-washed denim-weight twill that softens with wear. Sizes S to XXL: waist 68 to 84 cm, length 102 to 110 cm. Pairs with a fitted or washed graphic tee and chunky sneakers or platform boots. Owner-provided price: $65 USD.'}
};
const aliceGarments = (): Garment[] => alicePieces.map(([key,name,category,color,pattern,texture,styles,silhouette,sleeveLength]) => ({
  ...item(`alice-${key}`,name,category,color,pattern,texture,styles,'casual,weekend,dinner','medium',silhouette),
  image: `${aliceFolder}${key}/fitted.svg`, illustration: `${aliceFolder}${key}/illustration.svg`, ...(sleeveLength ? {sleeveLength} : {}),
  ...productDetails[key]
}));
export function aliceProfile(): Profile {
  const wardrobe = [...aliceGarments(), ...demoWardrobe().filter(g => g.id in aliceCloset).map(g => ({...g, styles: [...g.styles, ...aliceCloset[g.id].split(',').filter(Boolean)]}))];
  const looks: [string, string, string][] = [
    ['alice-patch-jacket','alice-bow-jeans','alice-strappy-sandals'], ['alice-layer-tee','alice-light-jeans','black-boots'],
    ['alice-lace-corset','alice-white-cargo','alice-merlot-platforms'], ['alice-charcoal-hoodie','alice-star-jeans','black-boots'],
    ['alice-leather-jacket','alice-indigo-jeans','black-boots'], ['alice-floral-cardigan','alice-olive-trousers','alice-merlot-platforms'],
    ['alice-lace-crop','alice-light-jeans','alice-strappy-sandals'], ['alice-grey-knit','alice-grey-joggers','alice-grey-boots'],
    ['alice-black-puff-top','alice-black-mini-skirt','alice-laceup-boots'], ['alice-white-tee','alice-plaid-jeans','alice-strappy-sandals'],
    ['alice-check-vest','alice-cream-trousers','alice-strappy-sandals']
  ];
  const saved: Outfit[] = looks.map((items, index) => ({id: `alice-look-${index + 1}`, items, prompt: '', explanation: 'A favorite from Alice’s demo closet.', favorite: index === 0, created: 0}));
  // Seeded at the latest version so owner-closet migrations never rewrite this demo.
  return {id: 'alice', wardrobe, preferences: alicePreferences(), saved, currentOutfit: saved[0], wears: [], feedback: {}, history: [], seedVersion: 42};
}
const oldDenim: Record<string, string> = {
  'alice-bow-jeans': 'Bow-tie baggy flare jeans', 'alice-star-jeans': 'Washed black star-patch cargo jeans',
};
// Earlier names of pieces that have since been swapped for a different garment.
const swapped: Record<string, string[]> = {
  'alice-indigo-jeans': ['Dark indigo cuffed carpenter jeans', 'Black cuffed carpenter jeans', 'Black washed low-rise carpenter jeans'],
  'alice-plaid-jeans': ['Wide-leg indigo jeans with tied tartan shirt', 'Wide-leg black jeans with tied tartan shirt']
};
function withoutRemoved(stored: Profile, fresh: Profile): Profile {
  const uses = (look?: Outfit) => !!look?.items.some(id => removed.has(id));
  if (!stored.wardrobe.some(g => removed.has(g.id))) return stored;
  return {...stored,
    wardrobe: stored.wardrobe.filter(g => !removed.has(g.id)),
    saved: stored.saved.flatMap(look => uses(look) ? fresh.saved.filter(other => other.id === look.id) : [look]),
    currentOutfit: uses(stored.currentOutfit) ? fresh.currentOutfit : stored.currentOutfit};
}
// Brings an earlier stored Alice demo up to date without dropping anything added since.
export function refreshAlice(stored: Profile): Profile {
  const fresh = aliceProfile();
  stored = withoutRemoved(stored, fresh);
  stored = {...stored, wardrobe: stored.wardrobe.map(g => {
    const next = swapped[g.id]?.includes(g.name) && fresh.wardrobe.find(other => other.id === g.id);
    return next ? {...next, wears: g.wears, favorite: g.favorite} : g;
  })};
  stored = {...stored, wardrobe: stored.wardrobe.map(g => {
    const key = g.id.replace(/^alice-/, ''), next = productDetails[key] && fresh.wardrobe.find(other => other.id === g.id);
    return next && g.price === undefined && !g.material ? {...g, name: next.name, color: next.color, silhouette: next.silhouette, ...productDetails[key]} : g;
  })};
  const renamed = fresh.wardrobe.filter(g => oldDenim[g.id] && stored.wardrobe.some(old => old.id === g.id && old.name === oldDenim[g.id]));
  if (renamed.length) stored = {...stored, wardrobe: stored.wardrobe.map(old => { const next = renamed.find(g => g.id === old.id); return next ? {...old, name: next.name, color: next.color} : old; })};
  if (!stored.wardrobe.some(g => g.id === 'alice-patch-jacket')) return {...stored, preferences: fresh.preferences, currentOutfit: fresh.currentOutfit,
    wardrobe: [...fresh.wardrobe, ...stored.wardrobe.filter(g => g.id !== 'gray-argyle-collared-sweater' && !fresh.wardrobe.some(other => other.id === g.id))],
    saved: [...fresh.saved, ...stored.saved.filter(look => !look.id.startsWith('alice-look-'))]};
  if (!stored.preferences.patterns.includes('argyle') && stored.wardrobe.some(g => g.id === 'alice-check-vest')) return stored;
  const dropped = 'gray-argyle-collared-sweater';
  return {...stored,
    preferences: {...stored.preferences, colors: fresh.preferences.colors, patterns: fresh.preferences.patterns},
    currentOutfit: stored.currentOutfit?.items.includes(dropped) ? fresh.currentOutfit : stored.currentOutfit,
    wardrobe: [...stored.wardrobe.filter(g => g.id !== dropped), ...fresh.wardrobe.filter(g => !stored.wardrobe.some(other => other.id === g.id))],
    saved: [...stored.saved.filter(look => !look.items.includes(dropped)), ...fresh.saved.filter(look => !stored.saved.some(other => other.id === look.id))]};
}
