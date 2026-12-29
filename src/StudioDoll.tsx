import { useState } from 'react';
import type { Category, Garment } from './model';
import { OutfitAvatar } from './OutfitAvatar';
import { DollControls } from './DollControls';
import { hasPhotoFit } from './photoFit';

type Props = {
 items: [Garment, Garment, Garment];
 options: Record<Category, Garment[]>;
 onChange: (category: Category, direction: -1 | 1) => void;
};

export function StudioDoll({items, options, onChange}: Props) {
 const [active, setActive] = useState<Category>('top');
 const [failures, setFailures] = useState<Record<string, string>>({});
 const unavailable = items.filter(item => !item.image || failures[item.id] === item.image);
 const uncalibrated = items.filter(item => !hasPhotoFit(item));
 return <figure className="studio-photo-doll" aria-label="Swipeable photographic outfit">
  <div className="doll-swipe">
   <OutfitAvatar photographic top={items[0]} bottom={items[1]} shoes={items[2]} onPhotoError={item => setFailures(previous => ({...previous, [item.id]: item.image}))}/>
   <DollControls active={active} counts={{top: options.top.length, bottom: options.bottom.length, shoes: options.shoes.length}} onSelect={setActive} onChange={(category, direction) => { setActive(category); onChange(category, direction); }}/>
  </div>
  <figcaption id="doll-instructions">Swipe a clothing region, use its arrows, or focus it and press Left / Right. Photo-based styling preview, not size-accurate try-on.</figcaption>
  <ul className="studio-selections" aria-label="Selected garments" aria-live="polite" aria-atomic="true">
   {items.map(item => <li id={`piece-${item.category}`} key={item.category} data-active={active === item.category}><span>{item.category}</span><strong>{item.name}</strong><small>{options[item.category].length > 1 ? `${Math.max(0, options[item.category].findIndex(candidate => candidate.id === item.id)) + 1} of ${options[item.category].length}` : 'Only matching piece'}</small></li>)}
  </ul>
  {unavailable.length > 0 && <p className="photo-fit-notice" role="alert">Photo unavailable: {unavailable.map(item => item.name).join(', ')}. Add or correct the photo in Wardrobe.</p>}
  {uncalibrated.length > 0 && <p className="photo-fit-notice" role="status">Uncalibrated photo placement: {uncalibrated.map(item => item.name).join(', ')}. Use a front-facing transparent cutout; backgrounds, folded fabric and missing photo areas cannot be reconstructed.</p>}
 </figure>;
}
