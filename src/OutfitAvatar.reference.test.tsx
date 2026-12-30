import {describe, expect, it} from 'vitest';
import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {OutfitAvatar} from './OutfitAvatar';
import {avatarArtwork, avatarCuff, garmentArtwork} from './garmentArtwork';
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

 it.each(['medium-denim-a-line-mini-skirt','heather-grey-pleated-micro-skirt','floral-skirt','taupe-wide-leg-trousers','black-trousers'])('retains the original surface detail and layering for %s',id=>{
  const html=render(find('blush-blouse'),find(id));
  expect(html).toContain(`href="${garmentArtwork(find(id))}"`);
  expect(html).not.toContain('class="avatar-trouser-details"');
  expect(html).not.toContain('class="avatar-denim-texture"');
  expect(html.indexOf('class="avatar-reference-top"')).toBeLessThan(html.indexOf(`href="${garmentArtwork(find(id))}"`));
  expect(html.indexOf('class="avatar-reference-shoes"')).toBeLessThan(html.indexOf(`href="${garmentArtwork(find(id))}"`));
  expect(html.indexOf('class="avatar-hands"')).toBeGreaterThan(html.indexOf(`href="${garmentArtwork(find(id))}"`));
 });

 it.each(['black-loafers','nine-west-flats','white-tennis-sneakers','black-boots','brown-boots','merlot-knee-high-block-heel-boots'])('uses detailed reference footwear without duplicate generic feet: %s',id=>{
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
   expect(html.match(/href="\/images\/wardrobe\/shoes\/white-sneakers\/illustration.svg"/g)).toHaveLength(2);
  }
 });

 it('keeps underlying skin and camisole coverage beneath sheer reference fabric',()=>{
  for(const id of ['blush-blouse','black-knit']){
   const html=render(find(id));
   expect(html).toContain('class="avatar-reference-torso"');
   expect(html).toContain('class="avatar-reference-camisole"');
   expect(html).toContain('class="avatar-exposed-arms"');
   expect(html.match(/class="avatar-arm-contour"/g)).toHaveLength(2);
   expect(html.indexOf('M88 60 Q84 98 85 143')).toBeLessThan(html.indexOf('class="avatar-reference-torso"'));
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

 it.each(wardrobe.filter(item=>item.category==='top'&&item.sleeveLength==='long'))('attaches both hands to the actual cuffs of $name',top=>{
  const artwork=avatarArtwork(top)!,cuff=avatarCuff(top,artwork)!;
  expect(cuff).toBeDefined();
  const html=render(top);
  expect(html.match(new RegExp(`transform="${cuff.transform.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}"`,'g'))).toHaveLength(2);
  const radians=cuff.rotation*Math.PI/180;
  const startX=cuff.x-6.5*Math.cos(radians)+3*Math.sin(radians),startY=cuff.y-6.5*Math.sin(radians)-3*Math.cos(radians);
  expect(Math.hypot(startX-cuff.outerX,startY-cuff.outerY)).toBeLessThan(1.5);
  expect(html).not.toContain('class="avatar-hand-outline" d="M60 238 L73 244');
 });

 it.each(['black-loafers','nine-west-flats'])('fits feet inside %s with both skirts and full trousers',id=>{
  for(const bottom of ['blue-jeans','taupe-wide-leg-trousers','medium-denim-a-line-mini-skirt']){
   const html=render(find('yellow-knit'),find(bottom),find(id));
   const back=html.indexOf('class="avatar-footwear-back"'),skin=html.indexOf(bottom.includes('skirt')?'class="avatar-legs"':'class="avatar-foot-connection"'),front=html.indexOf('class="avatar-footwear-front"');
   expect(back).toBeGreaterThan(0);expect(skin).toBeGreaterThan(back);expect(front).toBeGreaterThan(skin);
   expect(html).toContain(id==='nine-west-flats'?'Q104 521 115 516':'Q106 514 115 509');
   expect(html).toContain(`y="${id==='nine-west-flats'?515:506}" width="80"`);
  }
 });

 it('keeps thigh separation lower and hips softly curved without skin under full-length trouser inseams',()=>{
  const legs=render(find('yellow-knit'),find('heather-grey-pleated-micro-skirt'));
  expect(legs).toContain('Q83 284 93 340 C94 372 101 386 101 405 C101 418 97 421 97.5 436');
     expect(legs).toContain('118 340 L118 255Z M122 255 L122 340');
  expect(legs).toContain('class="avatar-modesty-shorts"');
  expect(legs).not.toContain('Q118 322 120 322');
  expect(legs).not.toContain('L120 276');
  for(const id of ['blue-jeans','black-trousers','taupe-wide-leg-trousers','chocolate-trousers']){
   const html=render(find('yellow-knit'),find(id));
   expect(html).not.toContain('class="avatar-legs"');
   expect(html).not.toContain('class="avatar-skirt-lining"');
  }
 });

 it('makes the cardigan exactly 10% wider about its center while preserving its length and button count',()=>{
  const svg=readFileSync('public/images/wardrobe/tops/lemonade-cardigan/illustration.svg','utf8');
  expect(svg).toContain('viewBox="0 0 240 280"');
  expect(svg).toContain('transform="translate(-12 0) scale(1.1 1)"');
  expect(-12+120*1.1).toBe(120);
  expect(svg.match(/<circle cx="120"/g)).toHaveLength(13);
  expect(svg).toContain('fill="url(#fine-knit)"');
  expect(svg).toContain('fill="url(#hem-rib)"');
  expect(render()).toContain(`href="${garmentArtwork(find('yellow-knit'))}"`);
 });
});
