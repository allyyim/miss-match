import { MessageCircle, X } from 'lucide-react';

export function Notification({message, onDismiss}: {message:string; onDismiss:()=>void}) {
 return <div className="toast-region">
  <MessageCircle size={23} aria-hidden="true"/>
  <div className="toast-message" role="status" aria-live="polite" aria-atomic="true"><p>{message}</p></div>
  <button className="toast-dismiss" type="button" aria-label="Dismiss notification" onClick={onDismiss}><X size={20} aria-hidden="true"/></button>
 </div>;
}
