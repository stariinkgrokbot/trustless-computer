import crypto from 'crypto';
import {rateLimit,noStore} from './_guard.js';
export const config={api:{bodyParser:false}};
const MAX=256*1024, TOLERANCE_S=300;
export default async function handler(req,res){
 noStore(res);
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({ok:false})}
 if(!rateLimit(req,res,{limit:120}))return;
 const secret=process.env.STRIPE_WEBHOOK_SECRET;
 if(!secret)return res.status(501).json({ok:false,status:'webhook_secret_required'});
 const chunks=[];let size=0;
 for await(const c of req){size+=c.length;if(size>MAX)return res.status(413).json({ok:false,status:'too_large'});chunks.push(c)}
 const raw=Buffer.concat(chunks);
 const parts={};for(const kv of String(req.headers['stripe-signature']||'').split(',')){const i=kv.indexOf('=');if(i>0)parts[kv.slice(0,i).trim()]=kv.slice(i+1).trim()}
 const t=Number(parts.t);
 if(!parts.v1||!/^[0-9a-f]{64}$/i.test(parts.v1)||!Number.isFinite(t)||Math.abs(Date.now()/1000-t)>TOLERANCE_S)
   return res.status(400).json({ok:false,status:'invalid_signature_or_replay'});
 const expected=crypto.createHmac('sha256',secret).update(parts.t+'.'+raw).digest('hex');
 const a=Buffer.from(parts.v1),b=Buffer.from(expected);
 if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(400).json({ok:false});
 let event;try{event=JSON.parse(raw)}catch{return res.status(400).json({ok:false})}
 return res.status(200).json({received:true,type:event.type,id:event.id});
}
