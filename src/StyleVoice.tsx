import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import type { Preferences } from './model';
import { createVoiceInput, type VoiceConstructor } from './voiceInput';
import { applyStyleSuggestions, interpretStyle, styleFields, type StyleField, type StyleSuggestions } from './styleInterpretation';

export function StyleVoice({preferences, onChange}: {preferences: Preferences; onChange: (value: Preferences) => void}) {
 const [text, setText] = useState('');
 const [interim, setInterim] = useState('');
 const [listening, setListening] = useState(false);
 const [busy, setBusy] = useState(false);
 const [message, setMessage] = useState('');
 const [suggestions, setSuggestions] = useState<StyleSuggestions>();
 const textRef = useRef('');
 const mounted = useRef(true);
 const voice = useRef<ReturnType<typeof createVoiceInput>>();
 useEffect(() => { mounted.current = true; return () => { mounted.current = false; voice.current?.dispose(); }; }, []);
 const analyze = async (value: string) => {
  if (!value.trim()) { setMessage('No speech was captured. Try again or type your description.'); return; }
  setBusy(true); setSuggestions(undefined); setMessage('Finding your preferences on this device…');
  try {
   const result = await interpretStyle(value);
   if (!mounted.current) return;
   setSuggestions(result);
   setMessage(Object.values(result).some(values => values.length) ? 'Review the suggestions below before adding them.' : 'No preferences were found. Edit your description or choose them below.');
  } catch (error) {
   if (mounted.current) setMessage(error instanceof Error ? error.message : 'Style interpretation failed. Try again or choose your preferences manually.');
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
 const remove = (field: StyleField, value: string) => setSuggestions(current => current && {...current, [field]: (current[field] ?? []).filter(item => item !== value)});
 return <section className="style-voice" aria-labelledby="style-voice-heading">
  <div className="style-voice-heading"><span className="style-voice-icon"><Mic size={20} aria-hidden="true"/></span><div><span className="style-voice-kicker">YOUR WORDS, YOUR WAY</span><h2 id="style-voice-heading">Tell us about your style</h2></div></div>
  <p>Speak about the colors, moods, fabrics or fits you love. When your browser has an on-device model ready, it can suggest choices for you to review.</p>
  <button type="button" className="secondary" onClick={listening ? () => voice.current?.stop() : start} disabled={busy} aria-pressed={listening}>{listening ? <Square size={17} aria-hidden="true"/> : <Mic size={17} aria-hidden="true"/>}{listening ? 'Stop listening' : 'Describe my style'}</button>
  <p className="style-voice-privacy">Speech recognition depends on your browser and may use its online service. Your browser’s on-device model interprets the text when available; Miss Match does not store audio.</p>
  <label htmlFor="style-description">Your description</label>
  <textarea id="style-description" value={text + (interim ? `${text ? ' ' : ''}${interim}` : '')} maxLength={2000} disabled={listening || busy} onChange={event => {textRef.current = event.target.value; setText(event.target.value); setSuggestions(undefined);}} placeholder="Describe your style, or use your keyboard microphone."/>
  <button type="button" className="text-button" disabled={listening || busy || !text.trim()} onClick={() => void analyze(text)}>Find preferences in my description</button>
  <p className="style-voice-status" role="status" aria-live="polite">{message}</p>
  {suggestions && Object.values(suggestions).some(values => values.length) && <div className="style-voice-review"><h3>Review your suggestions</h3><p>Remove anything that doesn’t feel right. Nothing changes until you add these choices.</p>
   {(Object.keys(styleFields) as StyleField[]).map(field => (suggestions[field]?.length ?? 0) > 0 && <div key={field}><strong>{styleFields[field]}</strong><ul>{suggestions[field]?.map(value => <li key={value}>{value} <button type="button" onClick={() => remove(field, value)} aria-label={`Remove ${value} from ${styleFields[field]}`}>Remove</button></li>)}</ul></div>)}
   <button type="button" className="primary" onClick={() => {onChange(applyStyleSuggestions(preferences, suggestions)); setSuggestions(undefined); setMessage('Suggestions added. Review your choices below.');}}>Add suggested choices</button>
  </div>}
 </section>;
}
