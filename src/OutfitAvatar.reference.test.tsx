import {describe, expect, it} from 'vitest';
import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {OutfitAvatar} from './OutfitAvatar';
import {avatarArtwork, garmentArtwork} from './garmentArtwork';
import {demoWardrobe, type Garment} from './model';

const wardrobe=demoWardrobe();
const find=(id:string)=>wardrobe.find(g=>g.id===id)!;
const render=(top=find('yellow-knit'),bottom=find('blue-jeans'),shoes=find('black-loafers'))=>renderToStaticMarkup(<OutfitAvatar top={top} bottom={bottom} shoes={shoes}/>);

describe('shared Wardrobe and doll reference artwork',()=>{
 it.each(wardrobe.filter(g=>g.category==='top'))('uses the original detailed SVG for $name',top=>{
  const html=render(top),artwork=avatarArtwork(top)!;
  expect(artwork.src).toBe(garmentArtwork(top));
  expect(html).toContain(`href="${garmentArtwork(top)}"`);
  expect(html).toContain('class="avatar-reference-top"');
  expect(html).not.toContain('class="avatar-top"');
  expect(html).not.toContain('class="avatar-ribbed-texture"');
  expect(html).not.toContain('class="avatar-button-front"');
  expect(artwork.x+artwork.width/2).toBe(120);
  expect(artwork.y).toBeGreaterThan(115);
  expect(artwork.y+artwork.height).toBeLessThan(275);
  const source=readFileSync(`public${artwork.src}`,'utf8');
  expect(source).toContain('<svg');
 });

 it.each(['medium-denim-a-line-mini-skirt','taupe-wide-leg-trousers'])('retains the original surface detail and layering for %s',id=>{
  const html=render(find('blush-blouse'),find(id));
  expect(html).toContain(`href="${garmentArtwork(find(id))}"`);
  expect(html).not.toContain('class="avatar-trouser-details"');
  expect(html).not.toContain('class="avatar-denim-texture"');
  expect(html.indexOf('class="avatar-reference-top"')).toBeLessThan(html.indexOf(`href="${garmentArtwork(find(id))}"`));
  expect(html.indexOf('class="avatar-reference-shoes"')).toBeLessThan(html.indexOf(`href="${garmentArtwork(find(id))}"`));
  expect(html.indexOf('class="avatar-hands"')).toBeGreaterThan(html.indexOf(`href="${garmentArtwork(find(id))}"`));
 });

 it.each(['black-loafers','nine-west-flats','white-tennis-sneakers'])('uses detailed reference footwear without duplicate generic feet: %s',id=>{
  const html=render(find('yellow-knit'),find('medium-denim-a-line-mini-skirt'),find(id));
  expect(html).toContain(`href="${garmentArtwork(find(id))}"`);
  expect(html).toContain('class="avatar-reference-shoes"');
  expect(html).not.toContain('class="avatar-shoes"');
  expect(html).not.toContain('class="avatar-loafer-details"');
  expect(html).not.toContain('class="avatar-sneaker-details"');
  expect(html).not.toContain('Q84 521 90 529');
  if(id==='white-tennis-sneakers'){
   expect(html).toContain('viewBox="20 145 280 130"');
   expect(html).toContain('viewBox="20 30 280 125"');
   expect(html.match(/href="\/images\/wardrobe\/white-tennis-sneakers.svg"/g)).toHaveLength(2);
  }
 });

 it('keeps underlying skin and camisole coverage beneath sheer reference fabric',()=>{
  for(const id of ['blush-blouse','black-knit']){
   const html=render(find(id));
   expect(html).toContain('class="avatar-reference-torso"');
   expect(html).toContain('class="avatar-reference-camisole"');
   expect(html).toContain('class="avatar-exposed-arms"');
   expect(html.match(/M91 142 Q83 145 79 158 L60 239 L73 245 L95 174Z/g)).toHaveLength(2);
   expect(html).not.toContain('class="avatar-ruffle-front"');
  }
 });

 it('uses the metadata renderer for personal visual edits instead of incorrect reference artwork',()=>{
  const top=find('yellow-knit');
  const changes:Partial<Garment>[]=[{color:'black'},{silhouette:'cropped'},{sleeveLength:'long'},{neckline:'square'},{pattern:'argyle'},{texture:'sheer'},{notes:'Long sleeves.'},{image:'data:image/my-cardigan'},{name:'My sleeveless top'},{sample:false}];
  for(const edit of changes){
   const personal={...top,...edit};
   expect(avatarArtwork(personal)).toBeUndefined();
   expect(render(personal)).toContain('class="avatar-top"');
  }
  for(const id of ['medium-denim-a-line-mini-skirt','taupe-wide-leg-trousers','black-loafers','nine-west-flats','white-tennis-sneakers']){
   expect(avatarArtwork({...find(id),color:'lilac'})).toBeUndefined();
   expect(avatarArtwork({...find(id),image:'data:image/custom'})).toBeUndefined();
  }
  expect(avatarArtwork({...top,id:'my-new-top'})).toBeUndefined();
  expect(avatarArtwork({...top,price:25,wears:7,favorite:true,material:'Cotton',currency:'CAD'})).toEqual(avatarArtwork(top));
 });

 it('makes the cardigan exactly 10% wider about its center while preserving its length and button count',()=>{
  const svg=readFileSync('public/images/wardrobe/yellow-knit.svg','utf8');
  expect(svg).toContain('viewBox="0 0 240 280"');
  expect(svg).toContain('transform="translate(-12 0) scale(1.1 1)"');
  expect(-12+120*1.1).toBe(120);
  expect(svg.match(/<circle cx="120"/g)).toHaveLength(13);
  expect(svg).toContain('fill="url(#fine-knit)"');
  expect(svg).toContain('fill="url(#hem-rib)"');
  expect(render()).toContain(`href="${garmentArtwork(find('yellow-knit'))}"`);
 });
});
