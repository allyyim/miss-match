import { afterEach, describe, expect, it, vi } from 'vitest';
import { createVoiceInput, type VoiceRecognition, type VoiceResultEvent } from './voiceInput';

class MockRecognition implements VoiceRecognition {
 static current:MockRecognition;
 continuous=false;interimResults=false;lang='';
 onstart:(()=>void)|null=null;onspeechstart:(()=>void)|null=null;onspeechend:(()=>void)|null=null;
 onresult:((event:VoiceResultEvent)=>void)|null=null;onerror:((event:{error:string})=>void)|null=null;onend:(()=>void)|null=null;
 start=vi.fn(()=>{this.onstart?.();});abort=vi.fn();
 constructor(){MockRecognition.current=this;}
}
const result=(text:string,isFinal=false):VoiceResultEvent=>({resultIndex:0,results:[{isFinal,0:{transcript:text}}]});
function setup(){
 vi.useFakeTimers();
 const callbacks={onFinal:vi.fn(),onInterim:vi.fn(),onListening:vi.fn(),onError:vi.fn()};
 const voice=createVoiceInput(MockRecognition,callbacks,'en-US');voice.start();
 return {voice,callbacks,r:MockRecognition.current};
}
afterEach(()=>{vi.useRealTimers();});
describe('live voice input',()=>{
 it('streams interim words and commits final words without duplication',()=>{
  const {voice,callbacks,r}=setup();expect(r.interimResults).toBe(true);expect(r.continuous).toBe(true);expect(r.lang).toBe('en-US');
  r.onresult?.(result('yellow'));expect(callbacks.onInterim).toHaveBeenLastCalledWith('yellow');expect(callbacks.onFinal).not.toHaveBeenCalled();
  r.onresult?.(result('yellow knit',true));expect(callbacks.onFinal).toHaveBeenCalledWith('yellow knit');expect(callbacks.onFinal).toHaveBeenCalledTimes(1);expect(callbacks.onInterim).toHaveBeenLastCalledWith('');voice.stop();expect(callbacks.onFinal).toHaveBeenCalledTimes(1);
 });
 it('stops after exactly five seconds without speech and preserves live words',()=>{
  const {callbacks,r}=setup();vi.advanceTimersByTime(4500);r.onresult?.(result('a casual outfit'));
  vi.advanceTimersByTime(4999);expect(r.abort).not.toHaveBeenCalled();vi.advanceTimersByTime(1);
  expect(r.abort).toHaveBeenCalledTimes(1);expect(callbacks.onListening).toHaveBeenLastCalledWith(false);expect(callbacks.onFinal).toHaveBeenLastCalledWith('a casual outfit');
  r.onresult?.(result('late words',true));expect(callbacks.onFinal).toHaveBeenCalledTimes(1);
 });
 it('waits for microphone permission before counting silence and rejects premature engine endings',()=>{
  vi.useFakeTimers();const callbacks={onFinal:vi.fn(),onInterim:vi.fn(),onListening:vi.fn(),onError:vi.fn()};
  class AwaitingPermission extends MockRecognition {start=vi.fn();}
  const voice=createVoiceInput(AwaitingPermission,callbacks,'en-US');voice.start();const r=MockRecognition.current;
  vi.advanceTimersByTime(10000);expect(r.abort).not.toHaveBeenCalled();r.onstart?.();vi.advanceTimersByTime(4999);expect(r.abort).not.toHaveBeenCalled();vi.advanceTimersByTime(1);expect(r.abort).toHaveBeenCalledTimes(1);
  voice.start();MockRecognition.current.onend?.();expect(callbacks.onError).toHaveBeenLastCalledWith(expect.stringContaining('before the microphone was ready'));vi.advanceTimersByTime(10000);expect(MockRecognition.current.start).toHaveBeenCalledTimes(1);
 });
 it('resumes an early mobile end without extending the silence deadline',()=>{
  const {callbacks,r}=setup();vi.advanceTimersByTime(1000);r.onresult?.(result('my boots'));r.onend?.();
  vi.advanceTimersByTime(200);expect(r.start).toHaveBeenCalledTimes(2);expect(callbacks.onFinal).toHaveBeenCalledWith('my boots');expect(callbacks.onFinal).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(4799);expect(r.abort).not.toHaveBeenCalled();vi.advanceTimersByTime(1);expect(r.abort).toHaveBeenCalledTimes(1);
 });
 it('cancels restarts on stop or unmount and reports permission failures',()=>{
  const {voice,callbacks,r}=setup();r.onend?.();voice.stop();vi.advanceTimersByTime(6000);expect(r.start).toHaveBeenCalledTimes(1);
  voice.start();const next=MockRecognition.current;next.onerror?.({error:'not-allowed'});expect(callbacks.onError).toHaveBeenLastCalledWith(expect.stringContaining('Microphone access was blocked'));expect(callbacks.onListening).toHaveBeenLastCalledWith(false);
  voice.start();const disposed=MockRecognition.current;disposed.onend?.();voice.dispose();const calls=callbacks.onListening.mock.calls.length;vi.advanceTimersByTime(6000);expect(disposed.start).toHaveBeenCalledTimes(1);expect(callbacks.onListening).toHaveBeenCalledTimes(calls);
 });
 it('reports start and restart failures rather than pretending to listen',()=>{
  const {callbacks,r}=setup();r.start.mockImplementation(()=>{throw Error('unsupported restart');});r.onend?.();vi.advanceTimersByTime(200);expect(callbacks.onError).toHaveBeenLastCalledWith(expect.stringContaining('could not resume'));
  class FailingRecognition extends MockRecognition {start=vi.fn(()=>{throw Error('blocked');});}
  const voice=createVoiceInput(FailingRecognition,callbacks,'en-US');voice.start();expect(callbacks.onError).toHaveBeenLastCalledWith(expect.stringContaining('Could not start'));
 });
});
