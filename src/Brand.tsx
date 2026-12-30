export function Brand({mobile=false,onClick}:{mobile?:boolean;onClick:()=>void}) {
 return <button className={`brand${mobile?' mobile-brand':''}`} type="button" aria-label="Miss Match — back to Studio" onClick={onClick}>
  <svg className="brand-icon" viewBox="0 0 40 40" width="32" height="32" fill="currentColor" aria-hidden="true"><path d="M18 15C14 11 9 8 7 10s-2 13 0 15 7-1 11-5z"/><path d="M22 15c4-4 9-7 11-5s2 13 0 15-7-1-11-5z" opacity=".55"/><circle cx="20" cy="17.5" r="3.5"/><path d="M13 30h14M13 36h14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
  <span>miss <i>match</i><small>GIRL MATH, MEET REAL MATH</small></span>
 </button>;
}
