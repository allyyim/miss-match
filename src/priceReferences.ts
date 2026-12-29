import type { Garment } from './model';

export interface PriceReference {
 price: number;
 currency: 'USD';
 product: string;
 url: string;
 checked: string;
 retailer: 'Aritzia' | 'Steve Madden' | 'DSW' | "Levi's" | 'Franco Sarto' | 'Adidas';
}
const checked = '2026-12-29';
const shirt: PriceReference = {price:98, currency:'USD', product:'Archive Poplin Shirt', url:'https://www.aritzia.com/us/en/product/archive-poplin-shirt/131200.html', checked, retailer:'Aritzia'};
const trousers: PriceReference = {price:148, currency:'USD', product:'The Effortless Pant', url:'https://www.aritzia.com/us/en/product/the-effortless-pant%E2%84%A2/127522.html', checked, retailer:'Aritzia'};
const jeans: PriceReference = {price:110, currency:'USD', product:'004 Hi-Rise Straight Jean', url:'https://www.aritzia.com/us/en/product/004-hi-rise-straight-jean/135175.html', checked, retailer:'Aritzia'};
const cardigan: PriceReference = {price:78, currency:'USD', product:'Joyride Cardigan', url:'https://www.aritzia.com/us/en/product/joyride-cardigan/134123.html', checked, retailer:'Aritzia'};
const skirt: PriceReference = {price:88, currency:'USD', product:'The Gisele Micro Denim Skirt', url:'https://www.aritzia.com/us/en/product/microjupe-gisele-en-denim/127935.html', checked, retailer:'Aritzia'};
const blouse: PriceReference = {price:98, currency:'USD', product:'Josephine Blouse', url:'https://www.aritzia.com/us/en/product/josephine-blouse/101653.html', checked, retailer:'Aritzia'};
const frenchy: PriceReference = {price:98,currency:'USD',product:'Wilfred Frenchy Blouse (regular price)',url:'https://www.aritzia.com/us/en/product/frenchy-blouse/111838.html',checked,retailer:'Aritzia'};
const croppedBlouse: PriceReference = {price:98, currency:'USD', product:'Wordsworth Poplin Blouse', url:'https://www.aritzia.com/us/en/product/wordsworth-poplin-blouse/125113.html', checked, retailer:'Aritzia'};
const sweater: PriceReference = {price:98, currency:'USD', product:'Fine Merino Wool Boatneck Sweater', url:'https://www.aritzia.com/us/en/product/fine-merino-wool-boatneck-sweater/129422.html', checked, retailer:'Aritzia'};
const argyle: PriceReference = {price:128, currency:'USD', product:'Peggy Sweater', url:'https://www.aritzia.com/us/en/product/peggy-sweater/112684.html', checked, retailer:'Aritzia'};
const floralSkirt: PriceReference = {price:160, currency:'USD', product:'Twirl Pleated Skirt', url:'https://www.aritzia.com/us/en/product/twirl-pleated-skirt/119054.html', checked, retailer:'Aritzia'};
const blackBoots: PriceReference = {price:139.95, currency:'USD', product:'Aria Black Knee-High Boot', url:'https://www.stevemadden.com/collections/classic-black/products/aria-black', checked, retailer:'Steve Madden'};
const brownBoots: PriceReference = {price:229.95, currency:'USD', product:'Joette Brown Suede Knee-High Boot', url:'https://www.stevemadden.com/products/joette-brown-suede', checked, retailer:'Steve Madden'};
const maryJanes: PriceReference = {price:99.95, currency:'USD', product:'Lolli Burgundy Patent Mary Jane', url:'https://www.stevemadden.com/products/lolli-burgundy-patent', checked, retailer:'Steve Madden'};
const loafers: PriceReference = {price:129.95, currency:'USD', product:'Altman Black Leather Loafer', url:'https://www.stevemadden.com/products/altman-black-leather', checked, retailer:'Steve Madden'};
const whiteSneakers: PriceReference = {price:69.99, currency:'USD', product:'adidas Grand Court 3.0 Sneaker, White', url:'https://www.dsw.com/product/adidas-grand-court-3.0-sneaker---womens/607431', checked:'2026-12-28', retailer:'DSW'};
const flatLoafers: PriceReference = {price:59.99, currency:'USD', product:'Easy Street Genesis Loafer, Black', url:'https://www.dsw.com/product/easy-street-genesis-flat/340881', checked:'2026-12-16', retailer:'DSW'};
const merlotBoots: PriceReference = {price:179.99, currency:'USD', product:'ALDO Elyne Boot, Burgundy', url:'https://www.dsw.com/product/aldo-elyne-boot/611698', checked:'2026-12-28', retailer:'DSW'};
const references: Record<string, PriceReference> = {
 'ivory-shirt':shirt, 'blue-jeans':jeans, 'black-trousers':trousers, 'chocolate-trousers':trousers,
 'taupe-wide-leg-trousers':trousers, 'warm-red-fitted-cardigan':cardigan, 'medium-denim-a-line-mini-skirt':skirt,
 'black-knit':frenchy, 'blush-blouse':blouse, 'cream-blouse':blouse, 'pale-pink-cropped-poplin-blouse':croppedBlouse,
 'yellow-knit':sweater, 'gray-argyle-collared-sweater':argyle, 'floral-skirt':floralSkirt,
 'black-boots':blackBoots, 'heeled-below-knee-boots':blackBoots, 'brown-boots':brownBoots,
 'merlot-shiny-mary-janes':maryJanes, 'black-chunky-block-heel-loafers':loafers,
 'white-sneakers':whiteSneakers, 'white-tennis-sneakers':whiteSneakers, 'black-loafers':flatLoafers,
 'merlot-knee-high-block-heel-boots':merlotBoots
};
export function priceReference(garment: Garment): PriceReference | undefined {
 return garment.priceSource ?? (garment.sample ? references[garment.id] : undefined);
}

