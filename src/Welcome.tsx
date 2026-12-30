import { useEffect, useRef, useState } from 'react';
import { Accessibility, ArrowLeft, ArrowRight, Check, Leaf, Orbit, Shirt, Sparkles, Wallet, X } from 'lucide-react';

const slides=[
 {icon:Shirt,kicker:'GIRL MATH, MEET REAL MATH.',title:'More outfits. Less waste. Smarter spending.',body:'Your AI-powered visual wardrobe and personal stylist. See your closet differently and discover more ways to wear what you own.',points:['Add your pieces and their real photos','Choose your style, comfort and plans','Generate a look, then make it yours']},
 {icon:Accessibility,kicker:'LESS FRICTION. YOUR WAY.',title:'A little help getting dressed.',body:'Swipe a piece on the doll, see its actual photo, or use labeled buttons and keyboard controls. Speak a new request where your browser supports dictation.',points:['Save the combinations you want to repeat','Love a look or tell Miss Match it is not a match','Your wardrobe stays in this browser']},
 {icon:Leaf,kicker:'MORE WEAR. MORE INTENTION.',title:'See the value in every wear.',body:'Notice what you use, reflect on spending and keep clothes in rotation. Small, practical habits, without guilt or pressure to buy.',points:['Cost per wear uses your price and confirmed wears','Rewear, care and repair come first','Planet impact estimates the carbon, water and waste saved by rewearing']},
 {icon:Orbit,kicker:'YOUR EVOLVING ENERGY.',title:'Watch your style aura grow.',body:'A soft, glowing halo reflects the style that is uniquely yours, and it changes as you do.',points:['Set something in My Style to plant it','Save or love a look, or add a top and a bottom','The more you add, the richer it gets']}
];
// The introduction opens on every visit, so nothing about it is remembered.
export function Welcome({demo,onStart}:{demo?:boolean;onStart:(page:'studio'|'wardrobe'|'style')=>void}) {
 const [open,setOpen]=useState(true),[step,setStep]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{if(open)dialog.current?.showModal();},[open]);
 const finish=(page:'studio'|'wardrobe'|'style')=>{dialog.current?.close();setOpen(false);onStart(page);};
 if(!open)return null;
 const slide=slides[step],Icon=slide.icon;
 return <dialog ref={dialog} className="welcome-dialog" aria-labelledby="welcome-title" aria-describedby="welcome-description" onCancel={event=>{event.preventDefault();finish('studio');}}>
  <div className="welcome-top"><span><Sparkles size={16} aria-hidden="true"/> miss match</span><button className="icon-button" type="button" aria-label="Skip introduction" onClick={()=>finish('studio')}><X size={20} aria-hidden="true"/></button></div>
  <div className="welcome-symbol"><Icon size={34} aria-hidden="true"/>{step===2&&<Wallet size={20} aria-hidden="true"/>}</div>
  <div className="eyebrow">{slide.kicker}</div><h2 id="welcome-title">{slide.title}</h2><p id="welcome-description">{slide.body}</p>
  <ul>{slide.points.map(point=><li key={point}><Check size={16} aria-hidden="true"/>{point}</li>)}</ul>
  <div className="welcome-progress" aria-label={`Introduction, step ${step+1} of ${slides.length}`}>{slides.map((item,index)=><button type="button" key={item.title} aria-label={`Introduction step ${index+1}`} aria-current={index===step?'step':undefined} onClick={()=>setStep(index)}><span/></button>)}</div>
  <div className="welcome-actions">{step>0&&<button type="button" className="text-button" onClick={()=>setStep(step-1)}><ArrowLeft size={16} aria-hidden="true"/>Back</button>}{step<slides.length-1?<button autoFocus type="button" className="primary" onClick={()=>setStep(step+1)}>Next <ArrowRight size={16} aria-hidden="true"/></button>:<button type="button" className="primary" onClick={()=>finish(demo?'studio':'wardrobe')}>{demo?'Start styling':'Explore my wardrobe'} <ArrowRight size={16} aria-hidden="true"/></button>}</div>
  {step===slides.length-1&&<button type="button" className="text-button welcome-style" onClick={()=>finish('style')}>Start with my style instead</button>}
 </dialog>;
}
