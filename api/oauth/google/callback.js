import crypto from 'crypto';
import {rateLimit,noStore} from '../../_guard.js';
export default async function handler(req,res){
 noStore(res);
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({ok:false})}
 if(!rateLimit(req,res,{limit:20}))return;
 res.setHeader('Set-Cookie','tc_oauth=; HttpOnly; Secure; SameSite=Lax; Path=/api/oauth/google; Max-Age=0');
 const {code,state}=req.query||{};
 const cookie=(req.headers.cookie||'').match(/tc_oauth=([^;]+)/)?.[1]||'';
 const [savedState,verifier]=cookie.split('.');
 const eq=(x,y)=>{const a=Buffer.from(String(x||'')),b=Buffer.from(String(y||''));return a.length===b.length&&a.length>0&&crypto.timingSafeEqual(a,b)};
 if(!code||String(code).length>2048||!eq(state,savedState)||!verifier)return res.status(400).json({ok:false,status:'invalid_state'});
 const id=process.env.GOOGLE_OAUTH_CLIENT_ID,secret=process.env.GOOGLE_OAUTH_CLIENT_SECRET,redirect=process.env.GOOGLE_OAUTH_REDIRECT_URI,vault=process.env.TRUSTLESS_VAULT_URL;
 if(!id||!secret||!redirect||!vault||!/^https:\/\//.test(vault))return res.status(501).json({ok:false,status:'oauth_or_vault_setup_required'});
 const body=new URLSearchParams({code:String(code),client_id:id,client_secret:secret,redirect_uri:redirect,grant_type:'authorization_code',code_verifier:verifier});
 const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body,signal:AbortSignal.timeout(10000)}).catch(()=>null);
 if(!r||!r.ok)return res.status(502).json({ok:false,status:'token_exchange_failed'});
 const tokens=await r.json();
 const v=await fetch(vault,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+(process.env.TRUSTLESS_VAULT_TOKEN||'')},body:JSON.stringify({provider:'gemini_oauth',secret:tokens}),signal:AbortSignal.timeout(10000)}).catch(()=>null);
 if(!v||!v.ok)return res.status(502).json({ok:false,status:'vault_store_failed'});
 return res.status(200).json({ok:true,status:'connected'});
}
