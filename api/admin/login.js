'use strict';
const {login,logout,sameOrigin,verify}=require('../../lib/admin-auth');
const attempts=new Map();
module.exports=async function(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET')return res.status(200).json({authenticated:verify(req)});
 if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return res.status(405).json({error:'Method not allowed'});}
 if(!sameOrigin(req))return res.status(403).json({error:'Invalid request origin'});
 const ip=String(req.headers['x-forwarded-for']||'unknown').split(',')[0],now=Date.now();
 const list=(attempts.get(ip)||[]).filter(t=>now-t<15*60*1000);
 if(list.length>=8)return res.status(429).json({error:'Too many attempts. Try again in 15 minutes.'});
 const body=req.body&&typeof req.body==='object'?req.body:{};
 if(!process.env.ADMIN_PASSWORD||!process.env.ADMIN_SESSION_SECRET||process.env.ADMIN_SESSION_SECRET.length<32)return res.status(503).json({error:'Admin login is not configured. Set ADMIN_PASSWORD and a 32+ character ADMIN_SESSION_SECRET in Vercel.'});
 if(login(req,res,body.password))return res.status(200).json({authenticated:true});
 list.push(now);attempts.set(ip,list);
 if(!process.env.ADMIN_PASSWORD||!process.env.ADMIN_SESSION_SECRET)return res.status(503).json({error:'Admin login is not configured yet. Add ADMIN_PASSWORD and ADMIN_SESSION_SECRET in Vercel.'});
 return res.status(401).json({error:'Incorrect password'});
};
