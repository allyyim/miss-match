import { env, pipeline, type ZeroShotClassificationPipeline } from '@huggingface/transformers';
import type { StyleSuggestions } from './styleInterpretation';

type ChoiceGroup = {key: keyof StyleSuggestions; options: string[]};
type Request = {id: number; type: 'setup'} | {id: number; type: 'analyze'; text: string; groups: ChoiceGroup[]};

let model: ZeroShotClassificationPipeline | undefined;
let loading: Promise<ZeroShotClassificationPipeline> | undefined;
if (env.backends.onnx.wasm) env.backends.onnx.wasm.numThreads = 1;

async function getModel(id: number) {
 if (model) return model;
 loading ??= pipeline<'zero-shot-classification'>('zero-shot-classification', 'Xenova/nli-deberta-v3-xsmall', {
  dtype: 'q8', revision: '2a4f614a701367a02d51389039afc998faeda637',
  progress_callback: info => { if (info.status === 'progress') postMessage({id, type:'progress'}); }
 });
 try { model = await loading; return model; } finally { loading = undefined; }
}

self.onmessage = async (event: MessageEvent<Request>) => {
 const request = event.data;
 try {
  const classifier = await getModel(request.id);
  if (request.type === 'setup') { postMessage({id:request.id, type:'ready'}); return; }
  const suggestions: StyleSuggestions = {};
  for (const group of request.groups) {
   const output = await classifier(request.text, group.options, {multi_label:true, hypothesis_template:'My favorite is {}.'});
   if (Array.isArray(output)) throw new Error('Unexpected model output.');
   suggestions[group.key] = output.labels.filter((_, index) => output.scores[index] >= .9).slice(0, 5);
  }
  postMessage({id:request.id, type:'result', suggestions});
 } catch (error) {
  postMessage({id:request.id, type:'error', message:error instanceof Error ? error.message : 'On-device interpretation failed.'});
 }
};

