import { afterEach, describe, expect, it, vi } from 'vitest';
import { createLocalStyleModel } from './localStyleModel';

class FakeWorker {
 static instance: FakeWorker;
 onmessage?: (event: MessageEvent) => void;
 onerror?: (event: ErrorEvent) => void;
 onmessageerror?: () => void;
 postMessage = vi.fn();
 terminate = vi.fn();
 constructor() { FakeWorker.instance=this; }
 reply(data: unknown) { this.onmessage?.({data} as MessageEvent); }
}
afterEach(() => vi.unstubAllGlobals());

describe('local style model client', () => {
 it('prepares on demand and validates local predictions', async () => {
  vi.stubGlobal('Worker', FakeWorker);
  const model=createLocalStyleModel(), worker=FakeWorker.instance, progress=vi.fn();
  const setup=model.prepare(progress);
  expect(worker.postMessage).toHaveBeenCalledWith({type:'setup',id:1});
  worker.reply({id:1,type:'progress'}); worker.reply({id:1,type:'ready'});
  await expect(setup).resolves.toEqual({}); expect(progress).toHaveBeenCalledOnce();
  const result=model.interpret('I enjoy linen', [{key:'textures',options:['linen','wool']}]);
  expect(worker.postMessage).toHaveBeenLastCalledWith({id:2,type:'analyze',text:'I enjoy linen',groups:[{key:'textures',options:['linen','wool']}]});
  worker.reply({id:2,type:'result',suggestions:{textures:['linen'],unknown:['ignored']}});
  await expect(result).resolves.toEqual({textures:['linen']}); model.dispose(); expect(worker.terminate).toHaveBeenCalledOnce();
 });
 it('surfaces failures, rejects invalid outputs and stops pending work', async () => {
  vi.stubGlobal('Worker', FakeWorker);
  const model=createLocalStyleModel(), worker=FakeWorker.instance;
  const failed=model.prepare(() => {}); worker.reply({id:1,type:'error',message:'Download failed'}); await expect(failed).rejects.toThrow('Download failed');
  const invalid=model.interpret('text', []); worker.reply({id:2,type:'result',suggestions:{colors:'blue'}}); await expect(invalid).rejects.toThrow('invalid response');
  const pending=model.prepare(() => {}); model.dispose(); await expect(pending).rejects.toThrow('Model stopped');
  await expect(model.prepare(() => {})).rejects.toThrow('Model stopped');
 });
 it('rejects concurrent requests, unexpected replies and worker errors', async () => {
  vi.stubGlobal('Worker', FakeWorker);
  const model=createLocalStyleModel(), worker=FakeWorker.instance;
  const setup=model.prepare(() => {});
  await expect(model.interpret('text', [])).rejects.toThrow('already busy');
  worker.reply({id:1,type:'result',suggestions:{}}); await expect(setup).rejects.toThrow('Invalid model response');
  const unreadable=model.prepare(() => {}); worker.onmessageerror?.(); await expect(unreadable).rejects.toThrow('Could not read');
  const failed=model.prepare(() => {}); worker.onerror?.({message:'Worker failed'} as ErrorEvent); await expect(failed).rejects.toThrow('Worker failed');
  model.dispose();
 });
});
