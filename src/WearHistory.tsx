import { useState } from 'react';
import { CalendarDays, Shirt, Trash2 } from 'lucide-react';
import type { Profile, Wear } from './model';
import { garmentArtwork } from './garmentArtwork';

export function WearHistory({profile,onRemove}:{profile:Profile;onRemove:(wear:Wear)=>void}) {
 const [visible,setVisible]=useState(5);
 const wears=[...profile.wears].sort((a,b)=>b.date-a.date);
 return <section className="wear-history" aria-labelledby="wear-history-title">
  <div className="wear-history-heading"><h2 id="wear-history-title">Wear history</h2><span>{wears.length} {wears.length===1?'look':'looks'} logged</span></div>
  {wears.length===0?<div className="wear-history-empty"><CalendarDays size={26} aria-hidden="true"/><h3>Your rewear story starts here.</h3><p>Choose <strong>I wore this</strong> in Studio after wearing a look. Each confirmed wear updates your cost per wear.</p></div>:<>
   <p className="wear-history-intro">A little record of the clothes you reach for. Most recent first.</p>
   <ol className="wear-history-list">{wears.slice(0,visible).map(wear=>{const date=new Date(wear.date),validDate=Number.isFinite(date.getTime());return <li key={wear.id}>
    <div className="wear-entry-heading"><time dateTime={validDate?date.toISOString():undefined}><CalendarDays size={15} aria-hidden="true"/>{validDate?date.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'Date unavailable'}</time><button type="button" className="wear-remove" aria-label={validDate?`Remove wear logged ${date.toLocaleString(undefined,{hour12:true})}`:'Remove wear with unavailable date'} onClick={()=>onRemove(wear)}><Trash2 size={15} aria-hidden="true"/><span>Remove</span></button></div>
    <ul className="wear-pieces">{wear.items.map((id,index)=>{const item=profile.wardrobe.find(garment=>garment.id===id);return <li key={`${id}-${index}`}><span className="wear-thumbnail">{item?.image?<img src={garmentArtwork(item)} alt="" loading="lazy"/>:<Shirt size={18} aria-hidden="true"/>}</span><span>{item?.name??'Removed piece'}</span></li>;})}</ul>
   </li>;})}</ol>
   {wears.length>5&&<div className="wear-history-more">{visible<wears.length&&<button type="button" className="text-button" onClick={()=>setVisible(count=>count+5)}>Show {Math.min(5,wears.length-visible)} more</button>}{visible>5&&<button type="button" className="text-button" onClick={()=>setVisible(5)}>Show fewer</button>}</div>}
  </>}
 </section>;
}
