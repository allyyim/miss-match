import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { renderToStaticMarkup } from 'react-dom/server';
import { demoWardrobe, initialProfile, type Garment } from './model';
import { ProfileService } from './services';
import { OutfitAvatar } from './OutfitAvatar';
import { hasPhotoFit, photoFitArtwork } from './photoFit';
import fits from './photoFits.json';

afterEach(()=>vi.unstubAllGlobals());
const pieces=demoWardrobe();
const first=(category:Garment['category'])=>pieces.find(g=>g.category===category)!;
// Samples still waiting for a fitted layer; they render as uncalibrated photo placements.
const uncalibrated=new Set(['heather-dark-grey-cardigan','light-birch-satin-squareneck-bustier','pink-floral-mesh-puff-sleeve-top','brown-floral-mesh-puff-sleeve-top']);
describe('bundled photographic Studio',()=>{
 it('calibrates every sample to an existing transparent full-canvas PNG',()=>{
  expect(Object.keys(fits)).toHaveLength(48);
  for(const item of pieces){
   expect(hasPhotoFit(item)).toBe(!uncalibrated.has(item.id));
   if(uncalibrated.has(item.id))continue;
   const artwork=photoFitArtwork(item), png=readFileSync(`public${artwork.src}`);
   expect(png.subarray(1,4).toString()).toBe('PNG');
   expect([png.readUInt32BE(16),png.readUInt32BE(20),png[25]]).toEqual([720,1680,6]);
   expect(artwork).toMatchObject({x:0,y:0,width:240,height:560});
  }
 });
 it('renders every sample shoe as a photograph, never an illustration',()=>{
  for(const shoes of pieces.filter(item=>item.category==='shoes')){
   const html=renderToStaticMarkup(<OutfitAvatar photographic top={first('top')} bottom={first('bottom')} shoes={shoes}/>);
   expect(html).toContain(photoFitArtwork(shoes).src);
   expect(html).toContain('avatar-photo-shoes');
   expect(html).not.toContain('/illustrations/');
   expect(html).toContain('cy="531"');
  }
 });
 it('shapes a bust over every top photograph',()=>{
  for(const top of pieces.filter(g=>g.category==='top')){
   const html=renderToStaticMarkup(<OutfitAvatar photographic top={top} bottom={first('bottom')} shoes={first('shoes')}/>);
   expect(html.indexOf('class="avatar-bust"')).toBeGreaterThan(html.indexOf(photoFitArtwork(top).src));
  }
 });
 it('mirrors the two legs and ends them inside photographed boots',()=>{
  const boots=pieces.find(g=>g.id==='brown-boots')!, skirt=pieces.find(g=>g.id==='floral-skirt')!;
  const html=renderToStaticMarkup(<OutfitAvatar photographic top={first('top')} bottom={skirt} shoes={boots}/>);
  expect(html).toContain('101.5 470 L114 470');
  expect(html).toContain('126 470 L138.5 470 C139 462');
 });
 it('occludes all three boot shafts beneath every full-length trouser photograph',()=>{
  const trousers=pieces.filter(g=>g.category==='bottom'&&!/skirt/i.test(g.name));
  for(const bottom of trousers)for(const shoes of pieces.filter(g=>g.category==='shoes'&&/boots/i.test(g.name))){
   const html=renderToStaticMarkup(<OutfitAvatar photographic top={first('top')} bottom={bottom} shoes={shoes}/>);
   expect(html).toContain('<rect x="70" y="508" width="100" height="60"');
   expect(html.indexOf('avatar-photo-shoes')).toBeLessThan(html.indexOf('avatar-photo-bottom'));
   expect(html).not.toContain('Q118 322 120 322');
  }
 });
 it('keeps custom uploads explicit and uncalibrated rather than substituting an SVG',()=>{
  const custom={...first('top'),image:'data:image/png;base64,custom',sample:false};
  expect(hasPhotoFit(custom)).toBe(false);
  expect(photoFitArtwork(custom).src).toBe(custom.image);
 });
 it.each(['my-profile','test-user'] as const)('replaces only the known old boot and houndstooth sources in %s',id=>{
  const data=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>data.set(key,value)});
  const profile={...initialProfile(id),seedVersion:22,wardrobe:demoWardrobe()};
  for(const [itemId,oldStem] of [['brown-boots','brown boots'],['houndstooth-skirt','houndstooth']]){
   const original=profile.wardrobe.find(g=>g.id===itemId)!;
   profile.wardrobe.push({...original,id:`custom-${itemId}`,image:'data:image/my-upload',sample:false});
   original.image=`/images/wardrobe/cutouts/${oldStem}.png`;
  }
  ProfileService.save(profile);
  const migrated=ProfileService.load(id);
  for(const itemId of ['brown-boots','houndstooth-skirt']){
   expect(migrated.wardrobe.find(g=>g.id===itemId)?.image).toBe(pieces.find(g=>g.id===itemId)?.image);
   expect(migrated.wardrobe.find(g=>g.id===`custom-${itemId}`)?.image).toBe('data:image/my-upload');
  }
 });
 it('preloads all calibrated layers for offline use',async()=>{
  let install:((event:{waitUntil:(promise:Promise<unknown>)=>void})=>void)|undefined;
  const addAll=vi.fn(async(_assets:string[])=>{});
  runInNewContext(readFileSync('public/sw.js','utf8'),{URL,Request,Response,self:{addEventListener:(type:string,handler:typeof install)=>{if(type==='install')install=handler;},skipWaiting:async()=>{}},caches:{open:async()=>({put:async()=>{},addAll})},fetch:async()=>new Response('<html></html>')});
  let ready:Promise<unknown>|undefined;
  install!({waitUntil:promise=>{ready=promise;}});await ready;
  const assets=addAll.mock.calls[0][0];
  for(const fit of Object.values(fits))expect(assets).toContain(fit.src);
 });
 it('draws legs and whole boots under a skort',()=>{const all=demoWardrobe(),find=(id:string)=>all.find(g=>g.id===id)!;const html=renderToStaticMarkup(<OutfitAvatar photographic top={find('pink-boatneck')} bottom={find('black-linen-micro-skort')} shoes={find('brown-boots')}/>);expect(html).toContain('class="avatar-legs"');expect(html).not.toContain('avatar-boot-shoes');expect(html).not.toMatch(/clip-path="url\([^)]*boot-hem/);});
 it('steps shoes out under trouser hems only',()=>{const all=demoWardrobe(),find=(id:string)=>all.find(g=>g.id===id)!;const render=(bottom:string)=>renderToStaticMarkup(<OutfitAvatar photographic top={find('pink-boatneck')} bottom={find(bottom)} shoes={find('brown-boots')}/>);expect(render('black-trousers')).toContain('transform="translate(-5 0)"');expect(render('black-trousers')).toContain('transform="translate(5 0)"');expect(render('black-linen-micro-skort')).not.toContain('avatar-stance');});
});
