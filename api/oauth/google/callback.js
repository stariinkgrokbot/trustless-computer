export default async function handler(req,res){
 const {code,state}=req.query;const cookie=(req.headers.cookie||'').match(/tc_oauth=([^;]+)/)?.[1]||'';const [savedState,verifier]=cookie.split('.');
 if(!code||!state||state!==savedState)return res.status(400).json({ok:false,status:'invalid_state'});
 const id=process.env.GOOGLE_OAUTH_CLIENT_ID,secret=process.env.GOOGLE_OAUTH_CLIENT_SECRET,redirect=process.env.GOOGLE_OAUTH_REDIRECT_URI,vault=process.env.TRUSTLESS_VAULT_URL;
 if(!id||!secret||!redirect||!vault)return res.status(501).json({ok:false,status:'oauth_or_vault_setup_required'});
 const body=new URLSearchParams({code,client_id:id,client_secret:secret,redirect_uri:redirect,grant_type:'authorization_code',code_verifier:verifier});
 const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body});
 if(!r.ok)return res.status(502).json({ok:false,status:'token_exchange_failed'});
 const tokens=await r.json();const v=await fetch(vault,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+(process.env.TRUSTLESS_VAULT_TOKEN||'')},body:JSON.stringify({provider:'gemini_oauth',secret:tokens})});
 if(!v.ok)return res.status(502).json({ok:false,status:'vault_store_failed'});
 return res.status(200).json({ok:true,status:'connected'});
}
