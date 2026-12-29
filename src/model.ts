import type { PriceReference } from './priceReferences';
import type { MaterialReference } from './materialReferences';

export type Category = 'top' | 'bottom' | 'shoes';
export interface Garment {
  id: string; name: string; category: Category; image: string; color: string; pattern: string; texture: string;
  styles: string[]; seasons: string[]; occasions: string[]; warmth: 'light' | 'medium' | 'warm' | 'unknown';
  sleeveLength?: 'short' | 'long' | 'sleeveless'; neckline?: 'round' | 'v-neck' | 'square' | 'boatneck' | 'collared';
  material: string; materialSource?: MaterialReference; silhouette: string; notes: string; price?: number; demoPrice?: boolean; priceSource?: PriceReference; currency: string; wears: number; sample: boolean; favorite: boolean; productUrl?: string;
}
export interface Outfit { id: string; items: [string, string, string]; prompt: string; explanation: string; favorite: boolean; liked?: boolean; created: number }
export interface Wear { id: string; items: string[]; date: number }
export interface Preferences { styles: string; colors: string; patterns: string; textures: string; silhouettes: string; jewelry: string; comfort: string; occasions: string; seasons: string; weather: string; sustainability: string; customTags: string; learning: boolean; cpw: boolean; showImpact: boolean; onboarded: boolean }
export interface Profile { id: 'my-profile' | 'test-user'; wardrobe: Garment[]; preferences: Preferences; saved: Outfit[]; currentOutfit?: Outfit; wears: Wear[]; feedback: Record<string, number>; outfitFeedback?: Record<string, number>; history: string[]; seedVersion?: number; demoPricingVersion?: number }
export const emptyPreferences = (): Preferences => ({ styles: '', colors: '', patterns: '', textures: '', silhouettes: '', jewelry: '', comfort: '', occasions: '', seasons: '', weather: '', sustainability: '', customTags: '', learning: true, cpw: true, showImpact: true, onboarded: false });
export const myPreferences = (): Preferences => ({ ...emptyPreferences(), styles: '90s minimalism, romantic, Scandinavian minimalism, preppy, office siren, date-night', colors: 'black, chocolate, cream, baby blue, blush, lilac, butter yellow, muted turquoise', patterns: 'houndstooth, argyle, delicate floral', textures: 'fine knit, satin, lace, sheer', silhouettes: 'fitted, tailored, straight, A-line', jewelry: 'gold', comfort: 'classy, comfortable, understated', occasions: 'work, casual, dinner, evening', seasons: 'spring, summer, autumn, winter', sustainability: 'rewear and care', onboarded: true });
const photos: Record<string, string> = {
 'ivory-shirt':'magnolia-poplin-shirt.jpg','black-trousers':'black-trousers.jpg','medium-denim-a-line-mini-skirt':'medium-denim-a-line-mini-skirt.jpg','brown-boatneck':'brown-boatneck.jpg','nine-west-flats':'nine-west-flats.jpg','white-tennis-sneakers':'white sneakers.webp',
 'blush-blouse': 'blush blouse.jpg', 'cream-blouse': 'cream blouse.jpg', 'chocolate-knit': 'green knit.jpg', 'gray-argyle-collared-sweater': 'argyle sweater.jpg',
 'warm-red-fitted-cardigan': 'red cardigan.webp', 'white-cropped-teddy-tee': 'white tshirt.webp', 'blue-jeans': 'blue jeans.jpg',
 'floral-skirt': 'floral skirt.webp', 'houndstooth-skirt': 'houndstooth.jpg', 'black-boots': 'black boots.webp', 'heeled-below-knee-boots':'black boots.webp',
 'brown-boots': 'brown boots.jpg', 'merlot-shiny-mary-janes': 'merlot mary janes.jpg', 'chocolate-trousers': 'chocolate trousers.jpg',
 'taupe-wide-leg-trousers': 'tan trousers.jpg', 'merlot-knee-high-block-heel-boots': 'merlot boots.jpg', 'yellow-knit': 'lemonade-crewneck-cardigan.jpg',
 'pale-pink-cropped-poplin-blouse': 'Pale pink cropped poplin blouse.jpg', 'black-knit':'black sheer blouse.jpg', 'black-loafers':'black loafers.jpg'
};
const topConstruction: Record<string, Pick<Garment, 'sleeveLength' | 'neckline'>> = {
 'ivory-shirt': {sleeveLength:'long',neckline:'collared'}, 'blush-blouse': {sleeveLength:'long',neckline:'round'},
 'black-knit': {sleeveLength:'long',neckline:'v-neck'}, 'chocolate-knit': {sleeveLength:'long',neckline:'collared'},
 'cream-blouse': {sleeveLength:'long',neckline:'square'}, 'yellow-knit': {sleeveLength:'short',neckline:'round'},
 'gray-argyle-collared-sweater': {sleeveLength:'long',neckline:'collared'},
 'pale-pink-cropped-poplin-blouse': {sleeveLength:'short',neckline:'round'},
 'warm-red-fitted-cardigan': {sleeveLength:'long',neckline:'v-neck'}, 'white-cropped-teddy-tee': {sleeveLength:'short',neckline:'round'},
 'brown-boatneck': {sleeveLength:'long',neckline:'boatneck'}
};
const item = (id: string, name: string, category: Category, color: string, pattern: string, texture: string, styles: string, occasions: string, warmth: Garment['warmth'], silhouette: string): Garment => ({id, name, category, image: `/images/wardrobe/${photos[id] ?? `${id}.svg`}`, color, pattern, texture, styles: styles.split(','), occasions: occasions.split(','), seasons: ['spring','summer','autumn','winter'], warmth, ...topConstruction[id], material: '', silhouette, notes: '', currency: 'USD', wears: 0, sample: true, favorite: false});
export const demoWardrobe = (): Garment[] => [
 ({...item('ivory-shirt','Magnolia poplin shirt','top','white magnolia','solid','poplin','classic,preppy,minimalist','work,casual','light','fitted'),notes:'Long sleeves with button cuffs. Pointed shirt collar, open V front and button placket below the bust. Fitted waist, curved princess seams and a softly curved hip-length hem.'}),
 ({...item('blush-blouse','Blush bodysuit','top','blush','solid','sheer chiffon-like woven','romantic,vintage','dinner,date-night,casual','light','blouson bodysuit'),notes:'Round neckline. Long, softly full sleeves with narrow gathered cuffs. Airy sheer overlay with a gently gathered hip-length blouson hem, subtle V-shaped lining and an opaque fitted brief. Appearance matched to the supplied photo; fiber composition is not confirmed.'}),
 ({...item('black-knit','Black sheer ruffle V-neck blouse','top','black','solid','chiffon, sheer','90s minimalism,office siren,romantic','dinner,date-night,evening','light','fitted'), notes:'Long sleeves. Ruffled V-neck and front opening with two narrow tie closures. Sheer fabric and softly ruffled hem.'}),
 item('chocolate-knit','Green fine-knit top','top','green','solid','cashmere, fine knit','Scandinavian minimalism,90s minimalism,minimalist','work,casual,dinner,date-night','medium','fitted'),
 ({...item('brown-boatneck','Mocha brown ribbed boatneck long-sleeve top','top','mocha brown','solid','ribbed cotton','classic,minimalist,90s minimalism','work,casual,dinner','light','fitted hip-length'),material:'100% cotton',notes:'Long sleeves. Wide boat neckline and fine vertical ribs. Composition entered by the owner; check the garment label. Aritzia HomeStretch Rib Airwave Longsleeve reference.',productUrl:'https://www.aritzia.com/us/en/product/homestretch%E2%84%A2-rib-airwave-longsleeve/114404.html?color=18891'}),
 ({...item('cream-blouse','Ivory square-neck long-sleeve top','top','ivory','solid','woven','romantic,preppy,classic','work,casual,dinner','light','fitted'),notes:'Long sleeves. Square neckline.'}),
 ({...item('yellow-knit','Lemonade knit crewneck cardigan','top','lemonade yellow','solid','fine knit','classic,Scandinavian minimalism,preppy','work,casual,dinner','medium','fitted waist-length'), price:78.40,material:'60% viscose, 40% polyester',notes: 'Short cap sleeves. Round crew neckline, button-through scalloped front placket and a wide ribbed waist hem. Pale lemonade-yellow fine-knit appearance matched to the supplied photo. Owner-provided sale price: $78.40 USD. Trim: 46% viscose, 30% polyester, 22% nylon, 2% elastane. Care: Hand wash. Imported. Price, composition and care supplied by the owner.'}),
 item('gray-argyle-collared-sweater','Gray collared argyle sweater','top','gray pink','argyle','cashmere knit','preppy,Scandinavian minimalism,classic','casual,work','unknown','fitted'),
 ({...item('pale-pink-cropped-poplin-blouse','Pale pink cropped poplin blouse','top','pale pink blush','solid','poplin','romantic,preppy,classic','casual,work','unknown','fitted cropped'), notes:'Short sleeves. Wrap tie bow at the right waist near the hip.'}),
 item('warm-red-fitted-cardigan','Warm red fitted cardigan','top','warm red','solid','knit','classic,preppy,romantic','work,casual,dinner','medium','fitted'),
 ({...item('white-cropped-teddy-tee','Hip-hugging red cotton tee with teddy bear','top','red','graphic','cotton','casual,minimalist,90s minimalism','casual','light','hip-hugging fitted'), material: '100% cotton', notes: 'Thickish, breathable cotton. Fitted through the hip. Small teddy bear graphic at top middle.'}),
 item('blue-jeans','Medium-blue straight-leg jeans','bottom','blue denim','solid','denim','90s minimalism,classic,casual','casual,dinner','medium','straight'),
 item('black-trousers','Black tailored trousers','bottom','black','solid','tailoring','office siren,minimalist,classic','work,dinner,date-night,evening','medium','straight'),
 item('chocolate-trousers','Chocolate tailored trousers','bottom','chocolate','solid','tailoring','office siren,classic,Scandinavian minimalism','work,dinner,date-night','medium','straight'),
 item('floral-skirt','Black sheer floral midi skirt','bottom','black','floral','sheer pleated woven','romantic,vintage,preppy','casual,dinner,date-night','light','midi pleated'),
 item('houndstooth-skirt','Black and ivory houndstooth skirt','bottom','black ivory','houndstooth','woven','preppy,classic,90s minimalism','work,dinner,date-night','medium','A-line mini'),
 item('medium-denim-a-line-mini-skirt','Medium-wash denim A-line mini skirt','bottom','medium blue','solid','denim','casual,90s minimalism,preppy','casual,dinner','medium','A-line mini'),
 ({...item('taupe-wide-leg-trousers','Taupe wide-leg trousers','bottom','taupe','solid','woven','classic,minimalist,Scandinavian minimalism','work,dinner','medium','wide-leg'), notes: 'Aritzia-style reference. Color and cut are placeholders to confirm.'}),
 item('black-boots','Black knee-high boots','shoes','black','solid','smooth','classic,90s minimalism','work,dinner,date-night,evening','warm','knee-high'),
 item('brown-boots','Brown knee-high boots','shoes','brown','solid','smooth','classic,vintage','work,casual,dinner,date-night','warm','knee-high'),
 item('black-loafers','Black loafers','shoes','black','solid','smooth','preppy,classic,minimalist','work,casual,dinner','medium','flat'),
 item('merlot-shiny-mary-janes','Dark merlot shiny Mary Janes','shoes','dark merlot','solid','shiny','classic,romantic,preppy','work,dinner,date-night,casual','light','Mary Jane tiny heel'),
 ({...item('white-tennis-sneakers','White low-top tennis shoes','shoes','white','solid','smooth','casual,minimalist,Scandinavian minimalism','casual','medium','low-top'), notes: 'All-white Adidas Superstar-style reference. Rounded rubber shell toe, three tonal side panels, white laces, padded collar and a textured white cupsole. Appearance matched to the supplied photo.'}),
 ({...item('heeled-below-knee-boots','Black knee-high boots','shoes','black','solid','smooth','office siren,classic,date-night','work,dinner,date-night,evening','warm','knee-high heeled'),notes:'Heeled. Knee-high shaft.'}),
 ({...item('merlot-knee-high-block-heel-boots','Merlot knee-high boots','shoes','merlot','solid','smooth','classic,office siren,preppy','work,dinner,date-night,evening','warm','knee-high block heel'),notes:'Leather upper. Side zipper. Rounded almond toe. Black block heel.'}),
 ({...item('nine-west-flats','Nine West nude beige ballet flats','shoes','nude beige','solid','smooth','classic,minimalist,romantic,preppy','work,casual,dinner,date-night','light','rounded almond-toe ballet flat'),price:90,notes:'Nine West. Price entered by the owner: $90 USD. Low-cut upper, softly rounded almond toe and a thin tan sole. Material composition not confirmed.'})
];
export function initialProfile(id: Profile['id']): Profile { return {id, wardrobe: id === 'my-profile' ? demoWardrobe() : [], preferences: id === 'my-profile' ? myPreferences() : emptyPreferences(), saved: [], wears: [], feedback: {}, history: [], seedVersion: 19}; }
