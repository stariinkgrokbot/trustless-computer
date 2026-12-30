import crypto from 'crypto';
export const config={api:{bodyParser:false}};
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({ok:false});
 const secret=process.env.STRIPE_WEBHOOK_SECRET;if(!secret)return res.status(501).json({ok:false,status:'webhook_secret_required'});
 const chunks=[];for await(const c of req)chunks.push(c);const raw=Buffer.concat(chunks);
 const sig=req.headers['stripe-signature']||'';const parts=Object.fromEntries(sig.split(',').map(x=>x.split('=')));const expected=crypto.createHmac('sha256',secret).update(parts.t+'.'+raw).digest('hex');
 if(!parts.v1||!crypto.timingSafeEqual(Buffer.from(parts.v1),Buffer.from(expected)))return res.status(400).json({ok:false});
 const event=JSON.parse(raw);return res.status(200).json({received:true,type:event.type,id:event.id});
}
