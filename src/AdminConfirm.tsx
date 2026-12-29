import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LockKeyhole, X } from 'lucide-react';

type Props={description:string;profile:string;onApprove:()=>void;onCancel:()=>void};
export function AdminConfirm({description,profile,onApprove,onCancel}:Props) {
 const dialog=useRef<HTMLDialogElement>(null),request=useRef<AbortController>();
 const [password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{dialog.current?.showModal();return ()=>request.current?.abort();},[]);
 const cancel=()=>{request.current?.abort();setPassword('');onCancel();};
 const submit=async(event:FormEvent)=>{
  event.preventDefault();if(busy)return;
  const controller=new AbortController();request.current=controller;setBusy(true);setError('');
  try{
   const response=await fetch('/api/admin-authorize',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password}),signal:controller.signal,cache:'no-store'});
   const result:unknown=await response.json();
   if(controller.signal.aborted)return;
   setPassword('');
   if(!response.ok){setError(result&&typeof result==='object'&&'error' in result&&typeof result.error==='string'?result.error:'Admin approval failed. No changes were made.');return;}
   if(!result || typeof result!=='object' || !('approved' in result) || result.approved!==true){setError('The approval response was invalid. No changes were made.');return;}
   onApprove();
  }catch{if(!controller.signal.aborted)setError('Could not reach admin approval. Check your connection and server configuration. No changes were made.');}
  finally{if(!controller.signal.aborted)setBusy(false);}
 };
 return <dialog ref={dialog} className="admin-dialog" aria-labelledby="admin-title" aria-describedby="admin-description" onCancel={event=>{event.preventDefault();cancel();}}>
  <div className="admin-heading"><LockKeyhole size={23} aria-hidden="true"/><h2 id="admin-title">Admin approval</h2><button className="icon-button" type="button" aria-label="Cancel admin approval" onClick={cancel}><X size={20} aria-hidden="true"/></button></div>
  <p id="admin-description">{description}</p><p className="hint">Only {profile} is affected. Approval applies to this action only.</p>
  <form onSubmit={submit}><label htmlFor="admin-password">Admin password</label><input autoFocus id="admin-password" name="admin-password" type="password" autoComplete="current-password" required maxLength={256} value={password} onChange={event=>setPassword(event.target.value)} disabled={busy}/>
   {error&&<p role="alert" className="admin-error">{error}</p>}
   <div className="actions"><button className="secondary" type="button" onClick={cancel}>Cancel</button><button className="primary" type="submit" disabled={busy||!password}>{busy?'Checking approval...':'Approve this action'}</button></div>
  </form>
 </dialog>;
}
