import { useState, type ReactNode } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import './settings.css';

export function SettingsGroup({icon:Icon,title,hint,open,children}:{icon:LucideIcon;title:string;hint:string;open?:boolean;children:ReactNode}) {
 return <details className="settings-group" open={open}>
  <summary><Icon size={20} aria-hidden="true"/><span><h2>{title}</h2><small>{hint}</small></span><ChevronDown className="settings-chevron" size={20} aria-hidden="true"/></summary>
  <div className="settings-body">{children}</div>
 </details>;
}

export function ResetPicker({options}:{options:{group:string;label:string;run:()=>void}[]}) {
 const [choice,setChoice]=useState('');
 const groups=[...new Set(options.map(option=>option.group))];
 return <form className="reset-picker" onSubmit={event=>{event.preventDefault();options.find(option=>option.label===choice)?.run();setChoice('');}}>
  <label>What would you like to reset?<select value={choice} onChange={event=>setChoice(event.target.value)}>
   <option value="">Choose an option…</option>
   {groups.map(group=><optgroup key={group} label={group}>{options.filter(option=>option.group===group).map(option=><option key={option.label} value={option.label}>{option.label}</option>)}</optgroup>)}
  </select></label>
  <button type="submit" className="secondary" disabled={!choice}>Continue…</button>
 </form>;
}
