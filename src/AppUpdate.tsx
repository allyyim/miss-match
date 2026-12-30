import { useEffect, useState } from 'react';
import { RotateCw } from 'lucide-react';

export function AppUpdate() {
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  if (!import.meta.env.PROD) return;
  const current=document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src;
  if (!current) return;
  let checking=false;
  const abort=new AbortController();
  const check=async()=>{
   if(checking || document.visibilityState==='hidden' || !navigator.onLine) return;
   checking=true;
   try {
    const response=await fetch('/',{cache:'no-store',signal:abort.signal});
    if(!response.ok) throw new Error(`Update check failed (${response.status})`);
    const page=new DOMParser().parseFromString(await response.text(),'text/html');
    const next=page.querySelector('script[type="module"][src]')?.getAttribute('src');
    if(next && new URL(next,location.origin).href!==current) setReady(true);
   } catch(error) {if(!abort.signal.aborted && navigator.onLine) console.warn('Could not check for an app update',error);}
   finally {checking=false;}
  };
  const onVisible=()=>{void check();};
  void check();
  const timer=window.setInterval(onVisible,60000);
  window.addEventListener('focus',onVisible);
  document.addEventListener('visibilitychange',onVisible);
  return ()=>{abort.abort();window.clearInterval(timer);window.removeEventListener('focus',onVisible);document.removeEventListener('visibilitychange',onVisible);};
 },[]);
 return ready ? <div className="app-update" role="status"><img src="/icon.svg" alt="" width="40" height="40"/><div><strong>A new Miss Match update is ready</strong><small>Your saved wardrobe stays in this browser.</small></div><button type="button" className="primary" onClick={()=>window.location.reload()}><RotateCw size={15} aria-hidden="true"/>Refresh</button></div> : null;
}
