import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { wardrobeAssetPath, wardrobeCutoutPath } from './wardrobeAssets';
import { initialProfile, sourcePhotoPath } from './model';
import { ProfileService } from './services';

afterEach(()=>vi.unstubAllGlobals());
describe('organized wardrobe assets',()=>{
 it.each([
  ['/images/wardrobe/black-boots.svg','/images/wardrobe/shoes/black-knee-boots/illustration.svg'],
  ['/images/wardrobe/white sneakers.webp?v=2#piece','/images/wardrobe/shoes/white-sneakers/photo.webp?v=2#piece'],
  ['/images/wardrobe/poolside%20cardigan.avif','/images/wardrobe/tops/poolside-cardigan/original.avif'],
  ['/images/wardrobe/bottoms/floral-midi-skirt/cutout.png','/images/wardrobe/bottoms/floral-midi-skirt/cutout.png'],
  ['data:image/jpeg;base64,custom','data:image/jpeg;base64,custom'],
  ['https://example.com/black-boots.svg','https://example.com/black-boots.svg']
 ])('normalizes %s without changing custom or canonical URLs',(before,after)=>expect(wardrobeAssetPath(before)).toBe(after));
 it('derives cutouts without changing source SVGs or remote images',()=>{
  expect(wardrobeCutoutPath('/images/wardrobe/white sneakers.webp')).toBe('/images/wardrobe/shoes/white-sneakers/cutout.png');
  expect(wardrobeCutoutPath('/images/wardrobe/tops/blush-bodysuit/photo.jpg?v=2')).toBe('/images/wardrobe/tops/blush-bodysuit/cutout.png?v=2');
  expect(wardrobeCutoutPath('/images/wardrobe/yellow-knit.svg')).toBe('/images/wardrobe/tops/yellow-cashmere-tee/illustration.svg');
  expect(wardrobeCutoutPath('https://example.com/photo.jpg')).toBe('https://example.com/photo.jpg');
 });
 it('migrates only known sample sources to cutouts, preserving user images',()=>{
  const values=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>values.set(key,value)});
  const profile={...initialProfile('my-profile'),seedVersion:20};
  const source=sourcePhotoPath('cream-blouse')!,top=profile.wardrobe.find(item=>item.id==='cream-blouse')!;
  top.image=source.replace('/photos/','/');
  const own=profile.wardrobe.find(item=>item.id==='brown-boatneck')!;own.image='data:image/my-upload';
  const custom={...top,id:'custom',sample:false,image:'/images/wardrobe/tops/cacao-square-neck-bodysuit/photo.jpg'};profile.wardrobe.push(custom);
  ProfileService.save(profile);
  const updated=ProfileService.load('my-profile');
  expect(updated.wardrobe.find(item=>item.id===top.id)?.image).toBe(wardrobeCutoutPath(source));
  expect(updated.wardrobe.find(item=>item.id===own.id)?.image).toBe(own.image);
  expect(updated.wardrobe.find(item=>item.id===custom.id)?.image).toBe(custom.image);
 });
 it('serves old flat artwork URLs from canonical cache entries offline',async()=>{
  type Event={request:Request;respondWith:(response:Promise<Response>)=>void;waitUntil:(promise:Promise<unknown>)=>void};
  const handlers:Record<string,(event:Event)=>void>={},cached=new Response('<svg/>');
  const match=vi.fn(async(key:Request|string)=>typeof key==='string'&&key==='https://wardrobe.test/images/wardrobe/shoes/black-knee-boots/illustration.svg'?cached:undefined);
  runInNewContext(readFileSync('public/sw.js','utf8'),{URL,Request,Response,self:{location:{origin:'https://wardrobe.test'},addEventListener:(type:string,handler:typeof handlers[string])=>{handlers[type]=handler;}},caches:{match},fetch:vi.fn().mockRejectedValue(new Error('Offline'))});
  let response:Promise<Response>|undefined;
  handlers.fetch({request:new Request('https://wardrobe.test/images/wardrobe/black-boots.svg'),respondWith:value=>{response=value;},waitUntil:()=>{}});
  expect(await response).toBe(cached);
 });
});
