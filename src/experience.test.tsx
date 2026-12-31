import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { About } from './About';
import { AdminConfirm } from './AdminConfirm';
import { LookFeedback } from './LookFeedback';
import { Welcome } from './Welcome';
import { Help } from './Help';
import { WearHistory } from './WearHistory';
import { Brand } from './Brand';
import { SettingsGroup, SettingsLayout } from './SettingsGroup';
import { UserRound } from 'lucide-react';
import { initialProfile } from './model';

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
  const html=renderToStaticMarkup(<About onWardrobe={()=>{}} onStyle={()=>{}}/>);expect(html.match(/<details>/g)).toHaveLength(5);expect(html).toContain('Smarter spending.');expect(html).toContain('keyboard');expect(html).toContain('not an overall sustainability rating');expect(html).toContain('not a budget');expect(html).toContain('not an AI model');expect(html).toContain('clearing or editing their own browser storage');
  expect(html).toContain('Get dressed for you, make the most of what you own');expect(html).toMatch(/class="founder-story"><p>(?:(?!<\/p>)[\s\S])+<\/p><\/div>/);expect(html).toContain('<strong>miss match</strong>');expect(html).toContain('music of Tchaikovsky inspire');expect(html).not.toContain('Debussy');expect(html).toContain('Love, Alison');expect(html).toContain('class="founder-heart"');
  expect(html).toContain('src="/images/about/founder-cutout.png"');expect(html).toContain('alt=""');
  const image=readFileSync('public/images/about/founder-cutout.png');expect(image.subarray(1,4).toString()).toBe('PNG');expect([image.readUInt32BE(16),image.readUInt32BE(20),image[25]]).toEqual([320,320,6]);
 });
 it('offers a skippable first-visit tour and remembers completed visits separately from profiles',()=>{
  vi.stubGlobal('localStorage',{getItem:()=> 'seen'});const html=renderToStaticMarkup(<Welcome onStart={()=>{}}/>);expect(html).toContain('aria-label="Skip introduction"');expect(html).toContain('Introduction, step 1 of 4');expect(html).toContain('aria-labelledby="welcome-title"');
 });
 it('opens directly in Studio with no Home tab and links Help and branding',async()=>{
  vi.stubGlobal('window',{});vi.stubGlobal('localStorage',{getItem:()=>null,setItem:()=>{}});
  const {default:App}=await import('./App');const html=renderToStaticMarkup(<App/>);
  expect(html).toContain('data-page="studio"');expect(html).not.toContain('<span>Home</span>');expect(html).not.toContain('home-panels');expect(html.match(/Miss Match — back to Studio/g)).toHaveLength(2);expect(html).toContain('brand mobile-brand');expect(html).toContain('aria-label="Help"');
 });
 it('uses the same accessible starry orbit wordmark and tagline on mobile and desktop',()=>{
  for(const mobile of [false,true]){
   const html=renderToStaticMarkup(<Brand mobile={mobile} onClick={()=>{}}/>);
   expect(html).toContain('class="brand-orbit"');expect(html).toContain('stroke="currentColor"');expect(html).toContain('aria-hidden="true"');expect(html).toContain('class="brand-name">miss match</span>');expect(html).toContain('<small>GIRL MATH, MEET REAL MATH</small>');expect(html).toContain('back to Studio');
  }
 });
 it('offers an accessible circular Help trigger with introduction replay and About',()=>{
  const html=renderToStaticMarkup(<Help onOpen={()=>{}} onTour={()=>{}} onAbout={()=>{}}/>);
  expect(html).toContain('aria-label="Help"');expect(html).toContain('aria-haspopup="dialog"');expect(html).toContain('aria-labelledby="help-title"');expect(html).toContain('Replay introduction');expect(html).toContain('About Miss Match');expect(html).toContain('aria-label="Close help"');
 });
 it('offers a labeled Settings index linked to the existing native disclosures',()=>{
  const html=renderToStaticMarkup(<SettingsLayout><SettingsGroup icon={UserRound} title="Profile & testing" hint="Switch profiles">Profile options</SettingsGroup></SettingsLayout>);
  expect(html).toContain('aria-label="Settings sections"');expect(html).toContain('href="#settings-profile-testing"');expect(html).toContain('<details id="settings-profile-testing"');expect(html).toContain('Profile options');expect(html.match(/<a href="#settings-/g)).toHaveLength(6);
 });
 it('shows a helpful empty wear-history state without invented wears',()=>{
  const html=renderToStaticMarkup(<WearHistory profile={initialProfile('my-profile')} onRemove={()=>{}}/>);
  expect(html).toContain('0 looks logged');expect(html).toContain('Your rewear story starts here');expect(html).toContain('I wore this');expect(html).not.toContain('wear-remove');
 });
 it('keeps history newest-first and compact with dates, artwork and removed-piece fallback',()=>{
  const profile=initialProfile('my-profile');profile.wears=Array.from({length:7},(_,i)=>({id:`wear-${i}`,date:Date.UTC(2026,11,i+1),items:['ivory-shirt','black-trousers',`removed-${i}`]}));
  const html=renderToStaticMarkup(<WearHistory profile={profile} onRemove={()=>{}}/>);
  expect(html).toContain('7 looks logged');expect(html.match(/class="wear-entry-heading"/g)).toHaveLength(5);expect(html.indexOf('2026-12-07')).toBeLessThan(html.indexOf('2026-12-06'));expect(html).not.toContain('2026-12-02');expect(html).toContain('Show 2 more');expect(html).toContain('White drapey twill button-up blouse');expect(html).toContain('white-drapey-blouse/illustration.svg');expect(html).toContain('Removed piece');expect(html.match(/aria-label="Remove wear logged/g)).toHaveLength(5);
  expect(profile.wears[0].id).toBe('wear-0');
 });
 it('labels an invalid historical date explicitly without crashing Settings or dropping its entry',()=>{
  const profile=initialProfile('my-profile');profile.wears=[{id:'old-log',date:1e20,items:['ivory-shirt']}];
  const html=renderToStaticMarkup(<WearHistory profile={profile} onRemove={()=>{}}/>);
  expect(html).toContain('1 look logged');expect(html).toContain('Date unavailable');expect(html).toContain('Remove wear with unavailable date');expect(html).toContain('White drapey twill button-up blouse');expect(html).not.toContain('datetime=');
 });
 it('labels password approval for the specific action without exposing an expected password',()=>{
  const html=renderToStaticMarkup(<AdminConfirm description="Clear saved outfits" profile="Test User" onApprove={()=>{}} onCancel={()=>{}}/>);expect(html).toContain('type="password"');expect(html).toContain('Clear saved outfits');expect(html).toContain('Only Test User is affected');expect(html).toContain('Approval applies to this action only');expect(html).toContain('Approve this action');expect(html).not.toContain('test-only-secret');
 });
});
