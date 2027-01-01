import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, Shirt, Sparkles, Heart, SlidersHorizontal, Settings, Mic, X, RotateCw, Bookmark, Check, CheckCheck } from 'lucide-react';
import { Help } from './Help';
import { StudioDoll } from './StudioDoll';
import { WardrobeFilters } from './WardrobeFilters';
import {asTop,  demoWardrobe, emptyPreferences, initialProfile, type Category, type Garment, type Outfit, type Preferences, type Profile, profileNames, profileOptions } from './model';
import { ProfileService, WearHistoryService, OutfitFeedbackService, sameCombination } from './services';

import { GarmentCost } from './GarmentCost';
import { OutfitCostSummary } from './OutfitCostSummary';

import { SavedLooks } from './SavedLooks';
import { Notification } from './Notification';
import { cycleStudioPiece, generateStudioLook, studioPieceOptions } from './studioNavigation';
import { StudioGenerateButton } from './StudioGenerateButton';
import { StudioMaterialSummary } from './StudioMaterialSummary';
import { useStudioWeather, WeatherSettings, WeatherStatus } from './StudioWeather';
import { ResetPicker, SettingsGroup, SettingsLayout } from './SettingsGroup';
import { Info, Orbit, UserRound, ThumbsUp, RotateCcw, CalendarDays, Lock } from 'lucide-react';
import { promptSuggestions } from './suggestions';
import { StylePreferences } from './StylePreferences';
import { applyDemoPrices, demoPurchasePrices } from './demoPricing';
import { processGarmentPhoto } from './garmentTrace';
import { prepareGarmentPhoto } from './garmentPhoto';
import { AppUpdate } from './AppUpdate';
import { garmentArtwork } from './garmentArtwork';
import { groupWardrobe } from './wardrobeGroups';
import { availableColors, colorFamilies } from './colorFamilies';
import { GarmentEditorBody } from './GarmentEditorBody';
import { createVoiceInput, type VoiceConstructor } from './voiceInput';
import { About } from './About';
import { Welcome } from './Welcome';
import { auraWheelStyle } from './auraModel';
import { ScoreBadges } from './ScoreBadges';
import { AdminConfirm } from './AdminConfirm';
import { LookFeedback } from './LookFeedback';
import { WearHistory } from './WearHistory';
import { Brand } from './Brand';
import { StyleAura } from './StyleAura';
import './aura.css';
import { PlanetImpactSummary } from './PlanetImpactSummary';
import { useSmoothScroll } from './smoothScroll';
import { CursorInteractions } from './CursorInteractions';

function loadProfile(id: Profile['id']): Profile {
 const stored=ProfileService.load(id);
 const profile=applyDemoPrices(stored);
 if (profile!==stored) ProfileService.save(profile);
 // Alison’s colour season is preset for the demo; anyone else can leave it blank.
 if (id==='my-profile' && profile.preferences && profile.preferences.colorSeason===undefined) return {...profile,preferences:{...profile.preferences,colorSeason:'True Spring'}};
 return profile;
}

type Page = 'studio' | 'wardrobe' | 'saved' | 'style' | 'aura' | 'settings' | 'about';
const voiceWindow=window as Window & {SpeechRecognition?:VoiceConstructor;webkitSpeechRecognition?:VoiceConstructor};
const Speech=voiceWindow.SpeechRecognition ?? voiceWindow.webkitSpeechRecognition;
const nav = [{id:'studio',label:'Studio',icon:Sparkles},{id:'wardrobe',label:'Wardrobe',icon:Shirt},{id:'style',label:'My Style',icon:SlidersHorizontal},{id:'aura',label:'Style Aura',short:'Aura',icon:Orbit},{id:'about',label:'About',icon:Info}] as const;
const fields: {key: keyof Preferences; label: string}[] = [{key:'styles',label:'Style dimensions & combinations'},{key:'customTags',label:'Custom style tags'},{key:'colors',label:'Colors'},{key:'patterns',label:'Patterns'},{key:'textures',label:'Textures & materials'},{key:'silhouettes',label:'Silhouettes'},{key:'jewelry',label:'Jewelry'},{key:'comfort',label:'Comfort & coverage'},{key:'occasions',label:'Occasions'},{key:'colorSeason',label:'Color season'},{key:'weather',label:'Weather preferences'},{key:'sustainability',label:'Sustainability'}];

