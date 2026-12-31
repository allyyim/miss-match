import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import type { Preferences } from './model';
import { createVoiceInput, type VoiceConstructor } from './voiceInput';
import { applyStyleSuggestions, interpretStyle, prepareStyleModel, styleFields, styleModelAvailability, type StyleField, type StyleSuggestions } from './styleInterpretation';
import { createLocalStyleModel } from './localStyleModel';

export function StyleVoice({preferences, onChange, choices}: {preferences: Preferences; onChange: (value: Preferences) => void; choices: {key:StyleField; options:string[]}[]}) {
 const [text, setText] = useState('');
 const [interim, setInterim] = useState('');
 const [listening, setListening] = useState(false);
 const [busy, setBusy] = useState(false);
 const [message, setMessage] = useState('');
 const [suggestions, setSuggestions] = useState<StyleSuggestions>();
 const [availability, setAvailability] = useState('checking');
 const [localReady, setLocalReady] = useState(false);
 const [localResult, setLocalResult] = useState(false);
 const [selected, setSelected] = useState<StyleSuggestions>({});
 const local = useRef<ReturnType<typeof createLocalStyleModel>>();
 const textRef = useRef('');
 const preferencesRef = useRef(preferences);
 preferencesRef.current = preferences;
 const mounted = useRef(true);
 const voice = useRef<ReturnType<typeof createVoiceInput>>();
 useEffect(() => {
  mounted.current = true;
  void styleModelAvailability().then(value => {if (mounted.current) setAvailability(value);}).catch(() => {if (mounted.current) setAvailability('error');});
  return () => { mounted.current = false; voice.current?.dispose(); local.current?.dispose(); local.current=undefined; };
 }, []);
 const setupLocal = async () => {
  setBusy(true); setMessage('Downloading and preparing the free model. This may take several minutes.');
  try {
   local.current ??= createLocalStyleModel();
   await local.current.prepare(() => {if (mounted.current) setMessage('Downloading model files. Please keep this page open.');});
   if (mounted.current) {setLocalReady(true); setMessage('The free on-device model is ready.');}
  } catch (error) {
   local.current?.dispose(); local.current=undefined;
   if (mounted.current) setMessage(error instanceof Error ? `Model setup failed: ${error.message}` : 'Model setup failed. Try again or choose preferences below.');
  } finally {if (mounted.current) setBusy(false);}
 };
 const setup = async () => {
  setBusy(true); setMessage('Preparing the on-device model. This may take a while.');
  try {
   await prepareStyleModel(progress => {if (mounted.current) setMessage(`Downloading the on-device model: ${Math.round(progress * 100)}%.`);});
   if (mounted.current) {setAvailability('available'); setMessage('The on-device model is ready. Describe your style or analyze your existing description.');}
  } catch (error) {
   if (mounted.current) setMessage(error instanceof Error ? `Model setup failed: ${error.message}` : 'Model setup failed. Try again or enter your preferences manually.');
  } finally {if (mounted.current) setBusy(false);}
 };
 const analyze = async (value: string) => {
  if (!value.trim()) { setMessage('No speech was captured. Try again or type your description.'); return; }
  setBusy(true); setSuggestions(undefined); setSelected({}); setMessage('Finding your preferences on this device…');
  try {
   const useLocal = localReady && local.current;
   const result = useLocal ? await useLocal.interpret(value, choices) : await interpretStyle(value);
   if (!mounted.current) return;
   setSuggestions(result); setLocalResult(!!useLocal);
   if (Object.values(result).some(values => values.length)) {
    if (useLocal) setMessage('Select only the suggestions you want to add. The model can misunderstand dislikes.');
    else {onChange(applyStyleSuggestions(preferencesRef.current, result)); setMessage('Preferences added to the categories below. Review and adjust them as needed.');}
   } else setMessage('No preferences were found. Edit your description or choose them below.');
  } catch (error) {
   if (localReady) {local.current?.dispose(); local.current=undefined; if (mounted.current) setLocalReady(false);}
   if (mounted.current) setMessage(error instanceof Error ? error.message : 'Style interpretation failed. Try again or choose your preferences manually.');
   try {
    const currentAvailability = await styleModelAvailability();
    if (mounted.current) setAvailability(currentAvailability);
   } catch {
    if (mounted.current) setAvailability('error');
   }
  } finally { if (mounted.current) setBusy(false); }
 };
 const start = () => {
  const speechWindow = window as Window & {SpeechRecognition?: VoiceConstructor; webkitSpeechRecognition?: VoiceConstructor};
  const Speech = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
  if (!Speech) { setMessage('Speech recognition is unavailable in this browser. Use your keyboard microphone or type below.'); return; }
  voice.current?.dispose(); setInterim(''); setSuggestions(undefined); setMessage('Listening. Recording stops after five seconds of silence.');
  let failed = false, spoken = false;
  voice.current = createVoiceInput(Speech, {
   onFinal: part => { spoken = true; textRef.current = `${textRef.current}${textRef.current ? ' ' : ''}${part}`.slice(0, 2000); setText(textRef.current); },
   onInterim: setInterim,
   onListening: value => { setListening(value); if (!value) queueMicrotask(() => { if (!mounted.current || failed) return; if (spoken) void analyze(textRef.current); else setMessage('No speech was captured. Try again or type your description.'); }); },
   onError: error => { failed = true; setMessage(error); }
  }, navigator.language || 'en-US');
  voice.current.start();
 };
 return <section className="style-voice" aria-labelledby="style-voice-heading">
  <div className="style-voice-collage" aria-hidden="true">
   <div className="style-voice-paper style-voice-paper-one"><img src="/images/wardrobe/tops/pink-ruffle-tank/cutout.png" alt="" loading="lazy" decoding="async"/></div>
   <div className="style-voice-paper style-voice-paper-two"><img src="/images/wardrobe/bottoms/blue-jeans/cutout.png" alt="" loading="lazy" decoding="async"/></div>
   <div className="style-voice-paper style-voice-paper-three"><img src="/images/wardrobe/shoes/brown-mary-janes/cutout.png" alt="" loading="lazy" decoding="async"/></div>
   <span className="style-voice-collage-note">a little style study</span>
  </div>
  <div className="style-voice-content">
  <div className="style-voice-heading"><span className="style-voice-icon"><Mic size={20} aria-hidden="true"/></span><div><span className="style-voice-kicker">YOUR WORDS, YOUR WAY</span><h2 id="style-voice-heading">Tell us about your style</h2></div></div>
  <p>Speak about the colors, moods, fabrics or fits you love. A compatible on-device model can add the preferences it finds to the categories below.</p>
  {(availability === 'downloadable' || availability === 'downloading') && <button type="button" className="secondary" onClick={() => void setup()} disabled={busy || listening}>Set up on-device interpretation</button>}
  {availability !== 'available' && availability !== 'checking' && !localReady && <div><p>Use the free on-device model to suggest choices below. The first download is about 120 MB, needs internet and device storage, and may not work on every phone. Model files come from Hugging Face and runtime files from jsDelivr; your description stays on your device.</p><button type="button" className="secondary" onClick={() => void setupLocal()} disabled={busy || listening}>Set up free on-device model</button></div>}
  {localReady && <p>The free model is ready on this device. It suggests existing choices; add other details manually below.</p>}
  <button type="button" className="secondary" onClick={listening ? () => voice.current?.stop() : start} disabled={busy} aria-pressed={listening}>{listening ? <Square size={17} aria-hidden="true"/> : <Mic size={17} aria-hidden="true"/>}{listening ? 'Stop listening' : 'Describe my style'}</button>
  <p className="style-voice-privacy">Speech recognition depends on your browser and may use its online service. Text interpretation runs on your device; miss match does not store audio.</p>
  <label htmlFor="style-description">Your description</label>
  <textarea id="style-description" value={text + (interim ? `${text ? ' ' : ''}${interim}` : '')} maxLength={2000} disabled={listening || busy} onChange={event => {textRef.current = event.target.value; setText(event.target.value); setSuggestions(undefined);}} placeholder="Describe your style, or use your keyboard microphone."/>
  <button type="button" className="text-button" disabled={listening || busy || !text.trim()} onClick={() => void analyze(text)}>Find preferences in my description</button>
  <p className="style-voice-status" role="status" aria-live="polite">{message}</p>
  {suggestions && Object.values(suggestions).some(values => values.length) && <div className="style-voice-review"><h3>What we found</h3><p>{localResult ? 'Select only what you like. Suggestions can be wrong or include dislikes.' : 'Review and adjust these choices in their categories below. Some appear under More personal details.'}</p>
   {(Object.keys(styleFields) as StyleField[]).map(field => (suggestions[field]?.length ?? 0) > 0 && <div key={field}><strong>{styleFields[field]}</strong><ul>{suggestions[field]?.map(value => <li key={value}>{localResult ? <label><input type="checkbox" checked={selected[field]?.includes(value) ?? false} onChange={event => {const checked=event.currentTarget.checked; setSelected(previous => ({...previous, [field]:checked ? [...(previous[field] ?? []),value] : (previous[field] ?? []).filter(item => item!==value)}));}}/>{value}</label> : value}</li>)}</ul></div>)}
   {localResult && <button type="button" className="primary" disabled={!Object.values(selected).some(values=>values.length)} onClick={() => {onChange(applyStyleSuggestions(preferencesRef.current, selected)); setSuggestions(undefined); setSelected({}); setMessage('Selected preferences added.');}}>Add selected preferences</button>}
  </div>}
  </div>
 </section>;
}
