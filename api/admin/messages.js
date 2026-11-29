'use strict';
const {getPool}=require('../../lib/db');
const {verify,sameOrigin}=require('../../lib/admin-auth');
module.exports=async function(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!verify(req))return res.status(401).json({error:'Unauthorized'});
 if(req.method==='GET'){
  try{const r=await getPool().query('SELECT id,name,email,subject,message,status,created_at FROM public.contact_messages ORDER BY created_at DESC LIMIT 200');return res.status(200).json({messages:r.rows});}
  catch(e){console.error('Admin messages:',e.message);return res.status(503).json({error:'Messages are temporarily unavailable'});}
 }
 if(req.method==='PATCH'){
  if(!sameOrigin(req))return res.status(403).json({error:'Invalid request origin'});
  const b=req.body&&typeof req.body==='object'?req.body:{},id=String(b.id||''),status=String(b.status||'');
  if(!id||![...id].every(c=>c>='0'&&c<='9')||!['new','read','archived'].includes(status))return res.status(400).json({error:'Invalid message update'});
  try{const r=await getPool().query('UPDATE public.contact_messages SET status=$1 WHERE id=$2 RETURNING id,status',[status,id]);if(!r.rowCount)return res.status(404).json({error:'Message not found'});return res.status(200).json({message:r.rows[0]});}
  catch(e){console.error('Admin message update:',e.message);return res.status(503).json({error:'Could not update message'});}
 }
 res.setHeader('Allow','GET, PATCH');return res.status(405).json({error:'Method not allowed'});
};