import { useState } from 'react';
import { Check, Info, Plus, X } from 'lucide-react';
import type { Preferences } from './model';
import { StyleVoice } from './StyleVoice';

type ChoiceField = 'styles' | 'colors' | 'patterns' | 'textures' | 'silhouettes' | 'occasions';
const groups: {key:ChoiceField; title:string; options:string[]}[] = [
 {key:'styles',title:'Your style',options:['90s minimalism','romantic','Scandinavian minimalism','preppy','office siren','classic','minimalist','casual','vintage']},
 {key:'colors',title:'Colors you reach for',options:['black','chocolate','cream','white','baby blue','blush','lilac','butter yellow','muted turquoise','green','burgundy','warm teal','pastel teal','coral','peach','camel','leaf green','warm red','teal','yellow']},
 {key:'patterns',title:'Patterns',options:['solid','houndstooth','argyle','delicate floral','stripes','checks']},
 {key:'textures',title:'Textures & materials',options:['fine knit','cotton','poplin','satin','lace','sheer','denim','linen','wool']},
 {key:'silhouettes',title:'Favorite fits',options:['fitted','tailored','straight','A-line','relaxed','cropped','wide-leg']},
 {key:'occasions',title:'Dress for your everyday',options:['work','casual','dinner','evening','date-night','weekend','picnic']}
];
export const preferenceValues = (value:string): string[] => value.split(',').map(part=>part.trim()).filter(Boolean);
export function togglePreference(value:string, option:string): string {
 const values=preferenceValues(value);
 return (values.some(item=>item.toLowerCase()===option.toLowerCase()) ? values.filter(item=>item.toLowerCase()!==option.toLowerCase()) : [...values,option]).join(', ');
}
function ChoiceGroup({title,options,value,onChange}:{title:string;options:string[];value:string;onChange:(value:string)=>void}) {
 const [custom,setCustom]=useState('');
 const selected=preferenceValues(value);
 const choices=[...options,...selected.filter(item=>!options.some(option=>option.toLowerCase()===item.toLowerCase()))];
 const addCustom=()=>{const next=custom.trim();if(next){onChange([...new Set([...selected,...preferenceValues(next)])].join(', '));setCustom('');}};
 return <details className="preference-group"><summary><span>{title}</span><small>{selected.length ? `${selected.length} selected` : 'None selected'}</small></summary><fieldset className="preference-group-body"><legend className="sr-only">{title}</legend><div className="preference-chips">{choices.map(option=>{
  const active=selected.some(item=>item.toLowerCase()===option.toLowerCase());
  return <button type="button" key={option} aria-pressed={active} onClick={()=>onChange(togglePreference(value,option))}>{active && <Check size={15} aria-hidden="true"/>}{option.charAt(0).toUpperCase()+option.slice(1)}</button>;
 })}</div><details className="preference-custom"><summary>Add your own</summary><form onSubmit={event=>{event.preventDefault();addCustom();}}><label><span className="sr-only">Custom {title.toLowerCase()}</span><input value={custom} maxLength={100} onBlur={addCustom} onChange={event=>setCustom(event.target.value)} placeholder="Your own detail"/></label><button className="piece-arrow" type="submit" aria-label={`Add custom ${title.toLowerCase()}`} disabled={!custom.trim()}><Plus size={18} aria-hidden="true"/></button></form></details></fieldset></details>;
}
const colorSeasons = [['Light','True','Bright','Spring'],['Light','True','Soft','Summer'],['Soft','True','Deep','Autumn'],['Deep','True','Bright','Winter']].map(([a,b,c,season])=>[a,b,c].map(tone=>`${tone} ${season}`));
function ColorSeason({value,onChange}:{value:string;onChange:(value:string)=>void}) {
 return <details className="preference-group color-season"><summary><span>Color season</span><small>{value || 'Optional'}</small></summary><fieldset className="preference-group-body"><legend className="sr-only">Color season</legend>
  {colorSeasons.map(types=><div className="preference-chips" key={types[0]}>{types.map(type=><button type="button" key={type} aria-pressed={value===type} onClick={()=>onChange(value===type?'':type)}>{value===type && <Check size={15} aria-hidden="true"/>}{type}</button>)}</div>)}
  <details className="season-info"><summary><Info size={17} aria-hidden="true"/>What is color season?</summary><p>A color analysis idea that matches clothing colors to your natural coloring: skin undertone, eyes and hair. Spring is warm and clear, Summer cool and soft, Autumn warm and muted, Winter cool and vivid. Not sure? Leave it blank.</p></details>
 </fieldset></details>;
}
export function StylePreferences({preferences,onChange,onSave,locked,owner='Alison'}:{owner?:string;locked?:boolean;preferences:Preferences;onChange:(preferences:Preferences)=>void;onSave?:()=>void}) {
 const set=(key:keyof Preferences,value:string|boolean)=>onChange({...preferences,[key]:value});
 return <div className="style-preferences"><p className="style-intro">Choose what feels like you, or describe it in your own words.</p><StyleVoice preferences={preferences} onChange={onChange} choices={groups}/><div className="preference-grid">{groups.map(group=><ChoiceGroup key={group.key} title={group.title} options={group.options} value={preferences[group.key]} onChange={value=>set(group.key,value)}/>)}<ColorSeason value={preferences.colorSeason??''} onChange={value=>set('colorSeason',value)}/></div>
  <details className="style-more"><summary>More personal details <span>Optional</span></summary><p className="hint">These notes are saved for reference, not strict outfit rules.</p><ChoiceGroup title="Comfort & coverage" options={['classy','comfortable','understated','more coverage','easy movement']} value={preferences.comfort} onChange={value=>set('comfort',value)}/><ChoiceGroup title="Jewelry" options={['gold','silver','mixed metals','minimal jewelry']} value={preferences.jewelry} onChange={value=>set('jewelry',value)}/><ChoiceGroup title="Weather preferences" options={['light layers','warm layers','breathable','rain-ready']} value={preferences.weather} onChange={value=>set('weather',value)}/><ChoiceGroup title="Wardrobe habits" options={['rewear and care','rediscover pieces','repair favorites']} value={preferences.sustainability} onChange={value=>set('sustainability',value)}/><label className="custom-style-notes">Other style tags<input value={preferences.customTags} onChange={event=>set('customTags',event.target.value)} placeholder="Optional, separated by commas"/></label></details>
  <section className="style-behavior" aria-labelledby="style-behavior-heading"><h2 id="style-behavior-heading">Make Miss Match work for you</h2><label className="check"><input type="checkbox" checked={preferences.learning} onChange={event=>set('learning',event.target.checked)}/>Use my outfit feedback to refine recommendations</label><label className="check"><input type="checkbox" checked={preferences.cpw} onChange={event=>set('cpw',event.target.checked)}/>Rediscover less-worn pieces when I ask</label><label className="check"><input type="checkbox" checked={preferences.showImpact} onChange={event=>set('showImpact',event.target.checked)}/>Show materials and cost per wear</label><p className="hint">Styles, colors, patterns, textures, fits and custom tags can influence the local ranker. Other details are reference notes.</p></section>
  <p className="style-storage-note"><X size={14} aria-hidden="true"/> Tap a selected option again to remove it.</p>
  <div className="style-save-bar"><p>{locked?`Saving ${owner}’s demo style needs the admin password.`:'Changes save automatically in this browser.'}</p><button className="primary" type="button" onClick={onSave}><Check size={18} aria-hidden="true"/>Save preferences</button></div>
 </div>;
}
