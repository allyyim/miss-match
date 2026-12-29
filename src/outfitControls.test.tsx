import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { initialProfile } from './model';
import { OutfitRecommendationService } from './services';
import { Notification } from './Notification';
import { PieceSwitcher } from './PieceSwitcher';
import { DollControls } from './DollControls';
import { SavedLooks } from './SavedLooks';
import { garmentArtwork } from './garmentArtwork';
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
  for(const id of ['pale-pink-cropped-poplin-blouse','blue-jeans','brown-boots']){
   const item=profile.wardrobe.find(g=>g.id===id)!;
   expect(renderToStaticMarkup(<PieceSwitcher item={item} index={0} count={2} onChange={()=>{}}/>)).toContain(`src="${item.image}"`);
   expect(renderToStaticMarkup(<PieceSwitcher item={{...item,image:'data:image/custom'}} index={0} count={2} onChange={()=>{}}/>)).toContain('src="data:image/custom"');
  }
  const html=renderToStaticMarkup(<GarmentPreviewFields item={profile.wardrobe.find(g=>g.id==='pale-pink-cropped-poplin-blouse')!} onChange={()=>{}}/>);
  expect(html).toContain('Preview sleeves');expect(html).toContain('value="short" selected=""');expect(html).toContain('Preview neckline');
 });
 it('links all doll regions to their real-photo panels and marks the mobile selection',()=>{
  const html=renderToStaticMarkup(<DollControls counts={{top:3,bottom:2,shoes:1}} onSelect={()=>{}} onChange={()=>{}}/>);
  for(const category of ['top','bottom','shoes']){expect(html).toContain(`aria-controls="piece-${category}"`);expect(html).toContain(`Show ${category} photo`);}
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
  for(const id of outfit.items) {const item=profile.wardrobe.find(g=>g.id===id)!;expect(html).toContain(`src="${item.category==='shoes'?item.image:garmentArtwork(item)}"`);}
 });
});
