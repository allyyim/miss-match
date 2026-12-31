export function Brand({mobile=false,onClick}:{mobile?:boolean;onClick:()=>void}) {
 return <button className={`brand${mobile?' mobile-brand':''}`} type="button" aria-label="Miss Match — back to Studio" onClick={onClick}>
  <span className="brand-lockup">
   <span className="brand-wordmark"><svg className="brand-orbit" viewBox="0 0 200 56" aria-hidden="true" focusable="false"><path d="M12 32C4 18 42 5 97 5c48 0 84 9 90 18M188 29c7 12-29 22-83 22-48 0-84-8-92-17" fill="none" stroke="currentColor" strokeWidth="1.2"/><path d="M18 7l1.5 4.5L24 13l-4.5 1.5L18 19l-1.5-4.5L12 13l4.5-1.5zM181 36l1.5 4.5 4.5 1.5-4.5 1.5L181 48l-1.5-4.5L175 42l4.5-1.5zM28 22l.8 2.2L31 25l-2.2.8L28 28l-.8-2.2L25 25l2.2-.8z" fill="currentColor"/></svg><span className="brand-name">miss match</span></span>
   <small>GIRL MATH, MEET REAL MATH</small>
  </span>
 </button>;
}
