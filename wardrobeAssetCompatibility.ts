import type { Connect, Plugin } from 'vite';
import { wardrobeAssetPath } from './src/wardrobeAssets';

export function wardrobeAssetCompatibility():Plugin {
 const middleware:Connect.NextHandleFunction=(request,_response,next)=>{
  if(request.url)request.url=wardrobeAssetPath(request.url);
  next();
 };
 return {
  name:'wardrobe-asset-compatibility',
  configureServer(server){server.middlewares.use(middleware);},
  configurePreviewServer(server){server.middlewares.use(middleware);}
 };
}
