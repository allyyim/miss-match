import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Category } from './model';

type DollControlsProps = {
 counts: Record<Category, number>;
 active?: Category;
 onSelect: (category: Category) => void;
 onChange: (category: Category, direction: -1 | 1) => void;
};

export function DollControls({counts,active='top',onSelect,onChange}: DollControlsProps) {
 const pointer=useRef<{x:number;y:number;id:number;category:Category}|null>(null);
 return <div className="doll-controls" aria-label="Change illustrated pieces">
  {(['top','bottom','shoes'] as const).map(category=><button key={category} className={`doll-zone doll-zone-${category}`} type="button" aria-label={`Show ${category} preview; swipe or use arrow keys to change piece`} aria-controls={`piece-${category}`} onClick={()=>onSelect(category)} onKeyDown={event=>{
   if(counts[category]>1 && (event.key==='ArrowLeft'||event.key==='ArrowRight')){event.preventDefault();onSelect(category);onChange(category,event.key==='ArrowRight'?1:-1);}
  }} onPointerDown={event=>{
   if(!event.isPrimary || event.button!==0 || counts[category]<2)return;
   pointer.current={x:event.clientX,y:event.clientY,id:event.pointerId,category};
   event.currentTarget.setPointerCapture(event.pointerId);
  }} onPointerCancel={()=>{pointer.current=null;}} onLostPointerCapture={()=>{pointer.current=null;}} onPointerUp={event=>{
   const start=pointer.current;pointer.current=null;
   if(!start || start.id!==event.pointerId || start.category!==category || counts[category]<2)return;
   const dx=event.clientX-start.x,dy=event.clientY-start.y;
   if(Math.abs(dx)>=45 && Math.abs(dx)>Math.abs(dy)*1.5){onSelect(category);onChange(category,dx<0?1:-1);}
  }}><span className="sr-only">{category}</span></button>)}
  <div className={`doll-arrows doll-arrows-${active}`}>
   <button type="button" className="studio-arrow" aria-label={`Previous illustrated ${active}`} disabled={counts[active]<2} onClick={()=>onChange(active,-1)}><ChevronLeft size={20} aria-hidden="true"/></button>
   <button type="button" className="studio-arrow" aria-label={`Next illustrated ${active}`} disabled={counts[active]<2} onClick={()=>onChange(active,1)}><ChevronRight size={20} aria-hidden="true"/></button>
  </div>
 </div>;
}
