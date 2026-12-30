import { useEffect, useState } from 'react';
import { Check, ChevronDown, Circle, Pause, Play } from 'lucide-react';
import type { Profile } from './model';
import { archetypes, auraSentence, styleAura } from './auraModel';

const capitalTone=(tone:string)=>tone.charAt(0).toUpperCase()+tone.slice(1);

export function StyleAura({profile,onStyle,onWardrobe,onStudio}:{profile:Profile;onStyle:()=>void;onWardrobe:()=>void;onStudio:()=>void}) {
 const aura=styleAura(profile);
 const [turn,setTurn]=useState(()=>Math.floor(Math.random()*12));
 const [paused,setPaused]=useState(()=>typeof window!=='undefined'&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  if(paused||!aura.revealed)return;
  const timer=window.setInterval(()=>setTurn(value=>value+1),9000);
  return ()=>window.clearInterval(timer);
 },[paused,aura.revealed]);

 const [shown,setShown]=useState(3);
 const heading=<><div className="eyebrow">YOUR EVOLVING ENERGY</div><h1>Style aura<span className="accent">.</span></h1></>;
 if(!aura.revealed){
  const steps=[{done:aura.hasStyle,label:'Choose at least one thing in My Style'},{done:aura.hasPieces,label:'Save or love a look, or add a top and a bottom'}];
  return <section className="aura-page">{heading}<p className="lead">Your aura hasn’t been revealed yet. Plant two seeds to grow it.</p>
   <div className="aura-stage is-dormant" aria-hidden="true"><div className="aura-core">Not grown yet</div></div>
   <ul className="aura-seeds">{steps.map(step=><li key={step.label} className={step.done?'done':''}>{step.done?<Check size={18} aria-hidden="true"/>:<Circle size={18} aria-hidden="true"/>}{step.label}<span className="sr-only">{step.done?' (done)':' (to do)'}</span></li>)}</ul>
   <div className="actions aura-actions">{!aura.hasStyle&&<button type="button" className="primary" onClick={onStyle}>Set my style</button>}{!aura.hasPieces&&<><button type="button" className="secondary" onClick={onWardrobe}>Add pieces</button><button type="button" className="secondary" onClick={onStudio}>Visit studio</button></>}</div>
  </section>;
 }

 let start=0;
 const stops=aura.energies.map(energy=>{const middle=start+energy.share/2;start+=energy.share;return `${energy.color} ${middle}%`;});
 const gradient=`conic-gradient(${[...stops,`${aura.energies[0].color} 100%`].join(',')})`;
 return <section className={`aura-page is-revealed ${paused?'is-paused':''}`}><header className="aura-heading">{heading}</header><div className="aura-visual">
  <div className={`aura-stage stage-${aura.stage}`} aria-hidden="true">
   <div className="aura-glow" style={{background:gradient}}/>
   <div className="aura-halo" style={{background:gradient}}/>
   {aura.energies.map((energy,index)=><span key={energy.id} className="aura-orb" style={{background:energy.color,transform:`rotate(${index*360/aura.energies.length}deg)`}}><i style={{background:energy.color}}/></span>)}
   <div className="aura-core"><span>{aura.stageName}<small>Level {aura.level}</small></span></div>
  </div>
  <button type="button" className="aura-key-jump" onClick={()=>document.getElementById('aura-legend-title')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}><span aria-hidden="true">{aura.energies.slice(0,5).map(energy=><i key={energy.id} style={{background:energy.color}}/>)}</span>See your colour key<ChevronDown size={16} aria-hidden="true"/></button>
  <p className="aura-archetype"><small>Your archetype</small><strong>{aura.archetype.name}</strong><span>{aura.archetype.line}</span></p>
  <p className="aura-sentence">{auraSentence(aura,turn)}</p>
  <button type="button" className="aura-pause" onClick={()=>setPaused(value=>!value)}>{paused?<Play size={15} aria-hidden="true"/>:<Pause size={15} aria-hidden="true"/>}{paused?'Play motion':'Pause motion'}</button>
  </div><div className="aura-details">
  <section className="aura-legend" aria-labelledby="aura-legend-title"><h2 id="aura-legend-title">Your colour key</h2>
   <ul id="aura-key-list">{aura.energies.slice(0,shown).map(energy=><li key={energy.id}><details><summary><span className="aura-swatch" style={{background:energy.color}} aria-hidden="true"/><strong>{energy.name}</strong><b>{energy.share}%</b><ChevronDown size={16} aria-hidden="true"/></summary><p>{energy.meaning}</p><small>{capitalTone(energy.tone)} shade · from {energy.sources.join(', ')}</small></details></li>)}</ul>
   {aura.energies.length>3 && <button type="button" className="aura-key-toggle" aria-expanded={shown>3} aria-controls="aura-key-list" onClick={()=>setShown(value=>value<aura.energies.length?value+3:3)}>{shown<aura.energies.length?'See more':'Show less'}<ChevronDown size={15} aria-hidden="true"/></button>}
  </section>
  <section className="aura-growth" aria-labelledby="aura-growth-title"><h2 id="aura-growth-title">How it grows</h2><p>Your aura is read from My Style, your wardrobe and the looks you save, love and wear, all on this device. Each colour shifts between soft pastel, bright and earthy to match your taste, and Not a match turns down what isn’t you. It never stops learning: every new piece, save, love and wear moves it on, with no final level. It’s a playful reflection, not a rule.</p>
   <label>Level {aura.level} · {aura.progress}% to level {aura.level+1}<progress max={100} value={aura.progress}/></label>
  </section>
  <details className="aura-archetypes"><summary>All {archetypes.length} aura archetypes</summary><ul>{archetypes.map(item=><li key={item.name} aria-current={item.name===aura.archetype.name?'true':undefined}><strong>{item.name}</strong><span>{item.line}</span></li>)}</ul></details>
  </div>
 </section>;
}
