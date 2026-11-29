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
 const type=clean(b.type,20), eventName=clean(b.eventName,30);
 if(!['page_view','interaction'].includes(type))return res.status(400).json({error:'Unsupported event'});
 if(type==='interaction'&&!['link_click','button_click'].includes(eventName))return res.status(400).json({error:'Unsupported interaction'});
 const path=clean(b.path,300).replace(/[<>]/g,'');if(!path.startsWith('/')||path.startsWith('/admin'))return res.status(400).json({error:'Invalid path'});
 try{
  await getPool().query('INSERT INTO public.analytics_events (session_id,event_type,page_path,event_name,referrer_host,country_code,region_code,city,device_type,browser) VALUES (NULL,$1,$2,$3,NULL,NULL,NULL,NULL,$4,$5)', [type,path,type==='interaction'?eventName:null,classify(ua(req)),browser(ua(req))]);
  return res.status(202).json({accepted:true});
 }catch(e){console.error('Anonymous analytics failed:',e.message);return res.status(503).json({error:'Analytics unavailable'});}
};
