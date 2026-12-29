export type VoiceResultEvent = {resultIndex:number;results:ArrayLike<{isFinal:boolean;0:{transcript:string}}>};
export interface VoiceRecognition {
 continuous:boolean;interimResults:boolean;lang:string;
 onstart:(()=>void)|null;onspeechstart:(()=>void)|null;onspeechend:(()=>void)|null;
 onresult:((event:VoiceResultEvent)=>void)|null;onerror:((event:{error:string})=>void)|null;onend:(()=>void)|null;
 start:()=>void;abort:()=>void;
}
export type VoiceConstructor = new()=>VoiceRecognition;
type Callbacks={onFinal:(text:string)=>void;onInterim:(text:string)=>void;onListening:(value:boolean)=>void;onError:(message:string)=>void};

export function createVoiceInput(Speech:VoiceConstructor,callbacks:Callbacks,language:string) {
 let recognition:VoiceRecognition|undefined,partial='';
 let idle:ReturnType<typeof setTimeout>|undefined,restart:ReturnType<typeof setTimeout>|undefined;
 const clearTimers=()=>{clearTimeout(idle);clearTimeout(restart);};
 const commit=()=>{if(partial){callbacks.onFinal(partial);partial='';}callbacks.onInterim('');};
 const stop=()=>{const current=recognition;recognition=undefined;clearTimers();commit();callbacks.onListening(false);current?.abort();};
 const arm=()=>{clearTimeout(idle);idle=setTimeout(stop,5000);};
 const start=()=>{
  if(recognition)return;
  try{
   const current=new Speech();recognition=current;current.continuous=true;current.interimResults=true;current.lang=language;
   let started=false;
   current.onstart=()=>{if(recognition===current && !started){started=true;arm();}};
   current.onspeechstart=()=>{if(recognition===current)arm();};
   current.onspeechend=()=>{if(recognition===current)arm();};
   current.onresult=event=>{
    if(recognition!==current)return;
    let final='',interim='';
    for(let i=event.resultIndex;i<event.results.length;i++){const result=event.results[i];if(result.isFinal)final+=`${final?' ':''}${result[0].transcript}`;else interim+=`${interim?' ':''}${result[0].transcript}`;}
    partial=interim;if(final)callbacks.onFinal(final);callbacks.onInterim(interim);arm();
   };
   current.onerror=event=>{
    if(recognition!==current)return;
    stop();
    if(event.error==='no-speech')return;
    callbacks.onError(event.error==='not-allowed'||event.error==='service-not-allowed'?'Microphone access was blocked. Allow microphone access in browser settings, or use your keyboard microphone.':event.error==='audio-capture'?'No microphone is available. Check your device microphone or use keyboard dictation.':`Voice input stopped (${event.error}). Try again, use keyboard dictation, or type instead.`);
   };
   current.onend=()=>{
    if(recognition!==current)return;
    if(!started){stop();callbacks.onError('Voice input ended before the microphone was ready. Check microphone access or use keyboard dictation.');return;}
    commit();
    restart=setTimeout(()=>{if(recognition!==current)return;try{current.start();}catch{stop();callbacks.onError('Voice input could not resume in this browser. Tap Speak again or use keyboard dictation.');}},200);
   };
   callbacks.onListening(true);current.start();
  }catch{stop();callbacks.onError('Could not start voice input. Check microphone permissions or use keyboard dictation.');}
 };
 return {start,stop,dispose:()=>{const current=recognition;recognition=undefined;clearTimers();current?.abort();}};
}
