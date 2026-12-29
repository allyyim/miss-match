import { useEffect, useRef, useState } from 'react';
import { Accessibility, ArrowLeft, ArrowRight, Leaf, Shirt, Sparkles, Wallet, X } from 'lucide-react';

const key='closet-muse:welcome:v1';
const slides=[
 {icon:Shirt,kicker:'YOUR CLOTHES. MORE POSSIBILITIES.',title:'A fresh look, already in your wardrobe.',body:'Personal style meets thoughtful technology. Turn the pieces you own into outfits that feel like you, without starting with a shopping basket.',points:['Add your pieces and their real photos','Choose your style, comfort and plans','Generate a look, then make it yours']},
 {icon:Accessibility,kicker:'LESS FRICTION. YOUR WAY.',title:'A little help getting dressed.',body:'Swipe a piece on the doll, see its actual photo, or use labeled buttons and keyboard controls. Speak a new request where your browser supports dictation.',points:['Save the combinations you want to repeat','Love a look or tell Muse it is not a match','Your wardrobe stays in this browser']},
 {icon:Leaf,kicker:'MORE WEAR. MORE INTENTION.',title:'See the value in every wear.',body:'Notice what you use, reflect on spending and keep clothes in rotation. Small, practical habits, without guilt or pressure to buy.',points:['Cost per wear uses your price and confirmed wears','Rewear, care and repair come first','Material mix is information, not a full footprint rating']}
];
export function Welcome({onStart,onError,replay=false}:{onStart:(page:'studio'|'wardrobe'|'style')=>void;onError:(message:string)=>void;replay?:boolean}) {
 const [initial]=useState(()=>{if(replay)return {open:true,error:''};try{return {open:localStorage.getItem(key)!=='seen',error:''};}catch{return {open:true,error:'Browser storage is unavailable, so this introduction cannot be remembered.'};}});
 const [open,setOpen]=useState(initial.open),[step,setStep]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{if(open)dialog.current?.showModal();},[open]);
 const finish=(page:'studio'|'wardrobe'|'style')=>{let failed=false;try{localStorage.setItem(key,'seen');}catch{failed=true;}dialog.current?.close();setOpen(false);onStart(page);if(failed)onError('Could not remember the introduction. Check browser storage; it may appear again.');};
 if(!open)return null;
 const slide=slides[step],Icon=slide.icon;
 return <dialog ref={dialog} className="welcome-dialog" aria-labelledby="welcome-title" aria-describedby="welcome-description" onCancel={event=>{event.preventDefault();finish('studio');}}>
  <div className="welcome-top"><span><Sparkles size={16} aria-hidden="true"/> outfit muse</span><button className="icon-button" type="button" aria-label="Skip introduction" onClick={()=>finish('studio')}><X size={20} aria-hidden="true"/></button></div>
  <div className="welcome-symbol"><Icon size={34} aria-hidden="true"/>{step===2&&<Wallet size={20} aria-hidden="true"/>}</div>
  <div className="eyebrow">{slide.kicker}</div><h2 id="welcome-title">{slide.title}</h2><p id="welcome-description">{slide.body}</p>
  <ul>{slide.points.map(point=><li key={point}>{point}</li>)}</ul>
  {initial.error&&<p role="alert" className="hint">{initial.error}</p>}
  <div className="welcome-progress" aria-label={`Introduction, step ${step+1} of ${slides.length}`}>{slides.map((item,index)=><button type="button" key={item.title} aria-label={`Introduction step ${index+1}`} aria-current={index===step?'step':undefined} onClick={()=>setStep(index)}><span/></button>)}</div>
  <div className="welcome-actions">{step>0&&<button type="button" className="text-button" onClick={()=>setStep(step-1)}><ArrowLeft size={16} aria-hidden="true"/>Back</button>}{step<slides.length-1?<button autoFocus type="button" className="primary" onClick={()=>setStep(step+1)}>Next <ArrowRight size={16} aria-hidden="true"/></button>:<button type="button" className="primary" onClick={()=>finish('wardrobe')}>Explore my wardrobe <ArrowRight size={16} aria-hidden="true"/></button>}</div>
  {step===slides.length-1&&<button type="button" className="text-button welcome-style" onClick={()=>finish('style')}>Start with my style instead</button>}
 </dialog>;
}
