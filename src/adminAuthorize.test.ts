import { createServer } from 'node:http';
import { afterEach, describe, expect, it, vi } from 'vitest';
import authorizeAdmin from '../api/admin-authorize';

afterEach(()=>vi.unstubAllEnvs());
async function serve(secret:string,run:(url:string)=>Promise<void>){
 const server=createServer((request,response)=>{void authorizeAdmin(request,response,secret);});
 await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
 const address=server.address();if(!address||typeof address==='string')throw Error('Missing test server address');
 try{await run(`http://127.0.0.1:${address.port}`);}finally{server.closeAllConnections();await new Promise<void>((resolve,reject)=>server.close(error=>error?reject(error):resolve()));}
}
describe('server-only admin approval',()=>{
 it('requires a configured password, same-origin POST and valid JSON without returning credentials',async()=>{
  vi.stubEnv('VERCEL','');
  await serve('',async url=>{expect((await fetch(url,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:'{}'})).status).toBe(503);});
  await serve('test-only-secret',async url=>{
   const send=(password:string,origin=url)=>fetch(url,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({password})});
   expect((await fetch(url)).status).toBe(405);
   expect((await send('test-only-secret','https://other.invalid')).status).toBe(403);
   expect((await fetch(url,{method:'POST',headers:{Origin:url,'Content-Type':'text/plain'},body:'not json'})).status).toBe(415);
   expect((await fetch(url,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:'{'})).status).toBe(400);
   expect((await fetch(url,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify({password:'a'.repeat(1100)})})).status).toBe(413);
   const rejected=await send('incorrect');expect(rejected.status).toBe(401);expect(await rejected.text()).not.toContain('test-only-secret');
   const approved=await send('test-only-secret');expect(approved.status).toBe(200);expect(approved.headers.get('Cache-Control')).toBe('no-store');expect(await approved.json()).toEqual({approved:true});
   for(let i=0;i<5;i++)expect((await send('incorrect')).status).toBe(401);
   const limited=await send('test-only-secret');expect(limited.status).toBe(429);expect(Number(limited.headers.get('Retry-After'))).toBeGreaterThan(0);
  });
 });
});
