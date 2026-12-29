import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Garment } from './model';
import { GarmentCost } from './GarmentCost';

type PieceSwitcherProps = {
 item: Garment;
 index: number;
 count: number;
 onChange: (direction: -1 | 1) => void;
};

export function PieceSwitcher({item, index, count, onChange}: PieceSwitcherProps) {
 const touch = useRef<{x:number; y:number} | null>(null);
 const label = item.category === 'bottom' ? 'bottom' : item.category;
 return <article className="garment piece-switcher" aria-label={`${label} selection`}>
  <div className="piece-heading"><span className="eyebrow">{label}</span><span className="piece-count">{count > 1 ? `${index + 1} of ${count}` : 'Only matching piece'}</span></div>
  <div className="piece-image-row">
   <button className="piece-arrow" type="button" aria-label={`Previous ${label}`} disabled={count < 2} onClick={()=>onChange(-1)}><ChevronLeft size={23} aria-hidden="true"/></button>
   <div className="image" onTouchStart={event=>{const point=event.touches[0]; touch.current={x:point.clientX,y:point.clientY};}} onTouchCancel={()=>{touch.current=null;}} onTouchEnd={event=>{
    const start=touch.current; touch.current=null;
    if (!start || count < 2) return;
    const point=event.changedTouches[0];
    const dx=point.clientX-start.x, dy=point.clientY-start.y;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)*1.5) onChange(dx < 0 ? 1 : -1);
   }}>
    {item.image ? <img src={item.image} alt={item.name} draggable={false}/> : <div className="no-image">No image added</div>}
   </div>
   <button className="piece-arrow" type="button" aria-label={`Next ${label}`} disabled={count < 2} onClick={()=>onChange(1)}><ChevronRight size={23} aria-hidden="true"/></button>
  </div>
  <h3>{item.name}</h3>
  <GarmentCost item={item}/>
  {count > 1 && <p className="piece-hint">Swipe the photo or use the arrows to switch.</p>}
 </article>;
}
