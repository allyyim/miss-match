import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Garment } from './model';
import { usePieceGestures } from './usePieceGestures';

type PieceSwitcherProps = {
 item: Garment;
 index: number;
 count: number;
 active?: boolean;
 onChange: (direction: -1 | 1) => void;
};

export function PieceSwitcher({item, index, count, active=true, onChange}: PieceSwitcherProps) {
 const gestures = usePieceGestures<HTMLDivElement>(count, onChange);
 const label = item.category === 'bottom' ? 'bottom' : item.category;
 const artwork = item.image;
 return <article id={`piece-${item.category}`} className="garment piece-switcher" data-active={active} aria-label={`${label} selection`}>
  <div className="piece-heading"><span className="eyebrow">{label}</span><span className="piece-count">{count > 1 ? `${index + 1} of ${count}` : 'Only matching piece'}</span></div>
  <div className="piece-image-row">
   <button className="piece-arrow" type="button" aria-label={`Previous ${label}`} disabled={count < 2} onClick={()=>onChange(-1)}><ChevronLeft size={20} aria-hidden="true"/></button>
   <div {...gestures} className="image" tabIndex={count>1?0:undefined} role="group" aria-label={`${label} photo; drag, swipe or use left and right arrow keys to switch`}>
    {artwork ? <img src={artwork} alt={item.name} draggable={false}/> : <div className="no-image">No image added</div>}
   </div>
   <button className="piece-arrow" type="button" aria-label={`Next ${label}`} disabled={count < 2} onClick={()=>onChange(1)}><ChevronRight size={20} aria-hidden="true"/></button>
  </div>
  <h3>{item.name}</h3>
  {count > 1 && <p className="piece-hint">Swipe the image, drag, or use the arrows to switch.</p>}
  {count < 2 && <p className="piece-hint">Only one piece matches this request. Broaden your prompt for more choices.</p>}
 </article>;
}
