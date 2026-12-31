import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import type { Preferences } from './model';
import { createVoiceInput, type VoiceConstructor } from './voiceInput';
import { applyStyleSuggestions, matchStylePreferences, styleFields, type StyleField, type StyleSuggestions } from './styleInterpretation';

export function StyleVoice({preferences, onChange, choices}: {preferences: Preferences; onChange: (value: Preferences) => void; choices: {key:StyleField; options:string[]}[]}) {
 const [text, setText] = useState('');
 const [interim, setInterim] = useState('');
 const [listening, setListening] = useState(false);
 const [message, setMessage] = useState('');
 const [suggestions, setSuggestions] = useState<StyleSuggestions>();
 const [selected, setSelected] = useState<StyleSuggestions>({});
 const textRef = useRef('');
 const preferencesRef = useRef(preferences);
 preferencesRef.current = preferences;
 const mounted = useRef(true);
 const voice = useRef<ReturnType<typeof createVoiceInput>>();
 useEffect(() => {
  mounted.current = true;
  return () => { mounted.current = false; voice.current?.dispose(); };
 }, []);
 const analyze = (value: string) => {
  if (!value.trim()) { setMessage('No speech was captured. Try again or type your description.'); return; }
  const result = matchStylePreferences(value, choices);
  setSuggestions(result); setSelected({});
  setMessage(Object.values(result).some(values => values.length) ? 'Choose the matches you want to add.' : 'No matching choices found. Try different words or choose them below.');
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
   <div className="style-voice-paper style-voice-paper-one"><img src="/images/wardrobe/tops/white-teddy-tee/cutout.png" alt="" loading="lazy" decoding="async"/></div>
   <div className="style-voice-paper style-voice-paper-two"><img src="/images/wardrobe/bottoms/blue-jeans/cutout.png" alt="" loading="lazy" decoding="async"/></div>
   <div className="style-voice-paper style-voice-paper-three"><img src="/images/wardrobe/shoes/brown-mary-janes/cutout.png" alt="" loading="lazy" decoding="async"/></div>
   <span className="style-voice-collage-note">a little style study</span>
  </div>
  <div className="style-voice-content">
  <div className="style-voice-heading"><span className="style-voice-icon"><Mic size={20} aria-hidden="true"/></span><div><span className="style-voice-kicker">YOUR WORDS, YOUR WAY</span><h2 id="style-voice-heading">Tell us about your style</h2></div></div>
  <p>Speak or type the colors, styles, fabrics and fits you love. We’ll find matching choices for you to review.</p>
  <button type="button" className="secondary" onClick={listening ? () => voice.current?.stop() : start} aria-pressed={listening}>{listening ? <Square size={17} aria-hidden="true"/> : <Mic size={17} aria-hidden="true"/>}{listening ? 'Stop listening' : 'Describe my style'}</button>
  <p className="style-voice-privacy">Matching uses simple rules on your device and needs no model download. Speech recognition depends on your browser and may use its online service; miss match does not store audio.</p>
  <label htmlFor="style-description">Your description</label>
  <textarea id="style-description" value={text + (interim ? `${text ? ' ' : ''}${interim}` : '')} maxLength={2000} disabled={listening} onChange={event => {textRef.current = event.target.value; setText(event.target.value); setSuggestions(undefined); setSelected({});}} placeholder="Describe your style, or use your keyboard microphone."/>
  <button type="button" className="text-button" disabled={listening || !text.trim()} onClick={() => analyze(text)}>Find preferences in my description</button>
  <p className="style-voice-status" role="status" aria-live="polite">{message}</p>
  {suggestions && Object.values(suggestions).some(values => values.length) && <div className="style-voice-review"><h3>What we found</h3><p>Select only what you like. Simple matching can miss context or misunderstand dislikes.</p>
   {(Object.keys(styleFields) as StyleField[]).map(field => (suggestions[field]?.length ?? 0) > 0 && <div key={field}><strong>{styleFields[field]}</strong><ul>{suggestions[field]?.map(value => <li key={value}><label><input type="checkbox" checked={selected[field]?.includes(value) ?? false} onChange={event => {const checked=event.currentTarget.checked; setSelected(previous => ({...previous, [field]:checked ? [...(previous[field] ?? []),value] : (previous[field] ?? []).filter(item => item!==value)}));}}/>{value}</label></li>)}</ul></div>)}
   <button type="button" className="primary" disabled={!Object.values(selected).some(values=>values.length)} onClick={() => {onChange(applyStyleSuggestions(preferencesRef.current, selected)); setSuggestions(undefined); setSelected({}); setMessage('Selected preferences added.');}}>Add selected preferences</button>
  </div>}
  </div>
 </section>;
}
