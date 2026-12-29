import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Garment } from './model';
import { GarmentCost } from './GarmentCost';
import { garmentArtwork } from './garmentArtwork';

type PieceSwitcherProps = {
 item: Garment;
 index: number;
 count: number;
 active?: boolean;
 onChange: (direction: -1 | 1) => void;
};

export function PieceSwitcher({item, index, count, active=true, onChange}: PieceSwitcherProps) {
 const pointer = useRef<{x:number; y:number; id:number} | null>(null);
 const frame = useRef<HTMLDivElement>(null);
 const change = useRef(onChange);
 change.current=onChange;
 useEffect(()=>{
  const element=frame.current;
  if (!element || count<2) return;
  let accumulated=0, lastEvent=0, lastChange=-Infinity;
  const wheel=(event:WheelEvent)=>{
   if (event.ctrlKey || Math.abs(event.deltaX)<=Math.abs(event.deltaY)) return;
   event.preventDefault();
   const now=performance.now();
   if (now-lastChange<500) return;
   if (now-lastEvent>160 || Math.sign(event.deltaX)!==Math.sign(accumulated)) accumulated=0;
   lastEvent=now;
   accumulated+=event.deltaX*(event.deltaMode===1 ? 16 : event.deltaMode===2 ? element.clientWidth : 1);
   if (Math.abs(accumulated)>=45) {change.current(accumulated>0?1:-1);accumulated=0;lastChange=now;}
  };
  element.addEventListener('wheel',wheel,{passive:false});
  return ()=>element.removeEventListener('wheel',wheel);
 },[count]);
 const label = item.category === 'bottom' ? 'bottom' : item.category;
 const artwork = item.id==='ivory-shirt'||item.id==='black-trousers' ? garmentArtwork(item) : item.image;
 return <article id={`piece-${item.category}`} className="garment piece-switcher" data-active={active} aria-label={`${label} selection`}>
  <div className="piece-heading"><span className="eyebrow">{label}</span><span className="piece-count">{count > 1 ? `${index + 1} of ${count}` : 'Only matching piece'}</span></div>
  <div className="piece-image-row">
   <button className="piece-arrow" type="button" aria-label={`Previous ${label}`} disabled={count < 2} onClick={()=>onChange(-1)}><ChevronLeft size={20} aria-hidden="true"/></button>
   <div className="image" ref={frame} tabIndex={count>1?0:undefined} role="group" aria-label={`${label} artwork; drag, swipe or use left and right arrow keys to switch`} onKeyDown={event=>{if(count>1 && (event.key==='ArrowLeft'||event.key==='ArrowRight')){event.preventDefault();onChange(event.key==='ArrowRight'?1:-1);}}} onPointerDown={event=>{
    if (!event.isPrimary || event.button!==0 || count<2) return;
    pointer.current={x:event.clientX,y:event.clientY,id:event.pointerId};
    event.currentTarget.setPointerCapture(event.pointerId);
   }} onPointerCancel={()=>{pointer.current=null;}} onLostPointerCapture={()=>{pointer.current=null;}} onPointerUp={event=>{
    const start=pointer.current;pointer.current=null;
    if (!start || start.id!==event.pointerId || count<2) return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    if(Math.abs(dx)>=45 && Math.abs(dx)>Math.abs(dy)*1.5) onChange(dx<0?1:-1);
   }}>
    {artwork ? <img src={artwork} alt={item.name} draggable={false}/> : <div className="no-image">No image added</div>}
   </div>
   <button className="piece-arrow" type="button" aria-label={`Next ${label}`} disabled={count < 2} onClick={()=>onChange(1)}><ChevronRight size={20} aria-hidden="true"/></button>
  </div>
  <h3>{item.name}</h3>
  <GarmentCost item={item}/>
  {count > 1 && <p className="piece-hint">Swipe the image, drag, or use the arrows to switch.</p>}
  {count < 2 && <p className="piece-hint">Only one piece matches this request. Broaden your prompt for more choices.</p>}
 </article>;
}
