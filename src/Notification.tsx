import { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';

export function Notification({message, onDismiss}: {message:string; onDismiss:()=>void}) {
 const [held,setHeld]=useState(false);
 // Lingers long enough to read, and waits while it is hovered or focused.
 useEffect(()=>{
  if(held)return;
  const timer=window.setTimeout(onDismiss,10000);
  return ()=>window.clearTimeout(timer);
 },[held]);
 return <div className="toast-region" onPointerEnter={()=>setHeld(true)} onPointerLeave={()=>setHeld(false)} onFocus={()=>setHeld(true)} onBlur={()=>setHeld(false)}>
  <span className="toast-badge" aria-hidden="true"><Sparkles size={17}/></span>
  <div className="toast-message" role="status" aria-live="polite" aria-atomic="true"><span className="toast-brand" aria-hidden="true">outfit muse</span><p>{message}</p></div>
  <button className="toast-dismiss" type="button" aria-label="Dismiss notification" onClick={onDismiss}><X size={20} aria-hidden="true"/></button>
 </div>;
}
