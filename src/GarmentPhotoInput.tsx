import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';

export function GarmentPhotoInput({onPhoto, busy, error:photoError}: {onPhoto: (file: File) => void; busy: boolean; error?: string}) {
 const [stream, setStream] = useState<MediaStream>();
 const [starting, setStarting] = useState(false);
 const [ready, setReady] = useState(false);
 const [error, setError] = useState('');
 const video = useRef<HTMLVideoElement>(null);
 const currentStream = useRef<MediaStream>();
 const request = useRef(0);
 const stop = () => {
  request.current++;
  currentStream.current?.getTracks().forEach(track => track.stop());
  currentStream.current = undefined;
  setStream(undefined); setReady(false); setStarting(false);
 };
 useEffect(() => () => {
  request.current++;
  currentStream.current?.getTracks().forEach(track => track.stop());
 }, []);
 useEffect(() => {
  if (video.current && stream) video.current.srcObject = stream;
 }, [stream]);
 const start = async () => {
  if (!navigator.mediaDevices?.getUserMedia) {setError('Camera access is unavailable in this browser. Choose an existing photo instead.'); return;}
  const id = ++request.current;
  setStarting(true); setError('');
  try {
   const next = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}, audio:false});
   if (id !== request.current) {next.getTracks().forEach(track => track.stop()); return;}
   currentStream.current = next; setStream(next);
  } catch {
   if (id === request.current) setError('Could not open the camera. Check camera permissions or choose an existing photo.');
  } finally {if (id === request.current) setStarting(false);}
 };
 const capture = () => {
  const frame = video.current;
  if (!frame?.videoWidth || !frame.videoHeight) {setError('The camera is not ready yet. Try again.'); return;}
  const canvas = document.createElement('canvas');
  canvas.width = frame.videoWidth; canvas.height = frame.videoHeight;
  const context = canvas.getContext('2d');
  if (!context) {setError('Could not capture this photo. Try again or choose an existing photo.'); return;}
  context.drawImage(frame, 0, 0);
  const id = request.current;
  canvas.toBlob(blob => {
   if (id !== request.current) return;
   if (!blob) {setError('Could not capture this photo. Try again or choose an existing photo.'); return;}
   stop(); onPhoto(new File([blob], 'wardrobe-photo.jpg', {type:'image/jpeg'}));
  }, 'image/jpeg', .9);
 };
 return <div className="garment-photo-input">
  <div className="garment-photo-actions"><label className="secondary garment-file-picker">Choose photo <input className="sr-only" type="file" accept="image/*" disabled={busy || starting} onChange={event => {const file=event.target.files?.[0]; if (file) {stop(); setError(''); onPhoto(file);} event.target.value='';}}/></label>
  {!stream && <button className="secondary garment-browser-camera" type="button" onClick={() => void start()} disabled={busy || starting}><Camera size={17} aria-hidden="true"/>{starting?'Opening camera…':'Take a photo'}</button>}
  <label className="secondary garment-native-camera"><Camera size={17} aria-hidden="true"/>Take a photo<input className="sr-only" type="file" accept="image/*" capture="environment" disabled={busy || starting} onChange={event => {const file=event.target.files?.[0]; if (file) {stop(); setError(''); onPhoto(file);} event.target.value='';}}/></label></div>
  {starting && <button className="text-button" type="button" onClick={stop}>Cancel camera request</button>}
  {stream && <div className="garment-camera"><video ref={video} autoPlay muted playsInline onCanPlay={() => setReady(true)} aria-label="Live camera preview"/><div className="actions"><button type="button" className="primary" disabled={!ready || busy} onClick={capture}>Use photo</button><button type="button" className="secondary" onClick={stop}>Close camera</button></div></div>}
  {busy && <small role="status">Preparing your photo…</small>}
  {(error || photoError) && <p role="alert">{error || photoError}</p>}
  <p>Choose Save piece after the photo is ready. Demo changes may require approval.</p>
  <details className="garment-photo-lookup"><summary>Need help identifying this piece?</summary><p>You can open Google Lens and upload your photo there yourself. Check the match and enter any price or material details below; the app does not search or send your photo automatically.</p><a href="https://lens.google.com/" target="_blank" rel="noreferrer">Open Google Lens (opens a new tab)</a></details>
 </div>;
}
