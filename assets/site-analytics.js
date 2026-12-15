/* Anonymous site-wide counts. No form values, search queries, or full referrer URLs. */
(()=>{'use strict';
 if(document.currentScript?.hasAttribute('data-chimes-only'))return;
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
 function addLabNavigation(){
  const header=document.querySelector('header.lab-header');
  const previous=header?.querySelector(':scope > nav:not([data-language-control])');
  if(!previous||header.classList.contains('future-lab-header'))return;
  const base='/pec-ai-agent-training/';
  const pagePath=location.pathname;
  const page=pagePath.slice(base.length)||'index.html';
  const groups=[{"title":["作品","Works"],"pages":["works.html","worlds.html","yijian-app.html","ziwei-app.html","costume.html"],"items":[["全部作品","All works","works.html"],["AI 世界","AI Worlds","worlds.html"],["回來以後","Upon Returning","https://mm7382.github.io/future-world/",null,"2026-11-30"],["易見・2027 年度指南","YiJian · 2027 annual guide","yijian-app.html"],["時來・紫微","Shilai Zi Wei","ziwei-app.html"],["時來・紫微 2027 年度指南","Shilai Zi Wei · 2027 annual guide","https://mm7382.github.io/learn/2027-ziwei-year-guide.html","https://mm7382.github.io/learn/en/2027-ziwei-year-guide.html"],["古裝留影","Period Costume Portraits","costume.html"]]},{"title":["學習資源","Learning Resources"],"pages":["learning.html","tutorial-library.html"],"items":[["資源總覽","Learning overview","learning.html"],["最新教材","Latest lessons","learning.html#reading-latest"],["教材目錄","Lesson catalog","learning.html#reading-catalog"],["AI 學習雷達","AI Learning Radar","learning.html#learningRadar",null,"2026-12-02","ai-agent-daily.json"]]},{"title":["學習日誌","Learning Journal"],"pages":["journal.html"],"items":[["日誌總覽","Journal overview","journal.html"],["全部紀錄","All entries","journal.html#recent-notes",null,"2026-11-30","journal.html"],["AI Agent 實作與學習","AI agent practice and learning","journal.html#journal-path-ai"],["工程思維與工作方法","Engineering and work methods","journal.html#journal-path-engineering"],["近期工具實驗","Recent tool experiments","journal.html#tool-experiments"],["個人反思","Personal reflections","journal.html#reflections"]]},{"title":["關於本站","About this site"],"pages":["about.html","privacy.html"],"items":[["本站介紹","About Future Lab","about.html"],["隱私說明","Privacy","privacy.html"]]},{"title":["技術合作","Technical Collaboration"],"pages":["services.html"],"items":[["合作介紹","Collaboration overview","services.html"],["聯絡方式","Contact","services.html#project-contact"]]}];
  const activeLink=previous.querySelector('a[aria-current]');
  const activePage=activeLink ? new URL(activeLink.href).pathname.slice(base.length) : page;
  const style=document.createElement('style');
  style.textContent=".lab-header.future-lab-header {\n  position:relative; z-index:3; isolation:isolate; display:grid;\n  grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:.75rem 1rem;\n  padding:1rem 4vw; background:#0c141f !important; color:#f6e9d5 !important;\n  border-bottom:1px solid #755b38 !important; overflow:visible;\n}\n.future-lab-header > .lab-brand {grid-column:1;grid-row:1;color:inherit;text-decoration:none;}\n.future-lab-header > .site-language-bar {\n  grid-column:2;grid-row:1;justify-self:end;color:inherit;background:transparent;\n}\nheader.lab-header.future-lab-header > .site-language-bar button[aria-pressed=true] {background:#ead5ac;color:#0c141f;}\nheader.lab-header.future-lab-header > .lab-main-nav {\n  grid-column:1/-1;grid-row:2;position:relative;display:flex;align-items:center;\n  flex-wrap:wrap;min-width:0;gap:.25rem 1.35rem;\n}\n.future-lab-header .lab-main-nav :is(a,summary) {\n  color:inherit;font-size:.86rem;font-weight:550;line-height:1.5;text-decoration:none;\n}\n.future-lab-header .lab-main-nav :is(a,summary):is(:hover,[aria-current]) {\n  color:#ecc989;text-decoration:underline;text-underline-offset:.25em;\n}\n.future-lab-header .lab-nav-dropdown {position:relative;}\n.future-lab-header .lab-nav-dropdown summary {\n  display:flex;align-items:center;gap:.35rem;min-height:36px;cursor:pointer;list-style:none;\n}\n.future-lab-header .lab-nav-dropdown summary::-webkit-details-marker {display:none;}\n.future-lab-header .lab-nav-dropdown[open] summary {color:#ecc989;}\n.future-lab-header .lab-nav-options {\n  position:absolute;inset-block-start:100%;inset-inline-start:0;z-index:1;\n  width:max-content;min-width:12rem;max-width:min(19rem, 90vw);max-height:65vh;overflow-y:auto;margin:0;padding:.35rem;\n  list-style:none;background:#0c141f;border:1px solid #a58b5d;border-radius:.45rem;\n  box-shadow:0 .5rem 1.25rem #0007;\n}\n.future-lab-header .lab-nav-dropdown:last-child .lab-nav-options {inset-inline:auto 0;}\n.future-lab-header .lab-main-nav .lab-nav-options a {\n  font-size:.81rem;\n  display:flex;align-items:center;gap:.4rem;min-height:40px;padding:.2rem .65rem;border-radius:.25rem;\n}\n.future-lab-header .lab-nav-options a:is(:hover,:focus-visible) {background:#1d2a39;}\n.future-lab-header :is(a,summary,button):focus-visible {outline:2px solid #ecc989;outline-offset:2px;}\n.future-lab-header .lab-work-update {color:#ff8f91;font-size:.55rem;font-weight:700;white-space:nowrap;}\n.future-lab-header summary .lab-work-update {align-self:flex-start;}\nbody.journal-page:has(.future-lab-header) :is(.journal-press-index,.journal-contents > h2,.journal-contents > details:not([open])) {display:none;}\n@media(max-width:900px){\n  .future-lab-header .lab-nav-dropdown {position:static;}\n  .future-lab-header .lab-nav-dropdown .lab-nav-options {inset-inline-start:0;inset-inline-end:auto;}\n}\n@media(max-width:620px){\n  .lab-header.future-lab-header {padding:.65rem .85rem;gap:.45rem .65rem;}\n  header.lab-header.future-lab-header > .lab-main-nav {gap:.15rem .75rem;}\n  .future-lab-header .lab-main-nav :is(a,summary) {font-size:.82rem;}\n  .future-lab-header .lab-main-nav .lab-nav-options a {font-size:.78rem;}\n  .future-lab-header .lab-nav-dropdown .lab-nav-options {width:auto;max-width:none;inset-inline:0;}\n  .future-lab-header .lab-nav-dropdown summary,.future-lab-header .lab-nav-options a {min-height:44px;}\n}";
  document.head.append(style);
  const nav=document.createElement('nav');
  nav.className='lab-main-nav';
  nav.dataset.userContent='';
  const home=document.createElement('a');
  nav.append(home);
  if(activePage==='index.html')home.setAttribute('aria-current','page');
  const texts=[];
  const links=[];
  const badges=[];
  function addBadge(parent){
   const badge=document.createElement('span');
   badge.className='lab-work-update';
   badge.hidden=true;
   parent.append(badge);
   badges.push(badge);
   return badge;
  }
  function registerLink(link,zh,en,path,englishPath){
   const label=document.createElement('span');
   link.append(label);
   texts.push([label,zh,en]);
   links.push([link,path,englishPath]);
   link.href=new URL(path,new URL(base,location.origin)).href;
  }
  registerLink(home,'首頁','Home','index.html');
  const now=Date.now();
  const isRecent=(date)=>{
   if(!date)return false;
   const age=now-Date.parse(date.length===10?date+'T00:00:00+08:00':date);
   return age>=0&&age<30*86400000;
  };
  for(const group of groups){
   const details=document.createElement('details');
   details.className='lab-nav-dropdown';
   const summary=document.createElement('summary');
   const label=document.createElement('span');
   summary.append(label);
   texts.push([label,...group.title]);
   const sectionBadge=addBadge(summary);
   if(group.pages.includes(activePage)||group.pages.includes(page)||group.pages[0]==='journal.html'&&page.startsWith('journal-')){
    summary.setAttribute('aria-current','location');
   }
   const list=document.createElement('ul');
   list.className='lab-nav-options';
   details.append(summary,list);
   nav.append(details);
   for(const [zh,en,path,englishPath,date,feed] of group.items){
    const option=document.createElement('li');
    const link=document.createElement('a');
    registerLink(link,zh,en,path,englishPath);
    if(zh==='回來以後')link.dataset.returningLink='';
    if(path===page)link.setAttribute('aria-current','page');
    option.append(link);
    list.append(option);
    if(!date)continue;
    const badge=addBadge(link);
    const showUpdate=()=>{sectionBadge.hidden=false;badge.hidden=false;};
    if(isRecent(date)){showUpdate();continue;}
    if(!feed)continue;
    fetch(base+feed).then(response=>{
     if(!response.ok)return;
     if(feed.endsWith('.json'))return response.json().then(data=>{
      if(isRecent(data.updatedAt)||isRecent(data.generatedAt))showUpdate();
     });
     return response.text().then(html=>{
      const entries=new DOMParser().parseFromString(html,'text/html').querySelectorAll('main time[datetime]');
      if([...entries].some(entry=>isRecent(entry.dateTime)))showUpdate();
     });
    }).catch(()=>{});
   }
  }
  function renderLanguage(){
   const language=window.SiteLanguage?.language||new URLSearchParams(location.search).get('lang')||document.documentElement.lang;
   const english=/^en/i.test(language);
   nav.setAttribute('aria-label',english?'Main navigation':'主要分頁');
   for(const [element,zh,en] of texts)element.textContent=english?en:zh;
   for(const badge of badges){
    badge.textContent=english?'N':'新';
    badge.title=english?'Updated in the past 30 days':'近 30 天有更新';
   }
   for(const [link,path,englishPath] of links){
    const url=new URL(english&&englishPath?englishPath:path,new URL(base,location.origin));
    if(url.origin===location.origin&&url.pathname.startsWith(base))url.searchParams.set('lang',english?'en':'zh-Hant');
    if(link.href!==url.href)link.href=url.href;
   }
  }
  const closeMenus=(keep)=>{
   for(const menu of nav.querySelectorAll('details[open]'))if(menu!==keep)menu.open=false;
  };
  nav.addEventListener('toggle',event=>{
   if(event.target.matches('details[open]'))closeMenus(event.target);
  },true);
  nav.addEventListener('keydown',event=>{
   if(event.key!=='Escape')return;
   const menu=event.target.closest('details[open]');
   if(!menu)return;
   closeMenus();
   menu.querySelector('summary').focus();
  });
  document.addEventListener('click',event=>{
   if(!nav.contains(event.target)||event.target.closest('a'))closeMenus();
  });
  document.addEventListener('focusin',event=>{
   closeMenus(nav.contains(event.target)?event.target.closest('details'):null);
  });
  renderLanguage();
  previous.replaceWith(nav);
  header.classList.add('future-lab-header');
  document.addEventListener('site-language-change',renderLanguage);
 }
 if(labPage)afterDocument(()=>{
  addLabNavigation();
  addLabFooter();
 });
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
 const skybridgeArticle=['/pec-ai-agent-training/journal-dienach-3906.html','/pec-ai-agent-training/journal-dienach-3906-en.html'].includes(location.pathname);
 const beginnerQuiz=location.pathname==='/learn/first-lesson-quiz.html';
 const appPages={
  '/pec-ai-agent-training/yijian-app.html':{web:'/yijian-web/',id:'6816324095',alternateStore:'us'},
  '/pec-ai-agent-training/ziwei-app.html':{web:'/ziwei-web/',id:'6821574290'},
  '/learn/i-ching-line-names.html':{id:'6816324095'},
  '/learn/winter-solstice-hexagram-24.html':{id:'6816324095',feedCampaign:'yijian_winter_solstice_rss'},
  '/learn/en/winter-solstice-hexagram-24.html':{store:'us',id:'6816324095'},
  '/learn/i-ching-yong-jiu-yong-liu.html':{id:'6816324095'},
  '/learn/en/i-ching-casting-worksheet.html':{store:'us',id:'6816324095',feedCampaign:'yijian_en_casting_worksheet_rss'},
  '/learn/i-ching-casting-worksheet.html':{id:'6816324095',feedCampaign:'yijian_casting_worksheet_rss'},
  '/learn/en/how-to-read-hexagram-lines.html':{store:'us',id:'6816324095',feedCampaign:'yijian_english_lesson'},
  '/learn/yijian-beginner.html':{id:'6816324095',alternateStore:'cn'},
  '/learn/en/yijian-beginner.html':{store:'us',id:'6816324095'},
  '/learn/en/hexagram-63-vs-64.html':{store:'us',id:'6816324095'},
  '/learn/en/use-nine-use-six.html':{store:'us',id:'6816324095',feedCampaign:'yijian_use_nine_rss'},
  '/learn/en/ziwei-without-birth-time.html':{store:'us',id:'6821574290',feedCampaign:'ziwei_birth_time_rss'},
  '/learn/ziwei-without-birth-time.html':{id:'6821574290'},
  '/learn/ziwei-twelve-palaces.html':{id:'6821574290',eventId:'6835336177'},
  '/learn/en/ziwei-twelve-palaces.html':{store:'us',id:'6821574290',feedCampaign:'ziwei_four_positions_rss'},
  '/learn/ziwei-monthly/':{id:'6821574290',eventId:'6843914459',feedCampaign:'ziwei_january_monthly_rss'},
  '/learn/ziwei-monthly/index-en.html':{store:'us',id:'6821574290'},
  '/learn/ziwei-monthly/2026-12.html':{id:'6821574290'},
  '/learn/ziwei-monthly/2026-12-en.html':{store:'us',id:'6821574290'},
  '/yijian-web/cast/':{id:'6816324095'},
  '/yijian-web/cast/en/':{store:'us',id:'6816324095'},
  '/yijian-web/lessons/1/en/':{store:'us',id:'6816324095'},
  '/ziwei-web/':{store:'us',id:'6821574290',alternateStore:'tw'},
  '/ziwei-web/learn/L01/':{id:'6821574290'},
  '/ziwei-web/learn/L01/en/':{store:'us',id:'6821574290'},
  '/ziwei-web/learn/':{id:'6821574290'}
 };
 const appPage=appPages[location.pathname.replace(/\/index\.html$/, '/')];
 const isAppExercise=/^\/pec-ai-agent-training\/i-ching-vs-ziwei(?:-en)?\.html$/.test(location.pathname);
 // Each journal source has one measured next step, in either language.
 const journalBase='/pec-ai-agent-training/';
 const sourcePage=location.pathname.slice(journalBase.length);
 let journalTarget;
 if(location.pathname.startsWith(journalBase)){
  if(sourcePage==='journal.html')journalTarget=/^journal-[\w-]+\.html$/;
  else if(/^journal-is-the-future-written(?:-en)?\.html$/.test(sourcePage))journalTarget=/^\/future-world\/(?:en\/)?$/;
  else if(/^journal-connector-fit(?:-en)?\.html$/.test(sourcePage))journalTarget=/^pec-training\/learn-sculta(?:-en)?\.html$/;
 }
 const tracksOutbound=Boolean(journalTarget)||skybridgeArticle||beginnerQuiz||isAppExercise||Boolean(appPage);
 let outboundOpened=false;
 const quizStoreLinks='a[href="https://apps.apple.com/tw/app/id6816324095"],a[href="https://apps.apple.com/tw/app/id6821574290"]';
 const englishExerciseStoreLinks='a[href="https://apps.apple.com/app/id6816324095"],a[href="https://apps.apple.com/app/id6821574290"]';
 const appStoreUrl=appPage?'https://apps.apple.com/'+(appPage.store||'tw')+'/app/id'+appPage.id:'';
 const alternateStoreUrl=appPage?.alternateStore
  ? 'https://apps.apple.com/'+appPage.alternateStore+'/app/id'+appPage.id
  : '';
 const outboundSelector=appPage
  ? 'a[href="'+appStoreUrl+'"]'+(appPage.eventId?',a[href="'+appStoreUrl+'?eventid='+appPage.eventId+'"]':'')+(alternateStoreUrl?',a[href="'+alternateStoreUrl+'"]':'')
  : isAppExercise?quizStoreLinks+','+englishExerciseStoreLinks
  : beginnerQuiz?quizStoreLinks:'#dienach-skybridge a[data-track-skybridge]';
 function recordOutbound(event){
  if(!event.isTrusted||event.defaultPrevented||(event.type==='auxclick'&&event.button!==1))return;
  if(journalTarget){
   const link=event.target.closest?.('main a[href]');
   if(!link)return;
   const target=new URL(link.href);
   if(target.origin!==location.origin)return;
   const path=target.pathname.startsWith(journalBase)?target.pathname.slice(journalBase.length):target.pathname;
   if(!journalTarget.test(path))return;
  }else if(!event.target.closest?.(outboundSelector))return;
  outboundOpened=true;
  flush();
 }
 if(tracksOutbound){
  document.addEventListener('click',recordOutbound);
  document.addEventListener('auxclick',recordOutbound);
 }


 function guideAttribution(){
  if(location.pathname!=='/pec-ai-agent-training/ziwei-app.html'||!document.referrer)return;
  try{
   const from=new URL(document.referrer);
   if(from.origin===location.origin&&['/learn/how-to-choose-ziwei-app.html','/learn/en/how-to-choose-ziwei-app.html'].includes(from.pathname)){
    return {source:'future_lab',medium:'internal',campaign:'ziwei_guide'};
   }
  }catch{}
 }
 function nileStoryAttribution(path){
  const story=/^\/ai-world\/egypt-story\/(?:en\/)?(?:index\.html)?$/.test(path);
  const world=/^\/ai-world\/egypt(?:\/(?:index\.html)?)?$/.test(path);
  if(!story&&!world)return;
  const params=new URLSearchParams(location.search);
  const source=params.get('utm_source');
  const campaign=params.get('utm_campaign');
  if(world&&source==='future_lab'&&campaign==='nile_enter'){
   return {source,medium:'internal',campaign};
  }
  const media=new Map([['threads','social'],['line','messaging'],['reader_share','referral']]);
  const medium=media.get(source);
  const allowedCampaigns=story?['nile_story_a','nile_story_b']:['nile_enter_a','nile_enter_b'];
  if(medium&&allowedCampaigns.includes(campaign))return {source,medium,campaign};
 }
 function trafficAttribution(){
  const path=location.pathname;
  if(path.startsWith('/pec-ai-agent-training/')){
   const page=path.slice('/pec-ai-agent-training/'.length);
   const params=new URLSearchParams(location.search);
   const source=params.get('utm_source'),medium=params.get('utm_medium'),campaign=params.get('utm_campaign');
   if(medium==='internal'){
    if(page==='journal.html'&&campaign==='lab_follow'&&['eden_daily','lucy','skybridge','one_message','gap_tool'].includes(source))return {source,medium,campaign};
    if(page==='services.html'&&source==='gap_tool'&&campaign==='lab_project')return {source,medium,campaign};
    if(page==='connector-offset-clearance-calculator.html'&&source==='fit_notes'&&campaign==='lab_tools')return {source,medium,campaign};
    if(page==='journal-connector-fit-en.html'&&source==='gap_tool'&&campaign==='lab_tools')return {source,medium,campaign};
   }
   if(medium==='referral'&&source==='reader_share'){
    if(['daily-eden.html','daily-eden-en.html'].includes(page)&&campaign==='eden_daily')return {source,medium,campaign};
    if(['journal-return-dream.html','journal-return-dream-en.html'].includes(page)&&campaign==='skybridge_echo')return {source,medium,campaign};
   }
  }
  if(/^\/pec-ai-agent-training\/christmas-letter\/(?:en\/)?(?:index\.html)?$/.test(path)){
   const params=new URLSearchParams(location.search);
   if(params.get('utm_source')==='github'&&params.get('utm_medium')==='referral'&&params.get('utm_campaign')==='stocking_readme'){
    return {source:'github',medium:'referral',campaign:'stocking_readme'};
   }
   if(params.get('utm_source')==='reader_share'&&params.get('utm_medium')==='referral'&&params.get('utm_campaign')==='stocking_reader_copy'){
    return {source:'reader_share',medium:'referral',campaign:'stocking_reader_copy'};
   }
  }
  if(/^\/pec-ai-agent-training\/christmas-letter\/(?:index\.html)?$/.test(path)){
   const params=new URLSearchParams(location.search);
   if(params.get('utm_source')==='line'&&params.get('utm_campaign')==='christmas_prologue'){
    return {source:'line',medium:'messaging',campaign:'christmas_prologue'};
   }
   if(params.get('utm_source')==='short_video'&&params.get('utm_campaign')==='christmas_prologue'){
    return {source:'short_video',medium:'social',campaign:'christmas_prologue'};
   }
  }
  if(path==='/learn/en/ziwei-without-birth-time.html'){
   const params=new URLSearchParams(location.search);
   if(params.get('utm_source')==='github'&&params.get('utm_medium')==='referral'&&params.get('utm_campaign')==='ziwei_birth_time_lesson'){
    return {source:'github',medium:'referral',campaign:'ziwei_birth_time_lesson'};
   }
  }
  const appFeedCampaign=beginnerQuiz?'first_lesson_quiz':appPage?.feedCampaign;
  if(appFeedCampaign){
   const params=new URLSearchParams(location.search);
   if(params.get('utm_source')==='rss'&&params.get('utm_medium')==='referral'&&params.get('utm_campaign')===appFeedCampaign){
    return {source:'rss',medium:'referral',campaign:appFeedCampaign};
   }
  }
  if(path==='/pec-ai-agent-training/journal.html'){
   const params=new URLSearchParams(location.search);
   const source=params.get('utm_source');
   if(['vocus','medium','github'].includes(source)&&params.get('utm_medium')==='referral'&&params.get('utm_campaign')==='daily_journal'){
    return {source,medium:'referral',campaign:'daily_journal'};
   }
  }
  if(/^\/pec-ai-agent-training\/same-lucy(?:-en)?\.html$/.test(path)){
   const params=new URLSearchParams(location.search);
   const source=params.get('utm_source');
   if(['reader_share','rss'].includes(source)&&params.get('utm_medium')==='referral'&&params.get('utm_campaign')==='same_lucy'){
    return {source,medium:'referral',campaign:'same_lucy'};
   }
  }
  const shareCampaigns={
   '/pec-ai-agent-training/ai-agent-workflow-kit.html':'workflow_kit',
   '/pec-ai-agent-training/ai-task-brief.html':'ai_task_brief',
   '/pec-ai-agent-training/ai-task-brief-en.html':'ai_task_brief',
   '/pec-ai-agent-training/experiments/pyramid/visual-v2.html':'pyramid_replay',
   '/pec-ai-agent-training/ai-task-brief-challenge.html':'task_brief_challenge',
   '/pec-ai-agent-training/journal-i-swear-beyond-words-en.html':'feelings_beyond_words',
   '/pec-ai-agent-training/journal-connector-fit-en.html':'connector_fit_checklist',
  };
  const shareCampaign=shareCampaigns[path];
  if(shareCampaign){
   const params=new URLSearchParams(location.search);
   const source=params.get('utm_source');
   if(shareCampaign==='task_brief_challenge'&&source==='review_article'&&params.get('utm_medium')==='internal'&&params.get('utm_campaign')===shareCampaign){
    return {source,medium:'internal',campaign:shareCampaign};
   }
   const challengeReferral=shareCampaign==='task_brief_challenge'&&['reader_embed','github','rss','handout'].includes(source);
   const pyramidReferral=shareCampaign==='pyramid_replay'&&source==='github';
   const connectorReferral=shareCampaign==='connector_fit_checklist'&&source==='github';
   const allowed=source==='reader_share'||challengeReferral||pyramidReferral||connectorReferral;
   if(allowed&&params.get('utm_medium')==='referral'&&params.get('utm_campaign')===shareCampaign){
    return {source,medium:'referral',campaign:shareCampaign};
   }
  }
  const nileStory=nileStoryAttribution(path);
  if(nileStory)return nileStory;
  if(isAppExercise){
   const params=new URLSearchParams(location.search);
   const source=params.get('utm_source');
   if(['9to5mac','12rooms'].includes(source)&&params.get('utm_medium')==='referral'&&params.get('utm_campaign')==='app_exercise'){
    return {source,medium:'referral',campaign:'app_exercise'};
   }
  }
  if(isAppExercise&&document.referrer){
   const from=new URL(document.referrer);
   const guide=from.pathname.match(/^\/learn\/(en\/)?2027-(i-ching|ziwei)-year-guide\.html$/);
   if(from.origin===location.origin&&guide){
    const app=guide[2]==='i-ching'?'yijian':'ziwei';
    const language=guide[1]?'en':'zh';
    return {source:app+'_guide_'+language,medium:'internal',campaign:'app_exercise'};
   }
  }
  const isEdenReplay = /^\/pec-ai-agent-training\/eden-decision-replay(?:-en)?\.html$/.test(path);
  if(isEdenReplay){
   const params=new URLSearchParams(location.search);
   const source=params.get('utm_source');
   const campaign=params.get('utm_campaign');
   if(source==='rss'&&campaign==='eden_water_challenge'&&params.get('utm_medium')==='referral'){
     return {source,medium:'referral',campaign};
   }
   if(source==='yokily'&&campaign==='eden_replay'&&params.get('utm_medium')==='game_directory'){
    return {source,medium:'game_directory',campaign};
   }
   if(params.get('utm_medium')==='referral'){
    if(campaign==='eden_replay'&&['endless','still_online'].includes(source)){
     return {source,medium:'referral',campaign};
    }
    if(campaign==='eden_replay_result'&&source==='reader_share'){
     return {source,medium:'referral',campaign};
    }
   }
   if(document.referrer){
    const from=new URL(document.referrer);
    if(from.origin===location.origin&&['/pec-ai-agent-training/','/pec-ai-agent-training/index.html'].includes(from.pathname)){
     return {source:'future_lab_home',medium:'internal',campaign:'eden_replay'};
    }
   }
  }
  if(isEdenReplay||['/pec-ai-agent-training/eden-ai-agents-shelter-water.html','/pec-ai-agent-training/journal-ai-world-lab-civilization-test.html'].includes(path)){
   const params=new URLSearchParams(location.search);
   if(params.get('utm_source')==='reader_share'&&params.get('utm_campaign')==='eden_field_notes'){
    return {source:'reader_share',medium:'referral',campaign:'eden_field_notes'};
   }
  }
  if(appPage?.web&&document.referrer){
   const from=new URL(document.referrer);
   if(from.origin===location.origin&&from.pathname.startsWith(appPage.web)){
    return {source:'app_web',medium:'internal',campaign:'app_web_to_ios'};
   }
  }
  return guideAttribution();
 }
 function flush(){if(sent||blocked())return;sent=true;session.lastSeen=Date.now();write(sessionKey,session);
  const payload={type:'page_summary',occurredAt:viewedAt,page:{path:window.location.pathname,title:window.location.pathname},detail:{visitorId:visitor.id,sessionId:session.id,referrer:session.referrer,utm:trafficAttribution(),contentType:'other',...(tracksOutbound?{outboundClicks:Number(outboundOpened)}:{})},userAgent:navigator.userAgent,language:navigator.language};
  try{fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload),keepalive:true}).catch(()=>{})}catch{}
 }
 window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(!tracksOutbound&&document.visibilityState==='hidden')flush()});
 window.addEventListener('pageshow',e=>{if(e.persisted){sent=false;outboundOpened=false;viewedAt=new Date().toISOString()}});
 window.MALAnalytics={flush,isExcluded:excluded,setExcluded:value=>{try{localStorage.setItem(excludedKey,String(!!value))}catch{}},recordAction:()=>{},recordSearch:()=>{}};
 const addNotice=()=>{if(document.querySelector('.mal-privacy-notice'))return;const f=document.createElement('footer');f.className='mal-privacy-notice';f.style.cssText='padding:20px;margin-top:24px;text-align:center;font:12px/1.7 system-ui;color:inherit';const a=document.createElement('a');a.href='/pec-ai-agent-training/privacy.html';a.textContent='匿名流量統計與隱私說明';f.append(a);document.body.append(f)};
 if(!labPage)afterDocument(addNotice);
})();

