import { demoWardrobe, type Garment } from './model';

const samples = new Map(demoWardrobe().map(item=>[item.id,item]));
export function garmentArtwork(item:Garment):string {
 if(!item.sample || samples.get(item.id)?.image!==item.image) return item.image;
 const name=item.id==='black-knit'?'black-sheer-ruffle-v-neck-blouse':item.id==='ivory-shirt'?'magnolia-poplin-shirt':item.id==='white-cropped-teddy-tee'?'hip-hugging-red-teddy-tee':item.id;
  return `/images/wardrobe/${name}.svg`;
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
  if(item.id==='blush-blouse')return {src,x:52,y:123,width:136,height:147.2};
  if(item.id==='brown-boatneck')return {src,x:52,y:118,width:136,height:145.6};
  if(item.id==='pale-pink-cropped-poplin-blouse')return {src,x:52,y:120,width:136,height:130};
  if(item.id==='white-cropped-teddy-tee')return {src,x:52,y:122,width:136,height:151.2};
  if(['chocolate-knit','cream-blouse','gray-argyle-collared-sweater','warm-red-fitted-cardigan'].includes(item.id))return {src,x:52,y:116,width:136,height:148.4};
  return {src,x:52,y:120,width:136,height:140};
 }
 if(item.id==='medium-denim-a-line-mini-skirt')return {src,x:65,y:224,width:110,height:101};
 if(item.id==='taupe-wide-leg-trousers')return {src,x:60,y:215,width:120,height:304};
 if(['black-loafers','nine-west-flats','white-tennis-sneakers'].includes(item.id))return {src,x:84,y:491,width:72,height:42};
}