const testJeans:PriceReference={price:98,currency:'USD',product:"501 Original Fit Women's Jeans",retailer:"Levi's",url:'https://www.levi.com/US/en_US/clothing/women/jeans/straight/501-original-fit-womens-jeans/p/125010382',checked};
const testBoots:PriceReference={price:200,currency:'USD',product:'Franco Flexa Blix Knee High Boot',retailer:'Franco Sarto',url:'https://www.francosarto.com/browse/shoes/womens/boots/knee-high-boots',checked};
const testAnkleBoots:PriceReference={price:175,currency:'USD',product:'Franco Gracely Ankle Boot',retailer:'Franco Sarto',url:'https://www.francosarto.com/product/womens-franco-gracely-ankle-boot-5281783',checked};
const testLoafers:PriceReference={price:120,currency:'USD',product:'Franco Carolynn Tassel Loafer',retailer:'Franco Sarto',url:'https://www.francosarto.com/product/womens-franco-carolynn-tassel-loafer-5252189',checked};
const testFlats:PriceReference={price:99.95,currency:'USD',product:'Lolli Black Patent Mary Jane Ballet Flat',retailer:'Steve Madden',url:'https://www.stevemadden.com/products/lolli-black-patent',checked};
const testEspadrilles:PriceReference={price:109.95,currency:'USD',product:'Devin Bronze Raffia Espadrille',retailer:'Steve Madden',url:'https://www.stevemadden.com/collections/espadrilles/color_natural-raffia',checked};
const testSneakers:PriceReference={price:70,currency:'USD',product:'Grand Court 2.0 Sneakers',retailer:'Adidas',url:'https://www.adidas.com/us/grand-court-2.0-shoes/ID2994.html',checked};

export function testUserPriceReference(garment:Garment):PriceReference|undefined {
 const details=`${garment.name} ${garment.silhouette}`.toLowerCase();
 if(garment.category==='bottom' && /\bjeans?\b/.test(details)) return testJeans;
 if(garment.category!=='shoes') return undefined;
 if(/\bsneakers?\b|\btrainers?\b|\btennis shoes?\b/.test(details)) return testSneakers;
 if(/\bboots?\b|\bbooties?\b/.test(details)) return /\bankle\b|\bbooties?\b/.test(details)?testAnkleBoots:testBoots;
 if(/\bloafers?\b/.test(details)) return testLoafers;
 if(/\besp(?:a|e)drilles?\b/.test(details)) return testEspadrilles;
 if(/\bmary[\s-]*janes?\b/.test(details)) return /merlot|burgundy/.test(garment.color.toLowerCase())?maryJanes:testFlats;
 if(/\bballet\b|\bballerinas?\b/.test(details)) return testFlats;
 return undefined;
}
