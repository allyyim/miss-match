export function Brand({mobile=false,onClick}:{mobile?:boolean;onClick:()=>void}) {
 return <button className={`brand${mobile?' mobile-brand':''}`} type="button" aria-label="Outfit Muse — back to Studio" onClick={onClick}>
  <svg className="brand-icon" viewBox="0 0 40 40" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M20 4v32M4 20h32M8.7 8.7l22.6 22.6M8.7 31.3 31.3 8.7"/></svg>
  <span>outfit <i>muse</i><small>YOUR WARDROBE, REIMAGINED</small></span>
 </button>;
}
