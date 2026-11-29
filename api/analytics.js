'use strict';
const {getPool}=require('../lib/db');
const clean=(v,n=180)=>typeof v==='string'?v.trim().slice(0,n):'';
const ua=req=>String(req.headers['user-agent']||'').slice(0,500);
function classify(s){if(/tablet|ipad/i.test(s))return 'tablet';if(/mobile|android|iphone/i.test(s))return 'mobile';return 'desktop';}
function browser(s){if(s.includes('Edg/'))return 'Edge';if(s.includes('Firefox/'))return 'Firefox';if(s.includes('Chrome/'))return 'Chrome';if(s.includes('Safari/')&&!s.includes('Chrome/'))return 'Safari';return 'Other';}
module.exports=async function(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
 const b=req.body&&typeof req.body==='object'?req.body:{};
 if(clean(b.type,20)!=='page_view')return res.status(400).json({error:'Unsupported event'});
 const path=clean(b.path,300).replace(/[<>]/g,'');if(!path.startsWith('/'))return res.status(400).json({error:'Invalid path'});
 const ref=clean(b.referrer,500);let refHost=null;try{const u=ref?new URL(ref):null;refHost=u&&/^https?:$/.test(u.protocol)?u.hostname:null;}catch{}
 const country=clean(req.headers['x-vercel-ip-country'],2)||null;
 const region=clean(req.headers['x-vercel-ip-country-region'],8)||null;
 const city=clean(req.headers['x-vercel-ip-city'],80)||null;
 try{
  await getPool().query('INSERT INTO public.analytics_events (session_id,event_type,page_path,event_name,referrer_host,country_code,region_code,city,device_type,browser) VALUES (NULL,$1,$2,NULL,$3,$4,$5,$6,$7,$8)', ['page_view',path,refHost,country,region,city,classify(ua(req)),browser(ua(req))]);
  return res.status(202).json({accepted:true});
 }catch(e){console.error('Anonymous analytics failed:',e.message);return res.status(503).json({error:'Analytics unavailable'});}
};