/* Seasonal audio for the Future Lab Christmas pages. Independent of analytics. */
(() => {
 'use strict';
 const lab = '/pec-ai-agent-training/';
 const story = '/future-world/';
 const page = location.pathname.replace(/\/index\.html$/, '/');
 const pages = new Set([
  lab, ...['works', 'worlds', 'learning', 'journal', 'about', 'services',
   'yijian-app', 'ziwei-app', 'costume', 'privacy'].map(name => lab + name + '.html'),
  lab + 'christmas-letter/', lab + 'christmas-letter/en/', story, story + 'en/'
 ]);
 if (!pages.has(page)) return;

 function mount() {
  if (document.getElementById('christmas-chimes')) return;
  const key = 'futureLab.christmasChimes';
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  let pageActive = true;
  let starting = false;
  let playing = false;
  let needsGesture = false;
  const music = new Audio();
  music.hidden = true;
  music.loop = true;
  music.preload = enabled ? 'auto' : 'none';
  music.src = '/assets/future-lab-deck-the-halls.m4a';

  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'christmas-chimes';
  button.dataset.userContent = '';
  button.style.cssText = 'position:fixed;z-index:19;bottom:calc(.65rem + env(safe-area-inset-bottom));left:calc(.65rem + env(safe-area-inset-left));min-height:44px;padding:.45rem .75rem;border:1px solid #d5b888;border-radius:4px;background:#43141d;color:#fff4e2;font:600 .82rem/1.25 system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px #0003';
  document.body.append(music, button);

  const credit = document.createElement('p');
  credit.id = 'christmas-music-credit';
  credit.dataset.userContent = '';
  credit.style.cssText = 'margin:0;padding:.45rem 4vw;color:#f6e9d2;background:#380f18;text-align:center;font:400 .75rem/1.5 system-ui';
  credit.innerHTML = '<a style="color:inherit" href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100368">“Deck the Halls B” · Kevin MacLeod (incompetech.com)</a> · <a style="color:inherit" rel="license" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> <span></span>';
  const changes = credit.lastElementChild;
  (document.querySelector('.lab-traffic-footer,footer') || button).after(credit);

  function canPlay() {
   return enabled && pageActive && !document.hidden &&
    !Array.from(document.querySelectorAll('video, audio')).some(media =>
     media !== music && !media.paused && !media.ended && !media.muted && media.volume > 0);
  }

  function updateButton() {
   const english = document.documentElement.lang.toLowerCase().startsWith('en');
   const creditNote = english ? '(level and fades adjusted)' : '（已調整音量與淡入淡出）';
   if (changes.textContent !== creditNote) changes.textContent = creditNote;
   const shouldStart = enabled && music.paused && canPlay();
   const label = shouldStart
    ? (english ? 'Play Christmas music' : '播放聖誕配樂')
    : english ? (enabled ? 'Music on' : 'Music off') : (enabled ? '聖誕配樂 開' : '聖誕配樂 關');
   if (button.textContent !== label) button.textContent = label;
   button.setAttribute('aria-pressed', String(enabled));
   button.dataset.playback = !enabled ? 'off' : playing && !music.paused ? 'playing' : 'waiting';
   const title = english
    ? (enabled && !shouldStart ? 'Mute Christmas music' : 'Play Christmas music')
    : (enabled && !shouldStart ? '關閉聖誕配樂' : '播放聖誕配樂');
   if (button.title !== title) button.title = title;
  }

  function syncPlayback(userGesture = false) {
   if (!canPlay()) {
    music.pause();
    playing = false;
   } else if (music.paused && (userGesture === true || (!starting && !needsGesture))) {
    starting = true;
    music.play().then(() => {
     needsGesture = false;
    }, error => {
     if (error.name === 'NotAllowedError') needsGesture = true;
    }).finally(() => {
     starting = false;
     updateButton();
    });
   }
   updateButton();
  }

  music.addEventListener('playing', () => {
   playing = true;
   syncPlayback();
  });
  for (const event of ['pause', 'waiting', 'error']) {
   music.addEventListener(event, () => {
    playing = false;
    updateButton();
   });
  }
  button.addEventListener('click', () => {
   // A blocked autoplay must use this gesture to start, without saving "off".
   if (!enabled || !music.paused || !canPlay()) {
    enabled = !enabled;
    try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
   }
   syncPlayback(true);
  });
  for (const event of ['touchend', 'click', 'keydown']) {
   document.addEventListener(event, e => {
    if (e.isTrusted && !button.contains(e.target)) syncPlayback(true);
   }, true);
  }
  for (const event of ['play', 'pause', 'ended', 'volumechange', 'emptied']) {
   document.addEventListener(event, e => { if (e.target !== music) syncPlayback(); }, true);
  }
  document.addEventListener('visibilitychange', syncPlayback);
  addEventListener('pagehide', () => {
   pageActive = false;
   syncPlayback();
  });
  addEventListener('pageshow', () => {
   pageActive = true;
   syncPlayback();
  });
  addEventListener('storage', e => {
   if (e.key !== key) return;
   enabled = e.newValue !== 'off';
   syncPlayback();
  });
  new MutationObserver(updateButton).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  syncPlayback();
 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
 else mount();
})();
