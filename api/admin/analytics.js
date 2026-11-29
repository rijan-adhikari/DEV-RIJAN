'use strict';
const {getPool}=require('../../lib/db');
const {verify}=require('../../lib/admin-auth');
module.exports=async function(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 if(!verify(req))return res.status(401).json({error:'Unauthorized'});
 try{
  const db=getPool();
  const [totals,daily,pages,devices,locations,recent]=await Promise.all([
   db.query("SELECT COUNT(*) FILTER (WHERE event_type='page_view')::int AS page_views,COUNT(*) FILTER (WHERE event_type='interaction')::int AS interactions,COUNT(*) FILTER (WHERE event_type='page_view' AND created_at >= now()-interval '24 hours')::int AS visitors_24h FROM public.analytics_events WHERE created_at >= now()-interval '30 days'"),
   db.query("SELECT to_char(day,'Mon DD') AS day,visitors FROM (SELECT date_trunc('day',created_at) AS day,COUNT(*)::int AS visitors FROM public.analytics_events WHERE event_type='page_view' AND created_at >= now()-interval '14 days' GROUP BY 1 ORDER BY 1) d"),
   db.query("SELECT page_path,COUNT(*)::int AS views FROM public.analytics_events WHERE event_type='page_view' AND created_at >= now()-interval '30 days' GROUP BY 1 ORDER BY views DESC LIMIT 8"),
   db.query("SELECT device_type,COUNT(*)::int AS visitors FROM public.analytics_events WHERE event_type='page_view' AND created_at >= now()-interval '30 days' GROUP BY 1 ORDER BY visitors DESC"),
   db.query("SELECT COALESCE(country_code,'Unknown') AS country,COALESCE(city,'') AS city,COUNT(*)::int AS visitors FROM public.analytics_events WHERE event_type='page_view' AND created_at >= now()-interval '30 days' GROUP BY 1,2 ORDER BY visitors DESC LIMIT 8"),
   db.query("SELECT event_type,page_path,event_name,device_type,browser,country_code,city,created_at FROM public.analytics_events WHERE event_type='page_view' ORDER BY created_at DESC LIMIT 25")
  ]);
  return res.status(200).json({totals:{...totals.rows[0],visitors:totals.rows[0].page_views},daily:daily.rows,pages:pages.rows,devices:devices.rows,locations:locations.rows,recent:recent.rows});
 }catch(e){console.error('Admin analytics:',e.message);return res.status(503).json({error:'Analytics data unavailable'});}
};
