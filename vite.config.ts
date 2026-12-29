import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import authorizeAdmin from './api/admin-authorize';
import { wardrobeAssetCompatibility } from './wardrobeAssetCompatibility';
export default defineConfig(({mode})=>{
 const password=process.env.ADMIN_PASSWORD||loadEnv(mode,process.cwd(),'').ADMIN_PASSWORD;
 return {plugins:[react(),wardrobeAssetCompatibility(),{name:'admin-approval',configureServer(server){server.middlewares.use('/api/admin-authorize',(request,response)=>{void authorizeAdmin(request,response,password);});},configurePreviewServer(server){server.middlewares.use('/api/admin-authorize',(request,response)=>{void authorizeAdmin(request,response,password);});}}]};
});
