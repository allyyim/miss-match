import { useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Heart, Trash2 } from 'lucide-react';
import type { Outfit, Profile } from './model';

type SavedLooksProps = {
 profile: Profile;
 onOpen: (outfit: Outfit) => void;
 onFavorite: (outfit: Outfit) => void;
 onRemove: (outfit: Outfit) => void;
};

export function SavedLooks({profile, onOpen, onFavorite, onRemove}: SavedLooksProps) {
 const track = useRef<HTMLDivElement>(null);
 const [active, setActive] = useState(0);
 const current = Math.min(active, Math.max(0, profile.saved.length-1));
 const scrollTo = (index:number) => {
  const element = track.current;
  const child = element?.children[index];
  if (!element || !(child instanceof HTMLElement)) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.scrollTo({left:child.offsetLeft-element.offsetLeft, behavior:reduced?'auto':'smooth'});
 };
 return <section className="saved-collection" aria-label="Saved outfit collection">
  <div className="saved-carousel-controls"><p aria-live="polite">Look {current+1} of {profile.saved.length}</p><div>
   <button className="piece-arrow" type="button" aria-label="Previous saved outfit" disabled={current===0} onClick={()=>scrollTo(current-1)}><ChevronLeft size={22} aria-hidden="true"/></button>
   <button className="piece-arrow" type="button" aria-label="Next saved outfit" disabled={current>=profile.saved.length-1} onClick={()=>scrollTo(current+1)}><ChevronRight size={22} aria-hidden="true"/></button>
  </div></div>
  <div className="saved-grid" ref={track} onScroll={()=>{
   const element=track.current;
   if (!element) return;
   let closest=0, distance=Infinity;
   Array.from(element.children).forEach((child,index)=>{
    if (!(child instanceof HTMLElement)) return;
    const offset=Math.abs(child.offsetLeft-element.offsetLeft-element.scrollLeft);
    if (offset<distance) {distance=offset; closest=index;}
   });
   setActive(closest);
  }}>
   {profile.saved.map((outfit,index)=><article key={outfit.id} className="saved-look" aria-label={`Saved look ${index+1} of ${profile.saved.length}`}>
    <div className="saved-look-heading"><span className="eyebrow">LOOK {String(index+1).padStart(2,'0')}</span><button className="piece-arrow" type="button" aria-label={outfit.favorite?'Unfavorite saved outfit':'Favorite saved outfit'} aria-pressed={outfit.favorite} onClick={()=>onFavorite(outfit)}><Heart size={20} aria-hidden="true" fill={outfit.favorite?'currentColor':'none'}/></button></div>
    <div className="mini-grid">{outfit.items.map(id=>{
     const garment=profile.wardrobe.find(item=>item.id===id);
     const photo=garment?.image && !/\.svg(?:[?#]|$)|^data:image\/svg\+xml/i.test(garment.image) ? garment.image : undefined;
     return <div key={id}>{photo && garment ? <img src={photo} alt={garment.name} loading="lazy"/> : <span>{garment ? `${garment.name} — add a photo in Wardrobe` : 'Piece removed'}</span>}</div>;
    })}</div>
    <h2>{outfit.prompt || 'A look from your wardrobe'}</h2>
    <div className="saved-look-actions"><button className="primary" type="button" onClick={()=>onOpen(outfit)}>Open look <ArrowRight size={17} aria-hidden="true"/></button><button className="utility-button" type="button" onClick={()=>onRemove(outfit)}><Trash2 size={17} aria-hidden="true"/>Remove</button></div>
   </article>)}
  </div>
 </section>;
}
