'use strict';
const {verify}=require('../../lib/admin-auth');
const PROJECT='prj_DbPMb2ZsBA6rtIiR5TzmELqKcJyy';
const TEAM='team_9C6nZ6wxrCiQWT9lFNfkFnFY';
async function vercel(path,token){const r=await fetch('https://api.vercel.com'+path,{headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(12000)});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error('Vercel API returned '+r.status);return data;}
function q(path,values){return path+'?'+new URLSearchParams(values).toString();}
module.exports=async function(req,res){
res.setHeader('Cache-Control','no-store, private');
if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
if(!verify(req))return res.status(401).json({error:'Unauthorized'});
const token=process.env.VERCEL_API_TOKEN;if(!token)return res.status(503).json({error:'Vercel API token is not configured'});
const now=Date.now(),since=now-7*24*60*60*1000;
const jobs=await Promise.allSettled([vercel(q('/v6/deployments',{projectId:PROJECT,teamId:TEAM,limit:'8'}),token),vercel(q('/v9/projects/'+PROJECT+'/domains',{teamId:TEAM,limit:'100'}),token),vercel(q('/v1/query/web-analytics/visits/aggregate',{projectId:PROJECT,teamId:TEAM,by:'day',since:String(since),until:String(now),limit:'7'}),token)]);
const val=i=>jobs[i].status==='fulfilled'?jobs[i].value:null;const deployments=val(0),domains=val(1),analytics=val(2);const list=deployments?.deployments||[];const production=list.find(d=>d.target==='production')||list[0]||null;
let logs=null,logError=null;if(production?.uid||production?.id){try{logs=await vercel(q('/v1/projects/'+PROJECT+'/deployments/'+(production.uid||production.id)+'/runtime-logs',{teamId:TEAM}),token);}catch(e){logError=e.message;}}
const logRows=Array.isArray(logs)?logs:(logs?.logs||logs?.data||[]);const issues=logRows.filter(x=>['error','fatal','warning'].includes(String(x.level||'').toLowerCase())||Number(x.responseStatusCode)>=400);
return res.status(200).json({updatedAt:new Date().toISOString(),deployments:list.slice(0,8).map(d=>({uid:d.uid||d.id,url:d.url||'',state:d.state||d.readyState||'UNKNOWN',target:d.target||'preview',branch:d.meta?.githubCommitRef||d.meta?.gitCommitRef||'',createdAt:d.createdAt||d.created||null})),domains:(domains?.domains||[]).map(d=>({name:d.name,verified:!!d.verified})),analytics:(analytics?.data||analytics?.rows||[]).map(x=>({date:x.date||x.day||x.key||'',pageviews:Number(x.pageviews??x.visits??0),visitors:Number(x.visitors??0)})),logs:{available:!!logs,error:logError,count:logRows.length,issues:issues.slice(0,8).map(x=>({level:x.level||'error',path:x.requestPath||'',status:Number(x.responseStatusCode)||0,message:String(x.message||'').slice(0,240),timestamp:Number(x.timestampInMs)||0}))},partialErrors:jobs.map((j,i)=>j.status==='rejected'?['deployments','domains','analytics'][i]+': '+String(j.reason?.message||'unavailable'):null).filter(Boolean)});
};