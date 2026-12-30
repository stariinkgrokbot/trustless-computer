import crypto from 'crypto';
import {rateLimit,noStore} from '../../_guard.js';
export default function handler(req,res){
 noStore(res);
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({ok:false})}
 if(!rateLimit(req,res,{limit:20}))return;
 const id=process.env.GOOGLE_OAUTH_CLIENT_ID,redirect=process.env.GOOGLE_OAUTH_REDIRECT_URI;
 if(!id||!redirect||!/^https:\/\//.test(redirect))return res.status(501).json({ok:false,status:'oauth_setup_required',missing:['GOOGLE_OAUTH_CLIENT_ID','GOOGLE_OAUTH_REDIRECT_URI'].filter(k=>!process.env[k])});
 const verifier=crypto.randomBytes(48).toString('base64url'),challenge=crypto.createHash('sha256').update(verifier).digest('base64url'),state=crypto.randomBytes(32).toString('base64url');
 res.setHeader('Set-Cookie',`tc_oauth=${state}.${verifier}; HttpOnly; Secure; SameSite=Lax; Path=/api/oauth/google; Max-Age=600`);
 const q=new URLSearchParams({client_id:id,redirect_uri:redirect,response_type:'code',scope:'openid email https://www.googleapis.com/auth/generative-language.retriever',access_type:'offline',prompt:'consent',state,code_challenge:challenge,code_challenge_method:'S256'});
 return res.status(200).json({ok:true,authorization_url:'https://accounts.google.com/o/oauth2/v2/auth?'+q});
}
