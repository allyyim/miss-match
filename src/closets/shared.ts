// Catalog details and helpers used by every closet.
import type { Category, Garment, Preferences } from '../model';
import { wardrobeAssetPath, wardrobeCutoutPath } from '../wardrobeAssets';

export const emptyPreferences = (): Preferences => ({ colorSeason: '', styles: '', colors: '', patterns: '', textures: '', silhouettes: '', jewelry: '', comfort: '', occasions: '', seasons: '', weather: '', sustainability: '', customTags: '', learning: true, cpw: true, showImpact: true, onboarded: false });
const photos: Record<string, string> = {
 'black-kindred-top':'tops/black-kindred-top/photo.jpg', 'white-short-sleeve-boatneck':'tops/white-short-sleeve-boatneck/photo.jpg',
 'brown-beige-plaid-mini-skirt':'bottoms/brown-beige-plaid-mini-skirt/photo.jpg',
 'pink-ruffle-tank':'tops/pink-ruffle-tank/photo.jpg', 'buttercream-linen-top':'tops/buttercream-linen-top/photo.jpg',
 'black-halter-top':'tops/black-halter-top/photo.jpg','pink-chenille-polo':'tops/pink-chenille-polo/photo.png','black-patent-flats':'shoes/black-patent-ballet-flats/photo.png','pink-boatneck':'tops/pink-boatneck-top/photo.jpg','white-boatneck':'tops/white-boatneck-top/photo.jpg','black-linen-micro-skort':'bottoms/black-linen-micro-skort/photo.jpg', 'pine-houndstooth-belt-shorts':'bottoms/pine-houndstooth-belt-shorts/photo.jpg',
 'navy-tank-cardigan':'tops/navy-sleeveless-cardigan/photo.jpg','baby-blue-vest':'tops/baby-blue-croquet-vest/photo.jpg',
 'poolside-cardigan':'tops/poolside-cardigan/photo.jpg','plum-cardigan':'tops/plum-cardigan/photo.webp','oatmeal-cardigan':'tops/oatmeal-scallop-cardigan/photo.jpg','heather-grey-pleated-micro-skirt':'bottoms/grey-pleated-micro-skirt/photo.jpg',
 'ivory-shirt':'tops/white-drapey-blouse/photo.jpg','black-trousers':'bottoms/black-flared-trousers/photo.jpg','medium-denim-a-line-mini-skirt':'bottoms/denim-mini-skirt/photo.jpg','brown-boatneck':'tops/black-boatneck-top/photo.jpg','nine-west-flats':'shoes/nude-ballet-flats/photo.jpg','white-tennis-sneakers':'shoes/white-sneakers/photo.webp',
 'blush-blouse':'tops/blush-bodysuit/photo.jpg', 'cream-blouse':'tops/cacao-square-neck-bodysuit/photo.jpg', 'chocolate-knit':'tops/green-knit-top/photo.jpg', 'gray-argyle-collared-sweater':'tops/argyle-sweater/photo.webp',
 'warm-red-fitted-cardigan':'tops/red-cardigan/photo.webp', 'white-cropped-teddy-tee':'tops/white-teddy-tee/photo.jpg', 'blue-jeans':'bottoms/blue-jeans/photo.jpg',
 'floral-skirt':'bottoms/birch-twirl-skirt/photo.jpg', 'houndstooth-skirt':'bottoms/houndstooth-mini-skirt/photo.jpg', 'black-boots':'shoes/black-knee-boots/photo.webp', 'heeled-below-knee-boots':'shoes/black-knee-boots/photo.webp',
 'brown-boots':'shoes/brown-knee-boots/photo.jpg', 'merlot-shiny-mary-janes':'shoes/brown-mary-janes/photo.webp', 'chocolate-trousers':'bottoms/chocolate-trousers/photo.jpg',
 'taupe-wide-leg-trousers':'bottoms/tan-wide-leg-trousers/photo.jpg', 'merlot-knee-high-block-heel-boots':'shoes/merlot-knee-boots/photo.jpg', 'yellow-knit':'tops/yellow-cashmere-tee/photo.jpg',
 'pale-pink-cropped-poplin-blouse':'tops/pink-poplin-blouse/photo.jpg', 'black-knit':'tops/black-sheer-blouse/photo.jpg', 'black-loafers':'shoes/black-loafers/photo.jpg',
 'black-high-rise-relaxed-jeans':'bottoms/black-high-rise-relaxed-jeans/photo.jpg', 'levi-725-heritage-bootcut-jeans':'bottoms/levi-725-heritage-bootcut-jeans/photo.png', 'heather-dark-grey-cardigan':'tops/heather-dark-grey-cardigan/photo.jpg', 'navy-ribbed-baby-tee':'tops/navy-ribbed-baby-tee/photo.jpg', 'pink-crewneck-tee':'tops/pink-crewneck-tee/photo.jpg',
 'light-birch-satin-squareneck-bustier':'tops/light-birch-satin-squareneck-bustier/photo.jpg', 'pink-floral-mesh-puff-sleeve-top':'tops/pink-floral-mesh-puff-sleeve-top/photo.jpg'
};
const topConstruction: Record<string, Pick<Garment, 'sleeveLength' | 'neckline'>> = {
 'ivory-shirt': {sleeveLength:'short',neckline:'collared'}, 'blush-blouse': {sleeveLength:'long',neckline:'round'},
 'black-knit': {sleeveLength:'long',neckline:'v-neck'}, 'chocolate-knit': {sleeveLength:'long',neckline:'collared'},
 'cream-blouse': {sleeveLength:'long',neckline:'square'}, 'yellow-knit': {sleeveLength:'short',neckline:'round'},
 'gray-argyle-collared-sweater': {sleeveLength:'long',neckline:'collared'},
 'pale-pink-cropped-poplin-blouse': {sleeveLength:'short',neckline:'round'},
 'warm-red-fitted-cardigan': {sleeveLength:'long',neckline:'round'}, 'white-cropped-teddy-tee': {sleeveLength:'short',neckline:'round'},
 'heather-dark-grey-cardigan': {sleeveLength:'long',neckline:'round'}, 'navy-ribbed-baby-tee': {sleeveLength:'short',neckline:'round'}, 'pink-crewneck-tee': {sleeveLength:'short',neckline:'round'},
 'brown-boatneck': {sleeveLength:'long',neckline:'boatneck'}, 'black-kindred-top': {sleeveLength:'sleeveless',neckline:'boatneck'},
 'white-short-sleeve-boatneck': {sleeveLength:'short',neckline:'boatneck'},
 'poolside-cardigan': {sleeveLength:'long',neckline:'round'}, 'plum-cardigan': {sleeveLength:'long',neckline:'round'}, 'oatmeal-cardigan': {sleeveLength:'long',neckline:'round'},
 'navy-tank-cardigan': {sleeveLength:'sleeveless',neckline:'round'}, 'baby-blue-vest': {sleeveLength:'sleeveless',neckline:'v-neck'},
 'black-halter-top': {sleeveLength:'sleeveless',neckline:'square'}, 'pink-ruffle-tank': {sleeveLength:'sleeveless',neckline:'v-neck'}, 'buttercream-linen-top': {sleeveLength:'sleeveless',neckline:'v-neck'}, 'pink-chenille-polo': {sleeveLength:'short',neckline:'collared'},
 'light-birch-satin-squareneck-bustier': {sleeveLength:'sleeveless',neckline:'square'}, 'pink-floral-mesh-puff-sleeve-top': {sleeveLength:'short',neckline:'round'},
 'brown-floral-mesh-puff-sleeve-top': {sleeveLength:'short',neckline:'round'}
};
export function sourcePhotoPath(id:string):string|undefined {
 return photos[id]?wardrobeAssetPath(`/images/wardrobe/${photos[id]}`):undefined;
}
// Illustrated pieces that do not have a garment-only photo (and so no cutout) yet.
const illustrationFolders: Record<string, string> = {'brown-floral-mesh-puff-sleeve-top':'tops/brown-floral-mesh-puff-sleeve-top'};
export function illustrationPath(id:string):string {
 const folder=photos[id]?.replace(/\/photo\.\w+$/,'')??illustrationFolders[id];
 return folder?`/images/wardrobe/${folder}/illustration.svg`:wardrobeAssetPath(`/images/wardrobe/${id}.svg`);
}
export const item = (id: string, name: string, category: Category, color: string, pattern: string, texture: string, styles: string, occasions: string, warmth: Garment['warmth'], silhouette: string): Garment => ({id, name, category, image: wardrobeCutoutPath(photos[id]?`/images/wardrobe/${photos[id]}`:illustrationPath(id)), color, pattern, texture, styles: styles.split(','), occasions: occasions.split(','), seasons: ['spring','summer','autumn','winter'], warmth, ...topConstruction[id], material: '', silhouette, notes: '', currency: 'USD', wears: 0, sample: true, favorite: false});
