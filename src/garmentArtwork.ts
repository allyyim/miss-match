import { demoWardrobe, type Garment } from './model';

const samples = new Map(demoWardrobe().map(item=>[item.id,item]));
export function garmentArtwork(item:Garment):string {
 if(!item.sample || samples.get(item.id)?.image!==item.image) return item.image;
 const name=item.id==='poolside-cardigan'?'poolside cardigan':item.id==='navy-tank-cardigan'?'navy tank cardigan':item.id==='black-knit'?'black-sheer-ruffle-v-neck-blouse':item.id==='ivory-shirt'?'magnolia-poplin-shirt':item.id==='white-cropped-teddy-tee'?'hip-hugging-red-teddy-tee':item.id;
  return `/images/wardrobe/illustrations/${name}.svg`;
}

export interface AvatarArtwork {
 src:string; x:number; y:number; width:number; height:number;
}
export function avatarArtwork(item:Garment):AvatarArtwork|undefined {
 const sample=samples.get(item.id);
 const visualFields=['category','name','image','color','pattern','texture','silhouette','sleeveLength','neckline','notes'] as const;
 if(!item.sample || !sample || visualFields.some(field=>item[field]!==sample[field]))return;
 const src=garmentArtwork(item);
 if(item.category==='top'){
  if(item.id==='poolside-cardigan')return {src,x:52,y:120,width:136,height:128.8};
  if(item.id==='blush-blouse')return {src,x:52,y:123,width:136,height:147.2};
  if(item.id==='brown-boatneck')return {src,x:52,y:118,width:136,height:145.6};
  if(item.id==='pale-pink-cropped-poplin-blouse')return {src,x:52,y:120,width:136,height:130};
  if(item.id==='white-cropped-teddy-tee')return {src,x:52,y:122,width:136,height:151.2};
  if(['chocolate-knit','cream-blouse','gray-argyle-collared-sweater','warm-red-fitted-cardigan'].includes(item.id))return {src,x:52,y:116,width:136,height:148.4};
  return {src,x:52,y:120,width:136,height:140};
 }
 if(item.id==='medium-denim-a-line-mini-skirt')return {src,x:65,y:224,width:110,height:101};
 if(item.id==='taupe-wide-leg-trousers')return {src,x:60,y:215,width:120,height:304};
 if(item.id==='black-trousers')return {src,x:60,y:229,width:120,height:288};
 if(item.id==='floral-skirt')return {src,x:50,y:224,width:140,height:188};
 if(item.id==='heather-grey-pleated-micro-skirt')return {src,x:64,y:219,width:112,height:102};
 if(['black-boots','brown-boots','merlot-knee-high-block-heel-boots'].includes(item.id))return {src,x:76,y:369,width:88,height:165};
 if(['black-loafers','nine-west-flats','white-tennis-sneakers'].includes(item.id))return {src,x:84,y:491,width:72,height:42};
}

export function avatarCuff(item:Garment,artwork:AvatarArtwork) {
 const cuffs:Record<string,[number,number,number,number,number]>={
  'brown-boatneck':[23,231,49,236,280], 'cream-blouse':[20,226,44,233,280],
  'gray-argyle-collared-sweater':[20,226,44,232,280], 'chocolate-knit':[20,222,44,230,280],
  'warm-red-fitted-cardigan':[20,226,44,232,280], 'ivory-shirt':[20,246,46,252,280],
  'poolside-cardigan':[33,263,59,264,280], 'blush-blouse':[6,242,29,253,320],
  'black-knit':[12,238,35,246,280]
 };
 const source=cuffs[item.id];
 if(!source)return;
 const [ox,oy,ix,iy,height]=source;
 const outerX=artwork.x+ox*artwork.width/240,innerX=artwork.x+ix*artwork.width/240;
 const outerY=artwork.y+oy*artwork.height/height,innerY=artwork.y+iy*artwork.height/height;
 const x=(outerX+innerX)/2,y=(outerY+innerY)/2;
 const rotation=(Math.atan2(innerY-outerY,innerX-outerX)-Math.atan2(6,13))*180/Math.PI;
 return {outerX,outerY,innerX,innerY,x,y,rotation,transform:`translate(${x-66.5} ${y-241}) rotate(${rotation} 66.5 241)`};
}
