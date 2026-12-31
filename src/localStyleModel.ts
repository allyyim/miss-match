import { validateSuggestions, type StyleSuggestions } from './styleInterpretation';

type ChoiceGroup = {key: keyof StyleSuggestions; options: string[]};
type Reply = {id:number; type:'progress' | 'ready' | 'result' | 'error'; suggestions?:unknown; message?:string};

export function createLocalStyleModel() {
 const worker = new Worker(new URL('./localStyleModel.worker.ts', import.meta.url), {type:'module'});
 let nextId = 0;
 let disposed = false;
 let pending: {id:number; requestType:'setup' | 'analyze'; resolve:(value:StyleSuggestions)=>void; reject:(error:Error)=>void; progress?:()=>void} | undefined;
 worker.onmessage = (event: MessageEvent<Reply>) => {
  const reply=event.data;
  if (!pending || pending.id!==reply?.id) return;
  if (reply.type==='progress') { pending.progress?.(); return; }
  const current=pending; pending=undefined;
  if (reply.type==='error') { current.reject(new Error(reply.message || 'On-device interpretation failed.')); return; }
  try {
   if (current.requestType==='setup' && reply.type==='ready') current.resolve({});
   else if (current.requestType==='analyze' && reply.type==='result') current.resolve(validateSuggestions(reply.suggestions));
   else current.reject(new Error('Invalid model response.'));
  } catch (error) { current.reject(error instanceof Error ? error : new Error('Invalid model response.')); }
 };
 worker.onerror = event => { if (pending) {pending.reject(new Error(event.message || 'The on-device model could not start.')); pending=undefined;} };
 worker.onmessageerror = () => { if (pending) {pending.reject(new Error('Could not read the model response.')); pending=undefined;} };
 const send = (request: {type:'setup'} | {type:'analyze'; text:string; groups:ChoiceGroup[]}, progress?:()=>void): Promise<StyleSuggestions> => {
  if (disposed) return Promise.reject(new Error('Model stopped.'));
  if (pending) return Promise.reject(new Error('The on-device model is already busy.'));
  const id=++nextId;
  return new Promise((resolve,reject) => {
   pending={id,requestType:request.type,resolve,reject,progress};
   try {worker.postMessage({...request,id});}
   catch (error) {pending=undefined; reject(error instanceof Error ? error : new Error('Could not start the model request.'));}
  });
 };
 return {
  prepare: (progress:()=>void) => send({type:'setup'},progress),
  interpret: (text:string,groups:ChoiceGroup[]) => send({type:'analyze',text,groups}),
  dispose: () => { disposed=true; if (pending) {pending.reject(new Error('Model stopped.')); pending=undefined;} worker.terminate(); }
 };
}
