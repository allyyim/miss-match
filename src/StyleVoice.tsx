import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import type { Preferences } from './model';
import { createVoiceInput, type VoiceConstructor } from './voiceInput';
import { applyStyleSuggestions, interpretStyle, prepareStyleModel, styleFields, styleModelAvailability, type StyleField, type StyleSuggestions } from './styleInterpretation';

export function StyleVoice({preferences, onChange}: {preferences: Preferences; onChange: (value: Preferences) => void}) {
 const [text, setText] = useState('');
 const [interim, setInterim] = useState('');
 const [listening, setListening] = useState(false);
 const [busy, setBusy] = useState(false);
 const [message, setMessage] = useState('');
 const [suggestions, setSuggestions] = useState<StyleSuggestions>();
 const [availability, setAvailability] = useState('checking');
 const textRef = useRef('');
 const preferencesRef = useRef(preferences);
 preferencesRef.current = preferences;
 const mounted = useRef(true);
 const voice = useRef<ReturnType<typeof createVoiceInput>>();
 useEffect(() => {
  mounted.current = true;
  void styleModelAvailability().then(value => {if (mounted.current) setAvailability(value);}).catch(() => {if (mounted.current) setAvailability('error');});
  return () => { mounted.current = false; voice.current?.dispose(); };
 }, []);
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
  setBusy(true); setSuggestions(undefined); setMessage('Finding your preferences on this device…');
  try {
   const result = await interpretStyle(value);
   if (!mounted.current) return;
   setSuggestions(result);
   if (Object.values(result).some(values => values.length)) {
    onChange(applyStyleSuggestions(preferencesRef.current, result));
    setMessage('Preferences added to the categories below. Review and adjust them as needed.');
   } else setMessage('No preferences were found. Edit your description or choose them below.');
  } catch (error) {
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
  <div className="style-voice-heading"><span className="style-voice-icon"><Mic size={20} aria-hidden="true"/></span><div><span className="style-voice-kicker">YOUR WORDS, YOUR WAY</span><h2 id="style-voice-heading">Tell us about your style</h2></div></div>
  <p>Speak about the colors, moods, fabrics or fits you love. A compatible on-device model can add the preferences it finds to the categories below.</p>
  {(availability === 'downloadable' || availability === 'downloading') && <button type="button" className="secondary" onClick={() => void setup()} disabled={busy || listening}>Set up on-device interpretation</button>}
  {availability === 'unavailable' && <p>On-device interpretation is not supported on this browser or device. You can still dictate or type your description and choose your preferences below.</p>}
  {availability === 'error' && <p role="alert">Could not check on-device model availability. Try reloading or choose your preferences below.</p>}
  <button type="button" className="secondary" onClick={listening ? () => voice.current?.stop() : start} disabled={busy} aria-pressed={listening}>{listening ? <Square size={17} aria-hidden="true"/> : <Mic size={17} aria-hidden="true"/>}{listening ? 'Stop listening' : 'Describe my style'}</button>
  <p className="style-voice-privacy">Speech recognition depends on your browser and may use its online service. Your browser’s on-device model interprets the text when available; Miss Match does not store audio.</p>
  <label htmlFor="style-description">Your description</label>
  <textarea id="style-description" value={text + (interim ? `${text ? ' ' : ''}${interim}` : '')} maxLength={2000} disabled={listening || busy} onChange={event => {textRef.current = event.target.value; setText(event.target.value); setSuggestions(undefined);}} placeholder="Describe your style, or use your keyboard microphone."/>
  <button type="button" className="text-button" disabled={listening || busy || !text.trim()} onClick={() => void analyze(text)}>Find preferences in my description</button>
  <p className="style-voice-status" role="status" aria-live="polite">{message}</p>
  {suggestions && Object.values(suggestions).some(values => values.length) && <div className="style-voice-review"><h3>What we found</h3><p>Review and adjust these choices in their categories below. Some appear under More personal details.</p>
   {(Object.keys(styleFields) as StyleField[]).map(field => (suggestions[field]?.length ?? 0) > 0 && <div key={field}><strong>{styleFields[field]}</strong><ul>{suggestions[field]?.map(value => <li key={value}>{value}</li>)}</ul></div>)}
  </div>}
 </section>;
}
