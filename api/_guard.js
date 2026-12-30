// Best-effort per-instance rate limit (free). Global limit = Vercel Firewall rule.
const buckets=new Map();
export function rateLimit(req,res,{limit=60,windowMs=60000}={}){
  const ip=(req.headers['x-forwarded-for']||'').split(',')[0].trim()||req.socket?.remoteAddress||'unknown';
  const now=Date.now();let b=buckets.get(ip);
  if(!b||now>b.reset){b={n:0,reset:now+windowMs};buckets.set(ip,b)}
  if(buckets.size>10000)buckets.clear();
  b.n++;
  res.setHeader('X-RateLimit-Limit',String(limit));
  res.setHeader('X-RateLimit-Remaining',String(Math.max(0,limit-b.n)));
  if(b.n>limit){res.setHeader('Retry-After',String(Math.ceil((b.reset-now)/1000)));res.status(429).json({ok:false,status:'rate_limited'});return false}
  return true;
}
export function noStore(res){res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff')}