function App() {
 useSmoothScroll();
 const navRef = useRef<HTMLElement>(null);
 const [navPill, setNavPill] = useState<{top:number;height:number}|null>(null);
 const [profile, setProfile] = useState<Profile>(() => { try { return loadProfile('my-profile'); } catch { return initialProfile('my-profile'); } });
 const [loadError, setLoadError] = useState(() => { try { ProfileService.load('my-profile'); return ''; } catch { return 'Could not load stored profile. Changes are disabled to protect your data.'; } });
 const [page,setPage] = useState<Page>('studio'); useEffect(() => {
  const place = () => {
   const active = navRef.current?.querySelector<HTMLButtonElement>('button.active');
   setNavPill(active ? { top: active.offsetTop, height: active.offsetHeight } : null);
  };
  place();
  window.addEventListener('resize', place);
  return () => window.removeEventListener('resize', place);
 }, [page]);
 const [prompt,setPrompt] = useState(profile.currentOutfit?.prompt ?? ''); const [outfit,setOutfit] = useState<Outfit | undefined>(profile.currentOutfit); const [original,setOriginal] = useState<Outfit | undefined>(profile.currentOutfit); const [previous,setPrevious] = useState<Outfit>();
 const [tourVisit,setTourVisit] = useState(0);
 const [notification,setNotification] = useState({message:'',id:0});
 const setMessage = (message:string) => setNotification(previous=>({message,id:previous.id+1}));
 const [suggestionRevision,setSuggestionRevision] = useState(0);

  const [requestOpen,setRequestOpen] = useState(false);
  const [impactOpen,setImpactOpen] = useState(false);
  const [materialOpen,setMaterialOpen] = useState(false);
  const [planetOpen,setPlanetOpen] = useState(false);
  const weather = useStudioWeather(profile.id);
   const [explanationOpen,setExplanationOpen] = useState(false);
   const [adminAction,setAdminAction] = useState<{description:string;action:()=>Profile;onSuccess?:()=>void}|null>(null);
 const [listening,setListening] = useState(false); const [interim,setInterim] = useState(''); const [voiceError,setVoiceError] = useState(''); const recognition = useRef<ReturnType<typeof createVoiceInput> | null>(null);
 const recentLooks = useRef<string[]>([]);
 const [query,setQuery] = useState(''); const [color,setColor] = useState('all'); const [section,setSection] = useState('all'); const [sectionSteps,setSectionSteps] = useState<Record<string,number>>({}); const pageSize=useWardrobePageSize(); const [editing,setEditing] = useState<Garment | null>(null);
 const demo = profile.id !== 'test-user';
 const owner = profileNames[profile.id];
 const [styleDraft,setStyleDraft] = useState<Profile['preferences'] | null>(null); const [processingImage,setProcessingImage] = useState(false); const [photoError,setPhotoError] = useState('');
  const editor=useRef<HTMLDialogElement>(null);
  useEffect(()=>{setPhotoError('');},[editing?.id]);
  useEffect(()=>{
   const dialog=editor.current;if(!dialog||!editing)return;
   const resize=()=>dialog.style.setProperty('--editor-height',`${window.visualViewport?.height??window.innerHeight}px`);
   resize();if(!dialog.open)dialog.showModal();window.visualViewport?.addEventListener('resize',resize);
   return ()=>window.visualViewport?.removeEventListener('resize',resize);
  },[editing?.id]);
 const update = (next: Profile, success?: string) => { if (loadError) { setMessage(loadError); return false; } try { ProfileService.save(next); setProfile(next); if (success) setMessage(success); return true; } catch { setMessage('Could not save your changes. Check browser storage availability or space.'); return false; } };
 const showOutfit = (next: Outfit | undefined) => { if (!update({...profile,currentOutfit:next})) return false; setOutfit(next); return true; };
 const stopVoice = () => { recognition.current?.stop(); recognition.current=null; };
 useEffect(() => () => { recognition.current?.dispose(); }, []);
 const go = (next: Page) => { if (next !== page) { stopVoice(); setStyleDraft(null); } setPage(next); };
 const switchProfile = (id: Profile['id']) => { stopVoice(); try { const next = loadProfile(id); if (id !== profile.id) setTourVisit(visit => visit + 1); setProfile(next); recentLooks.current = []; setLoadError(''); setOutfit(next.currentOutfit); setOriginal(next.currentOutfit); setPrevious(undefined); setPrompt(next.currentOutfit?.prompt ?? ''); setEditing(null); setStyleDraft(null); setMessage(`Switched to ${profileNames[id]}.`); } catch { setMessage('Could not load that profile. Your current profile remains active.'); } };
 const speak = () => {
   if(listening){stopVoice();return;}
   setVoiceError('');
   if(!Speech){setVoiceError('Live voice input is not supported in this browser. Use the microphone on your mobile keyboard or type your request.');return;}
   recognition.current?.dispose();
   let dictated='';
   recognition.current=createVoiceInput(Speech,{onFinal:text=>{dictated=`${dictated}${dictated?' ':''}${text}`.slice(0,2000);setPrompt(dictated);},onInterim:text=>{if(text)setPrompt(dictated);setInterim(text);},onListening:setListening,onError:setVoiceError},navigator.language||'en-US');
   recognition.current.start();
  };
 const recommendationProfile = () => ({...profile, history:[...recentLooks.current, ...profile.history]});
 const rememberLook = (look: Outfit) => { recentLooks.current = [look.items.join('|'), ...recentLooks.current].slice(0, 12); setSuggestionRevision(revision=>revision+1); };
 const showScore = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.parentElement?.scrollIntoView({behavior: 'smooth', block: 'center'}));
 const generate = () => { const request=`${prompt}${prompt&&interim?' ':''}${interim}`.slice(0,2000); stopVoice(); const result=generateStudioLook(recommendationProfile(),request,weather.context); if (!result.outfit) { setMessage(result.error || 'Could not create an outfit.'); return; } if (!showOutfit(result.outfit)) return; setOriginal(result.outfit); setPrevious(undefined); rememberLook(result.outfit); setRequestOpen(false); setPage('studio'); setMessage('Your outfit is ready. Swipe a piece to make it yours.'); requestAnimationFrame(()=>document.querySelector('.studio-unified')?.scrollIntoView?.({behavior:'smooth',block:'start'})); };
 const replace = (category: Category, direction: -1 | 1) => { if (!outfit) return; const result=cycleStudioPiece(recommendationProfile(),prompt,outfit,category,direction,weather.context); if (!result.outfit) { setMessage(result.error || 'Could not replace this piece.'); return; } if (!showOutfit(result.outfit)) return; setPrevious(outfit); rememberLook(result.outfit); setMessage(''); };
 const saveOutfit = () => { if (!outfit) return; if (profile.saved.some(o=>sameCombination(o,outfit))) { setMessage('This combination is already saved.'); return; } if (update({...profile,saved:[{...outfit},...profile.saved],history:[outfit.items.join('|'),...profile.history].slice(0,30)},'Outfit saved. Find it in Wardrobe under Saved looks.')) setSuggestionRevision(revision=>revision+1); };
 const executeAction = (action:()=>Profile, onSuccess?:()=>void) => { const next=action(); const current=next.currentOutfit; const keepPreview=current && current.items.every(id=>next.wardrobe.some(g=>g.id===id)); if(update({...next,currentOutfit:keepPreview?current:undefined},'Done. Your changes were saved.')){onSuccess?.();if(editing&&!next.wardrobe.some(g=>g.id===editing.id))setEditing(null);if(!keepPreview){setOutfit(undefined);setOriginal(undefined);setPrevious(undefined);}} else if(editing) setPhotoError('Could not save this piece. Check browser storage availability or space.'); };
  const confirmAction = (description:string,action:()=>Profile,needsAdmin=true,onSuccess?:()=>void) => { stopVoice();if(needsAdmin){setAdminAction({description,action,onSuccess});return;}if(window.confirm(`${description}\n\nThis only affects ${owner}. Continue?`))executeAction(action,onSuccess); };
 const items = outfit?.items.map(id=>profile.wardrobe.find(g=>g.id===id)).filter((g): g is Garment=>!!g) || [];
 const options = useMemo(()=>outfit ? {top:studioPieceOptions(profile,prompt,outfit,'top',weather.context),bottom:studioPieceOptions(profile,prompt,outfit,'bottom',weather.context),shoes:studioPieceOptions(profile,prompt,outfit,'shoes',weather.context)} : undefined,[profile,prompt,outfit,weather.context.weather,weather.context.localTime?.daypart]);
 const examples = useMemo(()=>promptSuggestions(profile,outfit?.items ?? [],suggestionRevision,weather.context.weather),[profile,outfit,suggestionRevision,weather.context.weather]);
 const alreadySaved = !!outfit && profile.saved.some(saved=>sameCombination(saved,outfit));
 const rateOutfit=(rating:1|-1)=>{if(!outfit)return;const message=rating===1?'Look loved. Your feedback has been saved.':'Combination marked as not a match. Its pieces remain available.';const rated={...outfit,liked:rating===1};if(update({...OutfitFeedbackService.rate(profile,outfit,rating),currentOutfit:rated},profile.preferences.learning?message:`${message} Turn on recommendation learning in My Style to use this feedback.`)){setOutfit(rated);setSuggestionRevision(revision=>revision+1);}};
 const colors=availableColors(profile.wardrobe.map(g=>g.color));
  const activeColor=colors.some(c=>c.id===color)?color:'all';
  const wardrobeSections=groupWardrobe(profile.wardrobe.filter(g=>(activeColor==='all'||colorFamilies(g.color).includes(activeColor)) && `${g.name} ${g.color} ${g.styles.join(' ')}`.toLowerCase().includes(query.toLowerCase())));
  const activeSection=wardrobeSections.some(group=>group.id===section)?section:'all';
 const filtering=query.trim()!=='' || activeColor!=='all';
 const showMore=(id:string,all:boolean)=>setSectionSteps(steps=>({...steps,[id]:all?0:(steps[id]??0)+1}));
 const blankGarment = (): Garment => ({id:crypto.randomUUID(),name:'',category:'top',image:'',color:'',pattern:'solid',texture:'',styles:[],seasons:[],occasions:[],warmth:'unknown',material:'',silhouette:'',notes:'',currency:'USD',wears:0,sample:false,favorite:false});
 const uploadImage = async (file: File) => {
   const id=editing!.id, automatic=profile.id==='test-user';
   const apply=(image:string,illustration?:string)=>setEditing(current=>current && current.id===id ? {...current,image,illustration} : current);
   setPhotoError(''); setProcessingImage(true);
   try {
    const image=await prepareGarmentPhoto(file);
    if (!automatic) { apply(image); return; }
    try { const result=await processGarmentPhoto(await (await fetch(image)).blob()); apply(result.image,result.illustration); }
    catch (error) { console.error('Could not cut out the garment photo', error); apply(image); setPhotoError('Could not cut out this photo. The prepared original is ready to save instead.'); }
   } catch (error) { setPhotoError(error instanceof Error ? error.message : 'Could not prepare this photo. Choose another image.'); }
   finally { setProcessingImage(false); }
  };
 const saveGarment = (event: FormEvent<HTMLFormElement>) => {
   event.preventDefault(); if (!editing) return;
   const original=profile.wardrobe.find(g=>g.id===editing.id);
   if (profile.id==='my-profile' && !original) { setMessage('New pieces in Alison’s demo wardrobe are maintained by the site admin.'); return; }
   const candidate={...asTop(editing),materialSource:original && original.material!==editing.material?undefined:editing.materialSource,demoPrice:editing.demoPrice && (!original || (original.price===editing.price && original.currency===editing.currency))};
   if(original && (original.name!==candidate.name || original.category!==candidate.category || original.silhouette!==candidate.silhouette)) candidate.priceSource=undefined;
   const saved=profile.id==='test-user' ? {...demoPurchasePrices([candidate],profile.id)[0],...(original && original.price!==undefined && editing.price===undefined?{price:undefined,demoPrice:false}:{}),...(original?.material && !editing.material.trim()?{material:'',materialSource:undefined}:{})} : candidate;
   const next={...profile,wardrobe:original?profile.wardrobe.map(g=>g.id===saved.id?saved:g):[...profile.wardrobe,saved]};
   if(demo) { confirmAction(`${original?'Save changes to':'Add'} “${saved.name}” in the demo wardrobe.`,()=>next, true, ()=>setEditing(null)); return; }
     if(update(next,'Garment saved.')) setEditing(null); else setPhotoError('Could not save this piece. Check browser storage availability or space.');
  };
 const image = (g: Garment) => g.image ? <img src={garmentArtwork(g)} alt={g.name} onError={event=>{const img=event.currentTarget,tries=Number(img.dataset.retry??0),src=garmentArtwork(g);if(src.startsWith('/')&&tries<2){img.dataset.retry=String(tries+1);img.src=`${src}?retry=${tries+1}`;}}}/> : <div className="no-image">No image added</div>;
 const promptBox = <div className="prompt-box"><label htmlFor="prompt">What do you feel like wearing?</label><textarea id="prompt" aria-describedby="voice-status" value={`${prompt}${prompt&&interim?' ':''}${interim}`.slice(0,2000)} maxLength={2000} onChange={e=>{stopVoice();setPrompt(e.target.value);}} placeholder="Describe your plans, mood, or a piece you love..."/><div className="prompt-actions"><button className="secondary" type="button" onClick={speak} aria-pressed={listening}><Mic size={18}/>{listening ? 'Stop listening' : 'Speak'}</button><StudioGenerateButton primary onGenerate={generate}/></div><p id="voice-status" className="hint" role={voiceError?'alert':listening?'status':undefined}>{voiceError || (listening ? 'Dictating a new request. Stops after 5 seconds without speech.' : 'Describe weather, temperature or time of day to override live context, e.g. rainy at 54°F tomorrow morning. Voice processing varies by browser; no audio is stored.')}</p></div>;
 return <div className="app"><CursorInteractions avatarStyle={auraWheelStyle(profile)}/><Welcome key={tourVisit} demo={demo} onStart={go}/>{adminAction&&<AdminConfirm description={adminAction.description} profile={owner} onCancel={()=>setAdminAction(null)} onApprove={()=>{executeAction(adminAction.action,adminAction.onSuccess);setAdminAction(null);}}/>}<AppUpdate/>{notification.message && <Notification key={notification.id} message={notification.message} onDismiss={()=>setMessage('')}/>}<a className="skip" href="#main">Skip to content</a><aside className="sidebar"><Brand onClick={()=>go('studio')}/><nav ref={navRef} aria-label="Primary navigation">{nav.map(n=><button key={n.id} className={(page===n.id||(n.id==='wardrobe'&&page==='saved'))?'active':''} onClick={()=>go(n.id)} aria-current={(page===n.id||(n.id==='wardrobe'&&page==='saved'))?'page':undefined}><n.icon size={19}/><span>{n.label}</span></button>)}{navPill && <span className="nav-pill" aria-hidden="true" style={{transform:`translateY(${navPill.top}px)`,height:navPill.height}}/>}</nav><div className="sidebar-bottom"><button onClick={()=>go('settings')}><Settings size={19}/> Settings</button><p>More outfits. Less waste.<br/>Smarter spending.</p></div></aside><main id="main" tabIndex={-1}><header className="topbar"><span>YOUR VISUAL WARDROBE & PERSONAL STYLIST</span><Brand mobile onClick={()=>go('studio')}/><div className="topbar-actions"><label className="profile-picker"><span className="sr-only">Active profile</span><select value={profile.id} onChange={e=>{ if (e.target.value in profileNames) switchProfile(e.target.value as Profile['id']); }}>{profileOptions.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><button className="aura-shortcut" type="button" aria-label="Open your style aura" title="Style aura" onClick={()=>go('aura')}><span aria-hidden="true" style={auraWheelStyle(profile)}/></button><Help onOpen={stopVoice} onTour={()=>setTourVisit(visit=>visit+1)} onAbout={()=>go('about')}/></div></header><div key={page} className={`content ${page==='studio'?'look-content':''}`} data-page={page}>{loadError && <div role="alert" className="notice">{loadError}</div>}
 {page==='studio' && <><div className="eyebrow">YOUR PERSONAL OUTFIT STUDIO</div><h1>Let’s get dressed<span className="accent">.</span></h1><p className="lead">Tell us what’s on your mind and start with what you own.</p><WeatherStatus state={weather}/><div className={`outfit-request ${outfit && !requestOpen?'is-collapsed':''}`}>{outfit && <button className="request-toggle" type="button" aria-expanded={requestOpen} aria-controls="request-body" onClick={()=>setRequestOpen(open=>!open)}>{requestOpen?'Hide outfit request':'Edit outfit request'}<ChevronDown size={16} aria-hidden="true"/></button>}<div id="request-body" className="request-body">{promptBox}<section className="examples" aria-label="Prompt inspiration"><div className="examples-heading"><span>TRY ASKING</span><button className="refresh-prompts" type="button" onClick={()=>setSuggestionRevision(revision=>revision+1)}><RotateCw size={15} aria-hidden="true"/>Refresh ideas</button></div><div className="example-chips">{examples.map(e=><button key={e} type="button" onClick={()=>{stopVoice();setPrompt(e);}}>{e}</button>)}</div></section></div></div></>}
 {page==='studio' && outfit && items.length===3 && <section className="result"><div className="section-heading"><div><div className="eyebrow">A LOOK FOR YOU</div><h2>Your outfit</h2></div></div><div className="studio-layout"><div className="studio-unified">{outfit.prompt.trim() && <p className="studio-request"><span>You asked</span>“{outfit.prompt.trim()}”</p>}<div className="studio-unified-heading"><p>MIX &amp; MATCH</p><StudioGenerateButton onGenerate={generate}/></div><StudioDoll persona={profile.id==='my-profile'?'petite':undefined} items={[items[0],items[1],items[2]]} options={{top:options?.top??[],bottom:options?.bottom??[],shoes:options?.shoes??[]}} onChange={replace} onFavorite={g=>update({...profile,wardrobe:profile.wardrobe.map(x=>x.id===g.id?{...x,favorite:!x.favorite}:x)},g.favorite?'Removed from favorites.':'Added to favorites.')} badges={<ScoreBadges items={items} onCost={()=>{setImpactOpen(true);showScore('cost-content');}} onMaterial={()=>{setMaterialOpen(true);showScore('material-content');}} onPlanet={()=>{setPlanetOpen(true);showScore('planet-content');}}/>}/></div><div className="studio-side"><section className="outfit-actions" aria-label="Outfit actions"><div className="outfit-primary-actions"><button className="secondary dock-generate" type="button" onClick={generate}><Sparkles size={18} aria-hidden="true"/>Generate</button><button className="primary" type="button" disabled={alreadySaved} onClick={saveOutfit}>{alreadySaved ? <Check size={18} aria-hidden="true"/> : <Bookmark size={18} aria-hidden="true"/>}{alreadySaved ? 'Saved' : 'Save outfit'}</button><button className="secondary" type="button" onClick={()=>{if(update(WearHistoryService.log(profile,outfit),'Wear logged. Your wear counts and cost per wear are updated.')) setSuggestionRevision(revision=>revision+1);}}><CheckCheck size={18} aria-hidden="true"/>I wore this</button></div><LookFeedback liked={outfit.liked} onRate={rateOutfit} canUndo={!!previous} canRestore={!!original&&original.items.join('|')!==outfit.items.join('|')} onUndo={()=>{if(!previous||!showOutfit(previous))return;rememberLook(previous);setPrevious(undefined);setMessage('Last piece change undone.');}} onRestore={()=>{if(!original||!showOutfit(original))return;rememberLook(original);setPrevious(undefined);setMessage('Starting look restored.');}} onClear={()=>confirmAction('Clear the current preview. Saved outfits, wardrobe pieces and wears are preserved.',()=>({...profile,currentOutfit:undefined}),!demo)}/></section><OutfitCostSummary items={items} expanded={impactOpen} onToggle={()=>setImpactOpen(open=>!open)}/><StudioMaterialSummary items={items} expanded={materialOpen} onToggle={()=>setMaterialOpen(open=>!open)}/><PlanetImpactSummary items={items} expanded={planetOpen} onToggle={()=>setPlanetOpen(open=>!open)}/><div className="outfit-explanation"><button className="explanation-toggle" type="button" aria-expanded={explanationOpen} aria-controls="explanation-body" onClick={()=>setExplanationOpen(open=>!open)}><span aria-hidden="true">{explanationOpen?'−':'+'}</span> Why this look</button><ul id="explanation-body" hidden={!explanationOpen}>{outfit.explanation.split(/(?<=\.)\s+/).map((sentence,index)=><li key={index}>{sentence}</li>)}</ul></div></div></div></section>}
 {(page==='wardrobe'||page==='saved') && <div className="closet-tabs" role="group" aria-label="Wardrobe views">{([['wardrobe','Pieces',Shirt,profile.wardrobe.length],['saved','Saved looks',Heart,profile.saved.length]] as const).map(([id,label,Icon,count])=><button key={id} type="button" aria-pressed={page===id} onClick={()=>go(id)}><Icon size={17} aria-hidden="true"/>{label}<span>{count}</span></button>)}</div>}
  {page==='wardrobe' && <><WardrobeFilters owner={owner} demo={demo} allowAdd={profile.id!=='my-profile'} query={query} onQueryChange={setQuery} sections={wardrobeSections} activeSection={activeSection} onSectionChange={setSection} colors={colors} activeColor={activeColor} onColorChange={setColor} onClear={()=>{setQuery('');setSection('all');setColor('all');}} onAdd={()=>setEditing(blankGarment())}/>{profile.wardrobe.length===0 && profile.id!=='my-profile' && <div className="empty"><h2>Your wardrobe starts here.</h2><p>Add your own pieces, or load a separate demo collection to explore.</p><button className="secondary" onClick={()=>confirmAction(`Load ${demoWardrobe().length} sample pieces into your empty wardrobe. Existing profile preferences are preserved.`,()=>({...profile,wardrobe:demoPurchasePrices(demoWardrobe(),profile.id),demoPricingVersion:5}),false)}>Load demo wardrobe</button></div>}{profile.wardrobe.length===0 && profile.id==='my-profile' && <div className="empty"><h2>No pieces in this wardrobe.</h2><p>The demo collection can be restored in Settings.</p></div>}{profile.wardrobe.length>0 && wardrobeSections.length===0 && <p role="status">No pieces match your search and filters.</p>}<div className="wardrobe-sections">{wardrobeSections.filter(group=>activeSection==='all'||group.id===activeSection).map(group=>{const count=group.items.length,shown=filtering||activeSection!=='all'?count:pageSize*((sectionSteps[group.id]??0)+1),all=shown>=count;return <section className="wardrobe-group" key={group.id} aria-labelledby={`wardrobe-${group.id}`}><header className="wardrobe-group-heading"><h2 id={`wardrobe-${group.id}`}>{group.label}</h2><span>{count} {count===1?'piece':'pieces'}</span></header><div className="wardrobe-grid" id={`wardrobe-${group.id}-pieces`}>{group.items.slice(0,shown).map(g=><article className="garment" key={g.id}><div className="image">{image(g)}</div><div className="eyebrow">{g.category} · {g.color}</div><h3>{g.name}</h3><GarmentCost item={g}/><div className="actions"><button className="text-button" onClick={()=>setEditing({...g})}>View / edit</button><button className="text-button" onClick={()=>update({...profile,wardrobe:profile.wardrobe.map(x=>x.id===g.id?{...x,favorite:!x.favorite}:x)},g.favorite?'Removed from favorites.':'Added to favorites.')}><Heart size={16} aria-hidden="true" fill={g.favorite?'currentColor':'none'}/>{g.favorite?'Favorited':'Favorite'}</button></div></article>)}</div>{!filtering && activeSection==='all' && count>pageSize && <button type="button" className="see-more" aria-expanded={all} aria-controls={`wardrobe-${group.id}-pieces`} onClick={()=>showMore(group.id,all)}>{all?'See less':'See more'}<span className="sr-only"> {group.label}</span><ChevronDown size={16} aria-hidden="true"/></button>}</section>;})}</div></>}
 {page==='saved' && <><div className="eyebrow">YOUR PERSONAL ARCHIVE</div><h1>Saved outfits<span className="accent">.</span></h1><p className="lead">Keep the combinations you want to come back to.</p>{!profile.saved.length && <div className="empty"><h2>No saved looks yet.</h2><p>Create an outfit in the studio and save it here.</p><button className="primary" onClick={()=>go('studio')}>Visit outfit studio</button></div>}{profile.saved.length>0 && <SavedLooks profile={profile} onOpen={o=>{if (!showOutfit(o)) return;setOriginal(o);setPrevious(undefined);setPrompt(o.prompt);rememberLook(o);go('studio');}} onFavorite={o=>update({...profile,saved:profile.saved.map(x=>x.id===o.id?{...x,favorite:!x.favorite}:x)},o.favorite?'Outfit removed from favorites.':'Outfit added to favorites.')} onRemove={o=>confirmAction('Remove this saved outfit. Your wardrobe and wear history are preserved.',()=>({...profile,saved:profile.saved.filter(x=>x.id!==o.id)}),!demo)}/>}</>}
 {page==='style' && <><div className="eyebrow">MAKE IT YOURS</div><h1>My style<span className="accent">.</span></h1><p className="lead">A few favorites. A little personality. Less typing.</p><StylePreferences key={profile.id} owner={owner} locked={demo} preferences={styleDraft ?? profile.preferences} onChange={preferences=>demo?setStyleDraft(preferences):update({...profile,preferences})} onSave={()=>{if(!demo){update(profile,'Style preferences saved. Your next outfit will use your updated choices.');return;}if(!styleDraft){setMessage('No changes to save.');return;}confirmAction(`Save changes to ${owner}’s style preferences.`,()=>{setStyleDraft(null);return {...profile,preferences:styleDraft};});}}/></>}
 {page==='aura' && <StyleAura key={profile.id} profile={profile} onStyle={()=>go('style')} onWardrobe={()=>go('wardrobe')} onStudio={()=>go('studio')}/>}
 {page==='settings' && <><div className="eyebrow">YOUR SPACE, YOUR CHOICES</div><h1>Settings<span className="accent">.</span></h1><p className="lead settings-lead">Your preferences, your privacy, your way.</p><SettingsLayout><SettingsGroup icon={UserRound} title="Profile & testing" hint="Switch profiles and read sample data notes"><label>Active profile <select value={profile.id} onChange={e=>switchProfile(e.target.value as Profile['id'])}>{profileOptions.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><p>Profiles are stored separately on this browser and never synchronized.</p><p>Sample purchase prices use linked Aritzia, DSW, Franco Sarto and Steve Madden source amounts in the sample profiles. They are editable inputs, not verified spending. Unknown prices remain blank, and no wear history is invented.</p>{profile.id==='test-user' && <p>Test User retailer defaults: Levi's jeans; Franco Sarto boots and loafers; Steve Madden ballet flats, espadrilles and Mary Janes; Adidas sneakers. Newly added pieces use these sources when their purchase price is blank. Entered prices are preserved.</p>}</SettingsGroup><SettingsGroup icon={ThumbsUp} title="Recommendation learning" hint="How likes shape your suggestions"><p>Every profile starts from the same color, print, shape and fabric guidelines. Likes, saved looks and logged wears teach your taste locally. Not a match down-ranks the combination, not its individual pieces. Feedback only affects recommendations when learning is enabled; explicit requests remain mandatory.</p><p>{Object.keys(profile.feedback).length} garments have feedback.</p><button className="secondary" onClick={()=>confirmAction('Clear locally learned feedback. Your preferences, wardrobe and saved outfits are preserved.',()=>({...profile,feedback:{},outfitFeedback:{},history:[]}))}>Clear learning</button></SettingsGroup><WeatherSettings key={profile.id} state={weather}/><SettingsGroup icon={RotateCcw} title="Data & reset" hint="Clear or restore parts of this profile"><p>Each reset or delete applies only to the active profile and requires the admin password. Approval is checked online for each action; passwords are not stored in your wardrobe.</p><ResetPicker key={profile.id} options={[{group:'Preferences',label:'Reset all preferences',run:()=>confirmAction('Reset all preferences. Wardrobe, outfits and wear history are preserved.',()=>({...profile,preferences:emptyPreferences()}))},...fields.map(f=>({group:'Preferences',label:`Reset ${f.label}`,run:()=>confirmAction(`Clear ${f.label}. Other preferences and wardrobe data are preserved.`,()=>({...profile,preferences:{...profile.preferences,[f.key]:''}}))})),{group:'Wardrobe and history',label:'Clear wardrobe',run:()=>confirmAction('Clear all wardrobe pieces. Saved outfits and wear history are preserved but may refer to removed pieces.',()=>({...profile,wardrobe:[]}))},{group:'Wardrobe and history',label:'Clear saved outfits',run:()=>confirmAction('Clear saved outfits. Your wardrobe and wear history are preserved.',()=>({...profile,saved:[]}))},{group:'Wardrobe and history',label:'Clear favorites',run:()=>confirmAction('Clear garment and outfit favorites. The items themselves are preserved.',()=>({...profile,wardrobe:profile.wardrobe.map(g=>({...g,favorite:false})),saved:profile.saved.map(o=>({...o,favorite:false}))}))},{group:'Wardrobe and history',label:'Clear wear history',run:()=>confirmAction('Clear wear history and reset all wear counts. Purchase prices are preserved.',()=>({...profile,wears:[],wardrobe:profile.wardrobe.map(g=>({...g,wears:0}))}))},{group:'Wardrobe and history',label:'Clear purchase data',run:()=>confirmAction('Clear purchase prices. Wear history is preserved.',()=>({...profile,wardrobe:profile.wardrobe.map(g=>({...g,price:undefined,demoPrice:false}))}))},{group:'Start over',label:'Reset entire profile',run:()=>confirmAction('Reset this entire profile to its initial state. All changes to this profile will be lost.',()=>initialProfile(profile.id))}]}/></SettingsGroup><SettingsGroup icon={CalendarDays} title="Wear history" hint="Looks you have logged"><WearHistory key={profile.id} profile={profile} onRemove={wear=>confirmAction('Remove this wear log and decrement its garment counts where possible.',()=>WearHistoryService.remove(profile,wear.id))}/></SettingsGroup><SettingsGroup icon={Lock} title="Privacy & storage" hint="Where your data lives"><p>Data stays in this browser’s local storage; clearing browser data can remove it. There is no account or cloud sync. Browser speech recognition may use platform services and may require connectivity. Miss Match does not store audio.</p><button className="text-button" onClick={()=>go('about')}>About Miss Match →</button></SettingsGroup></SettingsLayout></>}
 {page==='about'&&<About onWardrobe={()=>go('wardrobe')} onStyle={()=>go('style')}/>}
 </div></main><nav className="mobile-nav" aria-label="Primary navigation">{nav.map(n=><button key={n.id} onClick={()=>go(n.id)} className={(page===n.id||(n.id==='wardrobe'&&page==='saved'))?'active':''} aria-current={(page===n.id||(n.id==='wardrobe'&&page==='saved'))?'page':undefined}><n.icon size={23} aria-hidden="true"/><span>{'short' in n?n.short:n.label}</span></button>)}<button onClick={()=>go('settings')} aria-current={page==='settings'?'page':undefined}><Settings size={23} aria-hidden="true"/><span>Settings</span></button></nav>
 {editing && <dialog ref={editor} className="garment-editor" aria-labelledby="edit-title" onCancel={()=>setEditing(null)}><form onSubmit={saveGarment}><div className="section-heading garment-editor-header"><h2 id="edit-title">{profile.wardrobe.some(g=>g.id===editing.id)?'Edit piece':'Add a piece'}</h2><button type="button" className="icon-button" onClick={()=>setEditing(null)} aria-label="Close"><X/></button></div><GarmentEditorBody item={editing} onChange={setEditing} busy={processingImage} error={photoError} onPhoto={file=>void uploadImage(file)}/><div className="actions garment-editor-actions"><button className="primary" type="submit" disabled={processingImage}>Save piece</button><button className="secondary" type="button" onClick={()=>setEditing(null)}>Cancel</button>{profile.wardrobe.some(g=>g.id===editing.id) && <button className="secondary" type="button" onClick={()=>{ confirmAction('Delete this garment. Saved outfits and wear history may reference the removed piece.',()=>({...profile,wardrobe:profile.wardrobe.filter(g=>g.id!==editing.id)})); }}>Delete piece</button>}</div></form></dialog>}
 </div>;
}
// Two rows of cards, matching the grid's column breakpoints in style.css.
function useWardrobePageSize(){
 const read=()=>typeof window==='undefined'||!window.matchMedia?8:window.matchMedia('(max-width: 767px)').matches?4:window.matchMedia('(max-width: 1024px)').matches?6:8;
 const [size,setSize]=useState(read);
 useEffect(()=>{const update=()=>setSize(read());window.addEventListener('resize',update);return()=>window.removeEventListener('resize',update);},[]);
 return size;
}
export default App;
