import { demoWardrobe, type Garment } from './model';

const samplePhotos = new Map(demoWardrobe().map(item=>[item.id,item.image]));
export function garmentArtwork(item:Garment):string {
 if(!item.sample || samplePhotos.get(item.id)!==item.image) return item.image;
 return `/images/wardrobe/${item.id==='black-knit'?'black-sheer-ruffle-v-neck-blouse':item.id}.svg`;
}
