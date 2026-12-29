import { timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

type AdminRequest=IncomingMessage & {body?:unknown};
const attempts=new Map<string,{count:number;until:number}>();
const limit=1024;
export default async function authorizeAdmin(request:AdminRequest,response:ServerResponse,password=process.env.ADMIN_PASSWORD) {
 response.setHeader('Cache-Control','no-store');
 response.setHeader('Content-Type','application/json');
 const send=(status:number,error?:string)=>{response.statusCode=status;response.end(JSON.stringify(error?{error}:{approved:true}));};
 if(request.method!=='POST'){response.setHeader('Allow','POST');send(405,'Use POST for admin approval.');return;}
 const origin=request.headers.origin;
 if(!origin || !request.headers.host || origin!==`${process.env.VERCEL?'https':'http'}://${request.headers.host}`){send(403,'Admin approval must be requested from this site.');return;}
 if(!password){send(503,'Admin approval is not configured. The site owner must set ADMIN_PASSWORD on the server. No changes were made.');return;}
 if(!request.headers['content-type']?.startsWith('application/json')){send(415,'Send a JSON approval request.');return;}
 const forwarded=process.env.VERCEL?request.headers['x-vercel-forwarded-for']:undefined;
 const address=(typeof forwarded==='string'?forwarded.split(',')[0].trim():undefined)??request.socket.remoteAddress??'unknown';
 const now=Date.now();
 for(const [key,value] of attempts)if(value.until<=now)attempts.delete(key);
 const previous=attempts.get(address);
 if(previous && previous.count>=5){response.setHeader('Retry-After',Math.ceil((previous.until-now)/1000));send(429,'Too many incorrect attempts. Wait a minute and try again.');return;}
 if(Number(request.headers['content-length']??0)>limit){send(413,'Approval request is too large.');return;}
 let body:unknown=request.body;
 if(body===undefined){
  try{
   let text='';
   for await(const chunk of request){text+=String(chunk);if(Buffer.byteLength(text)>limit){send(413,'Approval request is too large.');return;}}
   body=JSON.parse(text);
  }catch{send(400,'Approval request could not be read. No changes were made.');return;}
 }
 if(!body || typeof body!=='object' || !('password' in body) || typeof body.password!=='string' || body.password.length>256){send(400,'Enter an admin password.');return;}
 const entered=Buffer.from(body.password),expected=Buffer.from(password);
 if(entered.length!==expected.length || !timingSafeEqual(entered,expected)){
  if(attempts.size>=10000&&!previous){send(429,'Admin approval is busy. Try again later.');return;}
  attempts.set(address,{count:(previous?.count??0)+1,until:previous?.until??now+60000});send(401,'Incorrect admin password. No changes were made.');return;
 }
 attempts.delete(address);send(200);
}
