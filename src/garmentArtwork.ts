import { demoWardrobe, type Garment } from './model';

const samplePhotos = new Map(demoWardrobe().map(item=>[item.id,item.image]));
export function garmentArtwork(item:Garment):string {
 if(item.id==='medium-denim-a-line-mini-skirt' || !item.sample || samplePhotos.get(item.id)!==item.image) return item.image;
 const name=item.id==='black-knit'?'black-sheer-ruffle-v-neck-blouse':item.id==='ivory-shirt'?'magnolia-poplin-shirt':item.id==='white-cropped-teddy-tee'?'hip-hugging-red-teddy-tee':item.id;
  return `/images/wardrobe/${name}.svg`;
}
