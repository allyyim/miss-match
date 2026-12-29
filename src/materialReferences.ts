import type { Garment } from './model';

export interface MaterialReference {
 retailer:'Aritzia'|"Levi's";
 product:string;
 url:string;
 composition:string;
 checked:string;
}
const checked='2026-12-29';
const cotton:MaterialReference={retailer:'Aritzia',product:'Archive Poplin Shirt',url:'https://www.aritzia.com/en/product/archive-poplin-shirt/110651.html',composition:'100% cotton',checked};
const wool:MaterialReference={retailer:'Aritzia',product:'Fine Merino Wool Boatneck Sweater',url:'https://www.aritzia.com/en/product/fine-merino-wool-boatneck-sweater/129422.html',composition:'100% wool',checked};
const cashmere:MaterialReference={retailer:'Aritzia',product:'Essential Cashmere Relic Sweater (category reference)',url:'https://www.aritzia.com/us/en/product/essential-cashmere-relaxed-crew-sweater/121652.html',composition:'100% cashmere',checked};
const chiffon:MaterialReference={retailer:'Aritzia',product:'Frenchy Blouse',url:'https://www.aritzia.com/us/en/product/frenchy-blouse/111838.html',composition:'100% recycled polyester',checked};
const denimSkirt:MaterialReference={retailer:'Aritzia',product:'The Gisele Micro Denim Skirt',url:'https://www.aritzia.com/en/product/the-gisele-micro-denim-skirt/127935.html',composition:'100% cotton',checked};
const pleated:MaterialReference={retailer:'Aritzia',product:'Twirl Pleated Skirt',url:'https://www.aritzia.com/us/en/product/twirl-pleated-skirt/120828005.html',composition:'100% recycled polyester',checked};
const skirt:MaterialReference={retailer:'Aritzia',product:'Olive Micro Pleated Skirt (shell)',url:'https://www.aritzia.com/us/en/product/olive-micro-pleated-skirt/97885089.html',composition:'63% recycled polyester, 33% rayon, 4% elastane',checked};
const trousers:MaterialReference={retailer:'Aritzia',product:'The Effortless Pant, (Re)ssential Light',url:'https://www.aritzia.com/us/en/product/the-effortless-pant%E2%84%A2/124131.html?dwvar_124131_color=34425',composition:'67% polyester, 29% viscose, 4% elastane',checked};
const jeans:MaterialReference={retailer:"Levi's",product:'501 Original Fit, Salsa Stonewash',url:'https://www.levi.com/US/en_US/clothing/women/jeans/straight/501-original-fit-womens-jeans/p/125010382',composition:'99% cotton, 1% elastane',checked};

export function testUserMaterialReference(item:Garment):MaterialReference|undefined {
 const details=`${item.name} ${item.silhouette} ${item.texture} ${item.pattern}`.toLowerCase();
 if(item.category==='top') return /cashmere/.test(details) || (item.sample && ['gray-argyle-collared-sweater','chocolate-knit'].includes(item.id)) ? cashmere : /sheer|chiffon/.test(details)?chiffon:/knit|sweater|cardigan|wool/.test(details)?wool:cotton;
 if(item.category!=='bottom') return undefined;
 if(/skirt/.test(details)) return /denim/.test(details)?denimSkirt:/floral|midi|pleated/.test(details)?pleated:skirt;
 return /\bjeans?\b/.test(details)?jeans:trousers;
}

export function referenceMaterials(items:Garment[],includeCustom=false):Garment[] {
 return items.map(item=>{
  if(!item.sample && !includeCustom) return item;
  const source=testUserMaterialReference(item);
  const outdatedCashmere=source===cashmere && item.materialSource?.url===wool.url && item.material===wool.composition;
  return source && (!item.material.trim() || outdatedCashmere) ? {...item,material:source.composition,materialSource:source} : item;
 });
}
