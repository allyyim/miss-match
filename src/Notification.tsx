import { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';

export function Notification({message, onDismiss}: {message:string; onDismiss:()=>void}) {
 useEffect(()=>{
  const timer=window.setTimeout(onDismiss,1500);
  return ()=>window.clearTimeout(timer);
 },[]);
 return <div className="toast-region">
  <span className="toast-badge" aria-hidden="true"><Sparkles size={17}/></span>
  <div className="toast-message" role="status" aria-live="polite" aria-atomic="true"><span className="toast-brand" aria-hidden="true">outfit muse</span><p>{message}</p></div>
  <button className="toast-dismiss" type="button" aria-label="Dismiss notification" onClick={onDismiss}><X size={20} aria-hidden="true"/></button>
 </div>;
}
