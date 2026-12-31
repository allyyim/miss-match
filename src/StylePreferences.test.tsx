import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { StylePreferences, togglePreference } from './StylePreferences';
import { myPreferences } from './model';

describe('style preferences',()=>{
 it('toggles choices without losing custom preferences',()=>{
  expect(togglePreference('romantic, personal favorite','preppy')).toBe('romantic, personal favorite, preppy');
  expect(togglePreference('romantic, personal favorite','ROMANTIC')).toBe('personal favorite');
  expect(togglePreference('','classic')).toBe('classic');
 });
 it('shows selected choices, preserves custom values and keeps typing optional',()=>{
  const preferences={...myPreferences(),styles:'romantic, my custom style'};
  const html=renderToStaticMarkup(<StylePreferences preferences={preferences} onChange={()=>{}}/>);
  expect(html).toContain('aria-pressed="true"');
  expect(html).toContain('My custom style');
    expect(html).toContain('Scandinavian minimalism');expect(html).toContain('A-line');expect(html).not.toContain('Scandinavian Minimalism');
  expect(html).toContain('<details class="preference-group"><summary><span>Your style</span><small>2 selected</small></summary>');
  expect(html).toContain('<legend class="sr-only">Your style</legend>');
  expect(html).toContain('More personal details');
  expect(html).toContain('Add your own');
  expect(html).toContain('type="checkbox"');
  expect(html).toContain('Tell us about your style');
  expect(html).toContain('Describe my style');
  expect(html).toContain('needs no model download');
  expect(html).not.toContain('Hugging Face');
  expect(html).toContain('id="style-description"');
  expect(html).toContain('class="style-voice-collage" aria-hidden="true"');
  expect(html).toContain('/images/wardrobe/tops/white-teddy-tee/cutout.png');
  expect(html).toContain('class="style-voice-content"');
 });
});
