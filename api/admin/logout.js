'use strict';
const {logout,sameOrigin}=require('../../lib/admin-auth');
module.exports=function(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
 if(!sameOrigin(req))return res.status(403).json({error:'Invalid request origin'});
 logout(res);return res.status(200).json({ok:true});
};