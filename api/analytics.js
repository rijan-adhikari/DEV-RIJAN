'use strict';
const {getPool}=require('../lib/db');
const crypto=require('node:crypto');
const clean=(v,n=180)=>typeof v==='string'?v.trim().slice(0,n):'';
const ua=req=>String(req.headers['user-agent']||'').slice(0,500);
function classify(s){if(/tablet|ipad/i.test(s))return 'tablet';if(/mobile|android|iphone/i.test(s))return 'mobile';return 'desktop';}
function browser(s){if(/Edg\\//.test(s))return 'Edge';if(/Firefox\\//.test(s))return 'Firefox';if(/Chrome\\//.test(s)&&!/Edg\\//.test(s))return 'Chrome';if(/Safari\\//.test(s)&&!/Chrome\\//.test(s))return 'Safari';return 'Other';}
module.exports=async function(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
 const b=req.body&&typeof req.body==='object'?req.body:{};
 if(b.consent!==true)return res.status(204).end();
 const sid=clean(b.sessionId,80);
 if(!/^[a-f0-9-]{20,80}$/i.test(sid))return res.status(400).json({error:'Invalid session'});
 const type=clean(b.type,20);if(!['page_view','interaction'].includes(type))return res.status(400).json({error:'Invalid event'});
 const path=clean(b.path,300).replace(/[<>]/g,'');if(!path.startsWith('/'))return res.status(400).json({error:'Invalid path'});
 const name=type==='interaction'?clean(b.name,80):null;
 const ref=clean(req.headers.referer,500);let refHost=null;try{refHost=ref?new URL(ref).hostname:null;}catch{}
 const country=clean(req.headers['x-vercel-ip-country'],2)||null;
 const region=clean(req.headers['x-vercel-ip-country-region'],8)||null;
 const city=clean(req.headers['x-vercel-ip-city'],80)||null;
 const agent=ua(req);
 try{await getPool().query('INSERT INTO public.analytics_events (session_id,event_type,page_path,event_name,referrer_host,country_code,region_code,city,device_type,browser) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[sid,type,path,name,refHost,country,region,city,classify(agent),browser(agent)]);return res.status(202).json({accepted:true});}
 catch(e){console.error('Analytics event failed:',e.message);return res.status(503).json({error:'Analytics unavailable'});}
};
