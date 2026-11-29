'use strict';
const crypto=require('node:crypto');
const COOKIE='rijan_admin_session';
const ttl=8*60*60;
const b64=s=>Buffer.from(s).toString('base64url');
function secret(){if(!process.env.ADMIN_SESSION_SECRET||process.env.ADMIN_SESSION_SECRET.length<32)throw new Error('ADMIN_SESSION_SECRET must contain at least 32 characters');return process.env.ADMIN_SESSION_SECRET;}
function sign(value){return crypto.createHmac('sha256',secret()).update(value).digest('base64url');}
function cookieValue(req){const raw=String(req.headers.cookie||'');const item=raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='));return item?decodeURIComponent(item.slice(COOKIE.length+1)):'';}
function verify(req){try{const [payload,signature]=cookieValue(req).split('.');if(!payload||!signature)return false;const expected=sign(payload);const a=Buffer.from(signature),b=Buffer.from(expected);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return false;const data=JSON.parse(Buffer.from(payload,'base64url').toString());return data.exp>Date.now()/1000;}catch{return false;}}
function sameOrigin(req){const origin=req.headers.origin;if(!origin)return true;try{return new URL(origin).host===String(req.headers.host||'');}catch{return false;}}
function setCookie(res,value,maxAge){res.setHeader('Set-Cookie',COOKIE+'='+encodeURIComponent(value)+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+maxAge);}
function login(req,res,password){if(!process.env.ADMIN_PASSWORD||!process.env.ADMIN_SESSION_SECRET)return false;const supplied=Buffer.from(String(password||'')),expected=Buffer.from(process.env.ADMIN_PASSWORD);if(supplied.length!==expected.length||!crypto.timingSafeEqual(supplied,expected))return false;const payload=b64(JSON.stringify({exp:Math.floor(Date.now()/1000)+ttl,role:'admin'}));setCookie(res,payload+'.'+sign(payload),ttl);return true;}
function logout(res){setCookie(res,'',0);}
module.exports={verify,sameOrigin,login,logout};
