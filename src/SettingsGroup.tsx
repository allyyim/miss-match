import { useState, type ReactNode } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import './settings.css';

const settingSections = ['Profile & testing','Recommendation learning','Weather & location','Data & reset','Wear history','Privacy & storage'];
const sectionId = (title:string) => `settings-${title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')}`;

export function SettingsLayout({children}:{children:ReactNode}) {
 return <div className="settings-layout">
  <nav className="settings-index" aria-label="Settings sections"><p>IN THIS SECTION</p><ol>{settingSections.map((title,index)=><li key={title}><a href={`#${sectionId(title)}`} onClick={() => {const section = document.getElementById(sectionId(title)); if (section instanceof HTMLDetailsElement) section.open = true;}}><span aria-hidden="true">{String(index+1).padStart(2,'0')}</span>{title}</a></li>)}</ol></nav>
  <div className="settings">{children}</div>
 </div>;
}

export function SettingsGroup({icon:Icon,title,hint,open,children}:{icon:LucideIcon;title:string;hint:string;open?:boolean;children:ReactNode}) {
 return <details id={sectionId(title)} className="settings-group" open={open}>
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
