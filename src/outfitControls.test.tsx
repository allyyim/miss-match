import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { demoWardrobe, initialProfile } from './model';
import { garmentArtwork } from './garmentArtwork';
import { OutfitRecommendationService } from './services';
import { Notification } from './Notification';
import { PieceSwitcher } from './PieceSwitcher';
import { DollControls } from './DollControls';
import { SavedLooks } from './SavedLooks';
import { GarmentPreviewFields } from './GarmentPreviewFields';

describe('outfit controls', () => {
 it('labels both piece navigation directions and disables unavailable options', () => {
  const item = initialProfile('my-profile').wardrobe[0];
  const html = renderToStaticMarkup(<PieceSwitcher item={item} index={1} count={3} onChange={()=>{}}/>);
  expect(html).toContain('aria-label="Previous top"');
  expect(html).toContain('aria-label="Next top"');
  expect(html).toContain('2 of 3');
  expect(html).toContain('Swipe the image');
  const only = renderToStaticMarkup(<PieceSwitcher item={item} index={0} count={1} onChange={()=>{}}/>);
  expect(only.match(/disabled=""/g)).toHaveLength(2);
 });
 it('uses actual garment references for each Studio category and preserves custom uploads',()=>{
  const profile=initialProfile('my-profile');
  for(const id of ['pale-pink-cropped-poplin-blouse','blue-jeans']){
   const item=profile.wardrobe.find(g=>g.id===id)!;
   expect(renderToStaticMarkup(<PieceSwitcher item={item} index={0} count={2} onChange={()=>{}}/>)).toContain(`src="${item.image}"`);
   expect(renderToStaticMarkup(<PieceSwitcher item={{...item,image:'data:image/custom'}} index={0} count={2} onChange={()=>{}}/>)).toContain('src="data:image/custom"');
  }
  for(const id of ['black-boots','brown-boots','merlot-knee-high-block-heel-boots']){
   const item=profile.wardrobe.find(g=>g.id===id)!;
   expect(renderToStaticMarkup(<PieceSwitcher item={item} index={0} count={2} onChange={()=>{}}/>)).toContain(`src="${garmentArtwork(item)}"`);
   expect(renderToStaticMarkup(<PieceSwitcher item={{...item,image:'data:image/custom'}} index={0} count={2} onChange={()=>{}}/>)).toContain('src="data:image/custom"');
  }
  const html=renderToStaticMarkup(<GarmentPreviewFields item={profile.wardrobe.find(g=>g.id==='pale-pink-cropped-poplin-blouse')!} onChange={()=>{}}/>);
  expect(html).toContain('Preview sleeves');expect(html).toContain('value="short" selected=""');expect(html).toContain('Preview neckline');
 });
 it.each(['my-profile','test-user'] as const)('uses the denim SVG in Wardrobe and real photo in Studio and Saved for %s',id=>{
  const profile={...initialProfile(id),wardrobe:demoWardrobe()},item=profile.wardrobe.find(g=>g.id==='medium-denim-a-line-mini-skirt')!;
  expect(item.image).toBe('/images/wardrobe/cutouts/medium-denim-a-line-mini-skirt.png');expect(garmentArtwork(item)).toBe('/images/wardrobe/illustrations/medium-denim-a-line-mini-skirt.svg');
  for(const active of [true,false])expect(renderToStaticMarkup(<PieceSwitcher item={item} active={active} index={0} count={2} onChange={()=>{}}/>)).toContain(`src="${item.image}"`);
  profile.saved=[{id:'denim-look',items:['ivory-shirt',item.id,'brown-boots'],prompt:'Denim skirt',explanation:'Saved',created:1,favorite:false}];
  const html=renderToStaticMarkup(<SavedLooks profile={profile} onOpen={()=>{}} onFavorite={()=>{}} onRemove={()=>{}}/>);expect(html).toContain(`src="${item.image}"`);expect(html).not.toContain('medium-denim-a-line-mini-skirt.svg');
 });
 it.each(['my-profile','test-user'] as const)('keeps Magnolia and black trousers as SVGs in Studio and Wardrobe for %s',id=>{
  const profile={...initialProfile(id),wardrobe:demoWardrobe()};
  for(const [itemId,file] of [['ivory-shirt','magnolia-poplin-shirt.svg'],['black-trousers','black-trousers.svg']]){
   const item=profile.wardrobe.find(g=>g.id===itemId)!;
   expect(garmentArtwork(item)).toBe(`/images/wardrobe/illustrations/${file}`);
   for(const active of [true,false])expect(renderToStaticMarkup(<PieceSwitcher item={item} active={active} index={0} count={2} onChange={()=>{}}/>)).toContain(`src="/images/wardrobe/illustrations/${file}"`);
   const uploaded={...item,image:'data:image/custom'};expect(garmentArtwork(uploaded)).toBe(uploaded.image);expect(renderToStaticMarkup(<PieceSwitcher item={uploaded} index={0} count={2} onChange={()=>{}}/>)).toContain('src="data:image/custom"');
   expect(item.image).toMatch(/\.png$/);
  }
 });
 it('links all doll regions to their preview panels and marks the mobile selection',()=>{
  const html=renderToStaticMarkup(<DollControls counts={{top:3,bottom:2,shoes:1}} onSelect={()=>{}} onChange={()=>{}}/>);
  for(const category of ['top','bottom','shoes']){expect(html).toContain(`aria-controls="piece-${category}"`);expect(html).toContain(`Show ${category} preview`);}
    expect(html).toContain('Previous illustrated top');expect(html).toContain('Next illustrated top');
    const shoes=renderToStaticMarkup(<DollControls active="shoes" counts={{top:3,bottom:2,shoes:1}} onSelect={()=>{}} onChange={()=>{}}/>);
    expect(shoes).toContain('Next illustrated shoes');expect(shoes.match(/disabled=""/g)).toHaveLength(2);
  const item=initialProfile('my-profile').wardrobe[0];
  expect(renderToStaticMarkup(<PieceSwitcher item={item} index={0} count={2} active={false} onChange={()=>{}}/>)).toContain('data-active="false"');
 });
 it('announces notifications and provides a dismiss button without trapping focus', () => {
  const html = renderToStaticMarkup(<Notification message="Outfit saved." onDismiss={()=>{}}/>);
  expect(html).toContain('role="status"');
  expect(html).toContain('aria-live="polite"');
  expect(html).toContain('aria-label="Dismiss notification"');
  expect(html).not.toContain('role="dialog"');
 });
 it('uses original uploaded references for every Saved category, never substituted artwork',()=>{
  const profile=initialProfile('my-profile');const ids=['pale-pink-cropped-poplin-blouse','floral-skirt','brown-boots'] as [string,string,string];
  const look=OutfitRecommendationService.generate(profile,'',{top:ids[0],bottom:ids[1],shoes:ids[2]}).outfit!;profile.saved=[look];
  const html=renderToStaticMarkup(<SavedLooks profile={profile} onOpen={()=>{}} onFavorite={()=>{}} onRemove={()=>{}}/>);
  for(const id of ids){expect(html).toContain(`src="${profile.wardrobe.find(g=>g.id===id)!.image}"`);expect(html).not.toContain(`src="/images/wardrobe/illustrations/${id}.svg"`);}
 });
 it('provides saved-look navigation, favorite state and a removed-piece fallback', () => {
  const profile = initialProfile('my-profile');
  const outfit = OutfitRecommendationService.generate(profile, '').outfit!;
  profile.saved = [{...outfit, favorite:true}, {...outfit, id:'other', items:['removed',outfit.items[1],outfit.items[2]]}];
  const html = renderToStaticMarkup(<SavedLooks profile={profile} onOpen={()=>{}} onFavorite={()=>{}} onRemove={()=>{}}/>);
  expect(html).toContain('Previous saved outfit');
  expect(html).toContain('Next saved outfit');
  expect(html).toContain('aria-pressed="true"');
  expect(html).toContain('Piece removed');
  expect(html).toContain('Saved look 2 of 2');
  for(const id of outfit.items) {const item=profile.wardrobe.find(g=>g.id===id)!;if(item.image.endsWith('.svg')){expect(html).not.toContain(`src="${item.image}"`);expect(html).toContain(`${item.name} — add a photo in Wardrobe`);}else expect(html).toContain(`src="${item.image}"`);}
 });
});
