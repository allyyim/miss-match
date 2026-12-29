import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { initialProfile } from './model';
import { OutfitRecommendationService } from './services';
import { Notification } from './Notification';
import { PieceSwitcher } from './PieceSwitcher';
import { SavedLooks } from './SavedLooks';

describe('outfit controls', () => {
 it('labels both piece navigation directions and disables unavailable options', () => {
  const item = initialProfile('my-profile').wardrobe[0];
  const html = renderToStaticMarkup(<PieceSwitcher item={item} index={1} count={3} onChange={()=>{}}/>);
  expect(html).toContain('aria-label="Previous top"');
  expect(html).toContain('aria-label="Next top"');
  expect(html).toContain('2 of 3');
  expect(html).toContain('Swipe the photo');
  const only = renderToStaticMarkup(<PieceSwitcher item={item} index={0} count={1} onChange={()=>{}}/>);
  expect(only.match(/disabled=""/g)).toHaveLength(2);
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
 });
});
