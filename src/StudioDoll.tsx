import { useState } from 'react';
import type { ReactNode } from 'react';
import { Bookmark, Heart, X } from 'lucide-react';
import type { Category, Garment } from './model';
import { OutfitAvatar } from './OutfitAvatar';
import { DollControls } from './DollControls';
import { hasPhotoFit } from './photoFit';

type Props = {
 items: [Garment, Garment, Garment];
 options: Record<Category, Garment[]>;
 onChange: (category: Category, direction: -1 | 1) => void;
 badges?: ReactNode;
 persona?: 'petite';
   onFavorite?: (garment: Garment) => void;
   saved?: boolean;
   onSave?: () => void;
 };

export function StudioDoll({items, options, onChange, badges, persona, onFavorite, saved, onSave}: Props) {
 const [active, setActive] = useState<Category>('top');
 const [failures, setFailures] = useState<Record<string, string>>({});
 const activeItem = items.find(item => item.category === active);
 const unavailable = items.filter(item => !item.image || failures[item.id] === item.image);
 const uncalibrated = items.filter(item => !hasPhotoFit(item));
 const alternatives = (direction: -1 | 1) => <div className={`doll-alternatives doll-alternatives-${direction === -1 ? 'previous' : 'next'}`} aria-label={`${direction === -1 ? 'Previous' : 'Next'} outfit choices`}>
  {(['top','bottom','shoes'] as const).map(category => {
   const candidates = options[category], current = candidates.findIndex(item => items.some(selected => selected.id === item.id));
   if (candidates.length < 2 || (direction === -1 && candidates.length === 2)) return <div key={category}/>;
   const item = candidates[(current + direction + candidates.length) % candidates.length];
   return <button key={category} type="button" className="doll-alternative" aria-label={`Choose ${item.name} as ${category}`} onClick={() => {setActive(category); onChange(category, direction);}}>
    {item.image && <img src={item.image} alt="" loading="lazy"/>}<span>{item.name}</span>
   </button>;
  })}
 </div>;
 return <figure className="studio-photo-doll" aria-label="Swipeable photographic outfit">
  <p className="doll-howto" id="doll-instructions"><strong>Swipe to mix &amp; match</strong><span>Swipe the top, bottom or shoes left or right, or tap the arrows.</span><span className="sr-only"> With a keyboard, focus a piece and press Left or Right.</span></p>
  {badges && <a className="studio-insights-link" href="#outfit-insights">Cost per wear, sustainability &amp; planet impact <span aria-hidden="true">?</span></a>}
  <div className="doll-stage">
  {badges}
  <div className="doll-active-tools">
   <p className="doll-active-piece" aria-hidden="true"><span>{active}</span><strong>{activeItem?.name}</strong></p>
   {activeItem && <div className="doll-piece-actions">
    {onFavorite && <button type="button" className="doll-piece-action" aria-label={`Favorite ${activeItem.name}`} aria-pressed={!!activeItem.favorite} onClick={() => onFavorite(activeItem)}><Heart size={18} aria-hidden="true" fill={activeItem.favorite ? 'currentColor' : 'none'}/></button>}
    <button type="button" className="doll-piece-action" aria-label={`Swap out ${activeItem.name}`} disabled={options[active].length < 2} onClick={() => onChange(active, 1)}><X size={18} aria-hidden="true"/></button>
    {onSave && <button type="button" className={`doll-piece-action doll-save${saved ? ' is-saved' : ''}`} aria-label={saved ? 'Saved' : 'Save outfit'} title={saved ? 'Saved' : 'Save outfit'} disabled={saved} onClick={onSave}><Bookmark size={18} aria-hidden="true" fill={saved ? 'currentColor' : 'none'}/></button>}
    </div>}
  </div>
  {alternatives(-1)}
  <div className="doll-swipe">
   <OutfitAvatar photographic persona={persona} top={items[0]} bottom={items[1]} shoes={items[2]} onPhotoError={item => setFailures(previous => ({...previous, [item.id]: item.image}))}/>
   <DollControls active={active} counts={{top: options.top.length, bottom: options.bottom.length, shoes: options.shoes.length}} onSelect={setActive} onChange={(category, direction) => { setActive(category); onChange(category, direction); }}/>
  </div>
  {alternatives(1)}
  </div>
  <figcaption>Photo-based styling preview, not size-accurate try-on.</figcaption>
  <ul className="studio-selections" aria-label="Selected garments" aria-live="polite" aria-atomic="true">
   {items.map(item => <li id={`piece-${item.category}`} key={item.category} data-active={active === item.category}><span>{item.category}</span><strong>{item.name}</strong><small>{options[item.category].length > 1 ? `${Math.max(0, options[item.category].findIndex(candidate => candidate.id === item.id)) + 1} of ${options[item.category].length}` : 'Only matching piece'}</small></li>)}
  </ul>
  {unavailable.length > 0 && <p className="photo-fit-notice" role="alert">Photo unavailable: {unavailable.map(item => item.name).join(', ')}. Add or correct the photo in Wardrobe.</p>}
  {uncalibrated.length > 0 && <p className="photo-fit-notice" role="status">Uncalibrated photo placement: {uncalibrated.map(item => item.name).join(', ')}. Use a front-facing transparent cutout; backgrounds, folded fabric and missing photo areas cannot be reconstructed.</p>}
 </figure>;
}
