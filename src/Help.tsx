import { useRef } from 'react';
import { CircleHelp, Info, Sparkles, X } from 'lucide-react';

export function Help({onOpen,onTour,onAbout}:{onOpen:()=>void;onTour:()=>void;onAbout:()=>void}) {
 const dialog=useRef<HTMLDialogElement>(null);
 const choose=(action:()=>void)=>{dialog.current?.close();action();};
 return <>
  <button className="help-trigger icon-button" type="button" aria-label="Help" aria-haspopup="dialog" onClick={()=>{onOpen();dialog.current?.showModal();}}><CircleHelp size={22} aria-hidden="true"/></button>
  <dialog ref={dialog} className="help-dialog" aria-labelledby="help-title">
   <div className="help-heading"><h2 id="help-title">A little help.</h2><button className="icon-button" type="button" aria-label="Close help" onClick={()=>dialog.current?.close()}><X size={20} aria-hidden="true"/></button></div>
   <p>Get a quick introduction or learn more about Outfit Muse.</p>
   <div className="help-links">
    <button type="button" onClick={()=>choose(onTour)}><Sparkles size={20} aria-hidden="true"/><span>Replay introduction<small>See the three welcome slides again.</small></span></button>
    <button type="button" onClick={()=>choose(onAbout)}><Info size={20} aria-hidden="true"/><span>About Outfit Muse<small>Our purpose, how it works and your privacy.</small></span></button>
   </div>
  </dialog>
 </>;
}
