/* Anonymous site-wide counts. No form values, search queries, or full referrer URLs. */
(()=>{'use strict';
 if(window.__malSiteAnalytics)return;window.__malSiteAnalytics=true;
 const labPage=location.pathname.startsWith('/pec-ai-agent-training/');
 if(labPage&&!document.getElementById('future-lab-typography')){
  const typography=document.createElement('link');
  typography.id='future-lab-typography';
  typography.rel='stylesheet';
  typography.href='/assets/future-lab-c2.css?v=20261202';
  typography.referrerPolicy='no-referrer';
  document.head.append(typography);
 }
 const afterDocument=(callback)=>{
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',callback,{once:true});
  else callback();
 };
 function addLabFooter(){
  const privacyPath='/pec-ai-agent-training/privacy.html';
  const footer=document.querySelector('.mal-privacy-notice')||document.createElement('footer');
  footer.classList.add('mal-privacy-notice','lab-traffic-footer');
  footer.style.cssText+=';display:flex;flex-wrap:wrap;align-items:baseline;justify-content:flex-end;gap:.25rem .9rem;padding:.45rem 4vw;font:400 .75rem/1.5 system-ui;';
  const privacy=footer.querySelector('a[href$="privacy.html"]')||document.createElement('a');
  privacy.style.textDecoration='underline';
  const traffic=document.createElement('span');
  traffic.setAttribute('data-user-content','');
  traffic.innerHTML='<span data-label="visitors"></span> <strong data-count="visitors">—</strong> <span aria-hidden="true">·</span> <span data-label="views"></span> <strong data-count="views">—</strong>';
  const source=document.createElement('details');
  source.setAttribute('data-user-content','');
  source.innerHTML='<summary style="cursor:pointer;text-decoration:underline"></summary><span></span>';
  privacy.setAttribute('data-user-content','');
  footer.append(traffic,source,privacy);
  if(!footer.isConnected)document.body.append(footer);
  const labels=traffic.querySelectorAll('[data-label]');
  const counters=traffic.querySelectorAll('[data-count]');
  let totals;
  function renderFooter(){
   const query=new URLSearchParams(location.search).get('lang');
   const lang=window.SiteLanguage?.language||(query||document.documentElement.lang);
   const english=/^en/i.test(lang);
   const words=english
    ? {visitors:'Total visitors',views:'Total page views',source:'Data source',privacy:'Privacy',description:'Future Lab anonymous traffic analytics, aggregated on Cloudflare.'}
    : {visitors:'累積訪客',views:'累積頁面瀏覽',source:'資料來源',privacy:'隱私說明',description:'未來實驗室匿名流量統計，由 Cloudflare 提供彙總。'};
   for(const label of labels)label.textContent=words[label.dataset.label];
   source.firstElementChild.textContent=words.source;
   source.lastElementChild.textContent=words.description;
   privacy.textContent=words.privacy;
   privacy.href=privacyPath+'?lang='+(english?'en':'zh-Hant');
   const formatter=new Intl.NumberFormat(english?'en':'zh-Hant');
   for(const counter of counters){
    const raw=totals?.[counter.dataset.count];
    const count=typeof raw==='string'&&/^\d+$/.test(raw)?Number(raw):raw;
    counter.textContent=Number.isSafeInteger(count)&&count>=0?formatter.format(count):'—';
   }
  }
  renderFooter();
  document.addEventListener('site-language-change',renderFooter);
  fetch('https://pec-site-totals.cl3kx7.workers.dev/',{cache:'no-store'})
   .then(response=>response.ok?response.json():null)
   .then(data=>{if(data?.ok){totals=data;renderFooter()}},()=>{});
 }
 if(labPage)afterDocument(addLabFooter);
 const endpoint='https://pec-training-events.cl3kx7.workers.dev';
 const excludedKey='mal.analyticsExcluded.v1',visitorKey='mal.siteVisitor.v2',sessionKey='mal.siteSession.v2';
 const lifetime=90*86400000,idle=30*60000;let sent=false,visitor,session;
 const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const excluded=()=>{try{return localStorage.getItem(excludedKey)==='true'}catch{return true}};
 const blocked=()=>excluded()||window.location.hostname!=='mm7382.github.io'||/bot|crawler|spider|headlesschrome|lighthouse/i.test(navigator.userAgent);
 if(blocked())return;
 const now=Date.now();visitor=read(visitorKey);if(!visitor?.id||visitor.expiresAt<now){visitor={id:crypto.randomUUID(),expiresAt:now+lifetime};write(visitorKey,visitor)}
 session=read(sessionKey);if(!session?.id||now-session.lastSeen>=idle){let ref='';try{const u=new URL(document.referrer);if(u.hostname!=='mm7382.github.io')ref=u.origin}catch{}session={id:crypto.randomUUID(),lastSeen:now,referrer:ref}}
 session.lastSeen=now;write(sessionKey,session);
 let viewedAt=new Date().toISOString();

 function guideAttribution(){
  if(location.pathname!=='/pec-ai-agent-training/ziwei-app.html'||!document.referrer)return;
  try{
   const from=new URL(document.referrer);
   if(from.origin===location.origin&&['/learn/how-to-choose-ziwei-app.html','/learn/en/how-to-choose-ziwei-app.html'].includes(from.pathname)){
    return {source:'future_lab',medium:'internal',campaign:'ziwei_guide'};
   }
  }catch{}
 }
 function trafficAttribution(){
  const path=location.pathname;
  if(['/pec-ai-agent-training/eden-ai-agents-shelter-water.html','/pec-ai-agent-training/journal-ai-world-lab-civilization-test.html','/pec-ai-agent-training/eden-decision-replay.html','/pec-ai-agent-training/eden-decision-replay-en.html'].includes(path)){
   const params=new URLSearchParams(location.search);
   if(params.get('utm_source')==='reader_share'&&params.get('utm_campaign')==='eden_field_notes'){
    return {source:'reader_share',medium:'referral',campaign:'eden_field_notes'};
   }
  }
  return guideAttribution();
 }
 function flush(){if(sent||blocked())return;sent=true;session.lastSeen=Date.now();write(sessionKey,session);
  const payload={type:'page_summary',occurredAt:viewedAt,page:{path:window.location.pathname,title:window.location.pathname},detail:{visitorId:visitor.id,sessionId:session.id,referrer:session.referrer,utm:trafficAttribution(),contentType:'other'},userAgent:navigator.userAgent,language:navigator.language};
  try{fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload),keepalive:true}).catch(()=>{})}catch{}
 }
 window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
 window.addEventListener('pageshow',e=>{if(e.persisted){sent=false;viewedAt=new Date().toISOString()}});
 window.MALAnalytics={flush,isExcluded:excluded,setExcluded:value=>{try{localStorage.setItem(excludedKey,String(!!value))}catch{}},recordAction:()=>{},recordSearch:()=>{}};
 const addNotice=()=>{if(document.querySelector('.mal-privacy-notice'))return;const f=document.createElement('footer');f.className='mal-privacy-notice';f.style.cssText='padding:20px;margin-top:24px;text-align:center;font:12px/1.7 system-ui;color:inherit';const a=document.createElement('a');a.href='/pec-ai-agent-training/privacy.html';a.textContent='匿名流量統計與隱私說明';f.append(a);document.body.append(f)};
 if(!labPage)afterDocument(addNotice);
})();
