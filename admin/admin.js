(()=>{'use strict';
const $=id=>document.getElementById(id);let messages=[];
async function api(url,options={}){const r=await fetch(url,{credentials:'same-origin',cache:'no-store',...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});const data=r.status===204?{}:await r.json().catch(()=>({}));if(!r.ok)throw Error(data.error||'Request failed');return data;}
function showApp(on){$('login').hidden=on;$('dashboard').hidden=!on;$('logout').hidden=!on;}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function mailto(m){const subject='Re: '+(m.subject||'Your message to Rijan');const body='Hi '+(m.name||'there')+',\n\n\n\n— Rijan Adhikari\nDEV-RIJAN';return 'mailto:'+encodeURIComponent(m.email)+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);}
function card(m){return '<article class="message-card"><div class="message-top"><div class="sender"><span class="avatar">'+esc((m.name||'?').trim().charAt(0).toUpperCase())+'</span><div><strong>'+esc(m.name)+'</strong><a href="mailto:'+encodeURIComponent(m.email)+'">'+esc(m.email)+'</a></div></div><span class="status status-'+esc(m.status)+'">'+esc(m.status)+'</span></div><div class="message-meta"><span>'+esc(m.subject||'No subject')+'</span><time>'+esc(new Date(m.created_at).toLocaleString())+'</time></div><p class="message-body">'+esc(m.message)+'</p><div class="message-actions"><a class="reply-button" href="'+mailto(m)+'">↗ Reply by email</a>'+(m.status!=='read'?'<button data-status="read" data-id="'+esc(m.id)+'">Mark read</button>':'')+(m.status!=='archived'?'<button data-status="archived" data-id="'+esc(m.id)+'">Archive</button>':'')+(m.status!=='new'?'<button data-status="new" data-id="'+esc(m.id)+'">Mark new</button>':'')+'</div></article>';}
function render(target,list){$(target).innerHTML=list.length?list.map(card).join(''):'<div class="empty-state"><span>✉</span><b>No messages found</b><small>Try another filter or search term.</small></div>';}
function filtered(){const q=$('message-search').value.trim().toLowerCase(),f=$('message-filter').value;return messages.filter(m=>(f==='all'||m.status===f)&&(!q||[m.name,m.email,m.subject,m.message].some(v=>String(v||'').toLowerCase().includes(q))));}
function fmtDate(value){if(!value)return '—';const n=Number(value);return new Date(n>1e12?n:n>1e9?n*1000:value).toLocaleString();}
async function refreshVercel(){
 const state=$('vercel-connection');if(!state)return;state.textContent='SYNCING';
 try{const d=await api('/api/admin/vercel');const audience=d.audience||{};const renderAudience=(id,key)=>{const rows=audience[key]||[];const node=$(id);if(!node)return;node.innerHTML=rows.length?rows.map(x=>'<div class="audience-row"><span>'+esc(x.label)+'</span><b>'+Number(x.visitors||0).toLocaleString()+' <small>visitors</small></b></div>').join(''):'<p class="muted">No data in this period.</p>';};renderAudience('aud-device','deviceType');renderAudience('aud-browser','browserName');renderAudience('aud-os','osName');renderAudience('aud-country','country');renderAudience('aud-referrer','referrerHostname');renderAudience('aud-pages','requestPath');const dep=d.deployments||[],dom=d.domains||[],days=d.analytics||[],logs=d.logs||{};
 $('v-deployments').textContent=dep.length;$('v-domains').textContent=dom.filter(x=>x.verified).length;$('v-pageviews').textContent=days.reduce((n,x)=>n+(Number(x.pageviews)||0),0).toLocaleString();$('v-issues').textContent=logs.available?logs.issues.length:'—';
 $('vercel-updated').textContent='Last sync '+new Date(d.updatedAt).toLocaleTimeString();state.textContent=d.partialErrors?.length?'PARTIAL':'CONNECTED';
 $('v-deployment-list').innerHTML=dep.length?dep.map(x=>'<div class="rowline"><span><b>'+esc(x.branch||x.target||'Deployment')+'</b><small>'+esc(x.target)+' · '+esc(fmtDate(x.createdAt))+'</small></span><span class="status '+(x.state==='READY'?'status-read':'status-new')+'">'+esc(x.state)+'</span></div>').join(''):'<p class="muted">No deployment records returned.</p>';
 $('v-domain-list').innerHTML='<h3>Connected domains</h3><div class="domain-chips">'+dom.map(x=>'<span class="domain-chip">'+esc(x.name)+' <i>'+(x.verified?'VERIFIED':'CHECK')+'</i></span>').join('')+'</div>';
 $('v-log-list').innerHTML=logs.issues?.length?logs.issues.map(x=>'<div class="rowline"><span><b>'+esc(String(x.level).toUpperCase())+' · '+esc(x.path||'Function')+'</b><small>'+esc(x.message||('HTTP '+x.status))+'</small></span><span class="status status-new">'+esc(x.status||'LOG')+'</span></div>').join(''):(logs.available?'<p class="muted">No runtime issues found in returned logs.</p>':'<p class="muted">'+esc(logs.error||'Runtime log data is not available.')+'</p>');
 if(d.partialErrors?.length)state.title=d.partialErrors.join(' | ');
 }catch(e){state.textContent='OFFLINE';$('vercel-updated').textContent=e.message;}
}
async function refreshIntent(){
 const node=$('intent-events');if(!node)return;
 try{
  const data=await api('/api/admin/intent');
  const events=data.events||[];
  node.innerHTML=events.length?events.map(item=>{
   const label=item.event_name==='cv_download'?'CV download':item.event_name==='meeting_request'?'Meeting request':'Contact enquiry';
   const location=[item.city,item.region_code].filter(Boolean).join(' · ')||'Location unavailable';
   return '<div class="rowline"><span><b>'+esc(label)+'</b><small>'+esc(location)+' · '+esc(fmtDate(item.created_at))+'</small></span><span class="module-state">HIGH INTENT</span></div>';
  }).join(''):'<p class="muted">No qualifying actions recorded yet.</p>';
 }catch(error){node.innerHTML='<p class="muted">'+esc(error.message)+'</p>';}
}
async function refresh(){const button=$('refresh');button?.classList.add('busy');try{const data=await api('/api/admin/messages');messages=data.messages||[];const count=s=>messages.filter(m=>m.status===s).length;$('new-count').textContent=count('new');$('total-count').textContent=messages.length;$('unread-count').textContent=count('new');$('read-count').textContent=count('read');$('archived-count').textContent=count('archived');$('inbox-total').textContent=messages.length+' RECORDS';render('recent-messages',messages.slice(0,4));render('message-list',filtered());refreshIntent();}catch(e){alert(e.message);}finally{button?.classList.remove('busy');}}
$('login-form').addEventListener('submit',async e=>{e.preventDefault();$('login-error').textContent='';try{await api('/api/admin/login',{method:'POST',body:JSON.stringify({password:$('password').value})});$('password').value='';showApp(true);await refresh();refreshVercel();}catch(e){$('login-error').textContent=e.message;}});
$('logout').addEventListener('click',async()=>{try{await api('/api/admin/logout',{method:'POST',body:'{}'});showApp(false);}catch(e){alert(e.message);}});
$('refresh').addEventListener('click',()=>{refresh();refreshVercel();});$('message-filter').addEventListener('change',()=>render('message-list',filtered()));$('message-search').addEventListener('input',()=>render('message-list',filtered()));
document.addEventListener('click',async e=>{const jump=e.target.closest('[data-goto]');if(jump){activateTab(jump.dataset.goto);return;}const b=e.target.closest('button[data-status]');if(!b)return;try{b.disabled=true;await api('/api/admin/messages',{method:'PATCH',body:JSON.stringify({id:b.dataset.id,status:b.dataset.status})});await refresh();}catch(err){alert(err.message);b.disabled=false;}});
function activateTab(id){document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===id));document.querySelectorAll('.view').forEach(x=>x.hidden=x.id!==id);}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>activateTab(b.dataset.tab)));
api('/api/admin/login').then(s=>{if(s.authenticated){showApp(true);refresh();refreshVercel();}}).catch(()=>{});
})();