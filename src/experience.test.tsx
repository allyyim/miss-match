import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { About } from './About';
import { AdminConfirm } from './AdminConfirm';
import { LookFeedback } from './LookFeedback';
import { Welcome } from './Welcome';

afterEach(()=>vi.unstubAllGlobals());
const feedback=(liked?:boolean,canUndo=false,canRestore=false)=>renderToStaticMarkup(<LookFeedback liked={liked} canUndo={canUndo} canRestore={canRestore} onRate={()=>{}} onUndo={()=>{}} onRestore={()=>{}} onClear={()=>{}}/>);
describe('clear first-use and outfit controls',()=>{
 it('shows two accessible feedback choices outside the collapsed history options',()=>{
  const html=feedback();expect(html).toContain('role="group"');expect(html).toContain('How does this look feel?');expect(html.match(/aria-pressed="false"/g)).toHaveLength(2);expect(html.indexOf('Love it')).toBeLessThan(html.indexOf('<details'));expect(html.indexOf('Not a match')).toBeLessThan(html.indexOf('<details'));expect(html).toContain('Undo &amp; look options');expect(html).not.toContain('<details class="look-options" open');
  expect(feedback(true)).toContain('fill="#c73568"');expect(feedback(false).match(/aria-pressed="true"/g)).toHaveLength(1);
 });
 it('explains undo versus restore with clear action labels and disabled unavailable history',()=>{
  const html=feedback(undefined,false,true);expect(html).toContain('Undo last swap');expect(html).toContain('Restore starting look');expect(html).toContain('Undo reverses your last piece change');expect(html.match(/disabled=""/g)).toHaveLength(1);expect(html).toContain('does not delete your saved outfits');
 });
 it('presents the value proposition and five native About accordions with honest limitations',()=>{
  const html=renderToStaticMarkup(<About onWardrobe={()=>{}} onStyle={()=>{}}/>);expect(html.match(/<details>/g)).toHaveLength(5);expect(html).toContain('conscious spending');expect(html).toContain('keyboard');expect(html).toContain('not an overall sustainability rating');expect(html).toContain('not a budget');expect(html).toContain('not an AI model');expect(html).toContain('clearing or editing their own browser storage');
 });
 it('offers a skippable first-visit tour and remembers completed visits separately from profiles',()=>{
  vi.stubGlobal('localStorage',{getItem:()=>null});const html=renderToStaticMarkup(<Welcome onStart={()=>{}} onError={()=>{}}/>);expect(html).toContain('aria-label="Skip introduction"');expect(html).toContain('Introduction, step 1 of 3');expect(html).toContain('aria-labelledby="welcome-title"');
  vi.stubGlobal('localStorage',{getItem:()=> 'seen'});expect(renderToStaticMarkup(<Welcome onStart={()=>{}} onError={()=>{}}/>)).toBe('');
 });
 it('labels password approval for the specific action without exposing an expected password',()=>{
  const html=renderToStaticMarkup(<AdminConfirm description="Clear saved outfits" profile="Test User" onApprove={()=>{}} onCancel={()=>{}}/>);expect(html).toContain('type="password"');expect(html).toContain('Clear saved outfits');expect(html).toContain('Only Test User is affected');expect(html).toContain('Approval applies to this action only');expect(html).toContain('Approve this action');expect(html).not.toContain('test-only-secret');
 });
});
