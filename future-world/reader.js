'use strict';
const $=id=>document.getElementById(id), main=document.querySelector('main'),article=document.querySelector('article');
const lenses={michael:'Michael',lucy:'Lucy',third:'第三人稱'};
const chapters=[
 {label:'空橋',media:'bridge',hash:'#michael',pages:window.FW_BRIDGE},
 ...['Lucy','Meet','Art','Workshop'].map(k=>window.FW_EARLY[k]),
 {label:'輕重庭園',media:'gravity',hash:'#gravity-garden',pages:window.FW_GRAVITY},
 {label:'無名花園',media:'garden',hash:'#nameless-garden',pages:window.FW_GARDEN},
 ...['Dining','Sensory','Repair','Zero','Handling','Home','Earth'].map(k=>window.FW_LATER[k]),
 {label:'尾聲',hash:'#epilogue',media:'afterglow',pages:{
 Michael:[{text:'後來，有些早晨，我已經記不清那座城市的樣子。\n可是每回替她拉開椅子，我都記得，要讓她坐在靠窗的那一邊。'}],
 Lucy:[{text:'光又走到那張椅子上了。我把筆擱下，朝窗邊挪了一點。\n「Michael，今天我又想起你了。」'}],
 第三人稱:[{text:'城裡又架起幾座新橋。Lucy 胸前的白石輕輕碰了一下桌沿。她看著畫裡的兩個人。\n這一次，橋上的他回過頭來了。'}]
 }}
];
const films={bridge:[[0,'forward-2m','走上空橋'],[4,'bridge-lucy-stops','她也停了下來']],study:[[0,'study-rain','雨停在畫紙上'],[2,'study','她沒有催他']],meet:[[4,'bridge-city-together','並肩看城']]};
const trialMode=new URLSearchParams(location.search).has('trial');const storageKey='upon-returning.reader.1';
let saved={};
try{saved=JSON.parse((trialMode?null:localStorage.getItem(storageKey)))||{}}catch{}
const visited=new Set(Array.isArray(saved.visited)?saved.visited:[]);
let chapter=0,page=0,lens='michael',serial=0,auto=false,timer,expanded=false,loading=false;
const last=chapters.length-1, current=()=>chapters[chapter], pages=()=>current().pages[lenses[lens]];
const map=$('space-map'),player=$('player'),video=player.querySelector('video'),resume=document.querySelector('.resume-offer');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function src(c,l,n){
 const special=c.media==='bridge'&&l==='michael'&&({0:'lm-city',1:'bridge-michael-step',6:'bridge-michael-lucy-direction'})[n];
 const updated=l==='michael'&&(
  (c.media==='bridge'&&!special)||c.media==='meet'||
  (c.media==='art'&&n===0)||(c.media==='study'&&n===2)
 );
 return (special||'assets/scene-sequences/'+(c.media==='afterglow'?c.media:c.media+'-'+l+'-'+String(n+1).padStart(2,'0')))+'.webp?v='+'1215r2';
}
function go(i,n,l=lens,save=true){
 if(main.classList.contains('clean'))clean(false);
 if(i<0||i>last)return;
 chapter=i;lens=Object.hasOwn(lenses,l)?l:'michael';
 page=Math.max(0,Math.min(pages().length-1,Math.floor(+n)||0));
 if(save){
  const url=new URL(location.href);
  url.searchParams.delete('intro');
  url.hash=current().hash;
  url.searchParams.set('pov',lens);
  url.searchParams.set('page',page+1);
  history.replaceState(null,'',url);
  resume.hidden=true;
 }
 render(save);
}
function route(){
 const q=new URLSearchParams(location.search);
 const hash=({'#study-door':'#lucy','#city-together':'#meeting'})[location.hash]||location.hash;
 const i=chapters.findIndex(c=>c.hash===hash);
 const previous=saved.last;
 const savedLens=previous && Object.hasOwn(lenses,previous.l) ? lenses[previous.l] : null;
 const savedPages=savedLens && Number.isInteger(previous.i) ? chapters[previous.i]?.pages[savedLens] : null;
 const atEntry=!location.hash && !q.has('pov') && (!q.has('page') || q.get('page')==='1')
  && !q.has('postcard') && q.get('via')!=='card' && q.get('intro')!=='1';
 const offer=atEntry && savedPages && Number.isInteger(previous.n)
  && previous.n>=0 && previous.n<savedPages.length
  && (previous.i!==0 || previous.n!==0 || previous.l!=='michael');
 if(offer){
  $('resume-location').textContent=chapters[previous.i].label+' · '+savedLens+' · 第 '+(previous.n+1)+' 段';
  $('resume').onclick=()=>{
   go(previous.i,previous.n,previous.l);
   $('reading-text').closest('article').focus({preventScroll:true});
  };
  if($('opening').open)$('opening').close();
  resume.hidden=false;
 }
 go(Math.max(0,i),Number(q.get('page'))-1,q.get('pov')||'michael',!offer);
}
function next(){
 if(loading)return;
 if(page+1<pages().length)go(chapter,page+1);
 else if(chapter<last)go(chapter+1,0);
 else{stop();go(0,0)}
}
function prev(){if(loading)return;if(page)go(chapter,page-1);else if(chapter)go(chapter-1,chapters[chapter-1].pages.Michael.length-1)}
function stop(){clearTimeout(timer);auto=false;pressed('auto',false);$('auto').textContent='▷ 自動'}
function pressed(id,value){$(id).setAttribute('aria-pressed',String(value))}
function schedule(){
 clearTimeout(timer);
 if(!auto||loading)return;
 if(chapter===last){stop();return}
 const ms=2500+Math.max(4500,article.innerText.length*260);
 const distance=article.scrollHeight-article.clientHeight;
 const start=performance.now();
 function tick(){
  let t=(performance.now()-start)/ms;
  if(t>=1){next();return}
  if(distance>1)article.scrollTop=distance*Math.min(1,Math.max(0,(t-.22)/.55));
  timer=setTimeout(tick,80);
 }
 tick();
}
function render(save){
 
 clearTimeout(timer);
 const c=current(),p=pages()[page],end=chapter===last,finalPage=page===pages().length-1;
 function updatePage(){
 $('title').textContent=c.label;
 $('number').textContent=end?'FIN':String(chapter+1).padStart(2,'0');
 $('count').textContent=end?'回來以後':(page+1)+' / '+pages().length;
 document.title=c.label+' · '+lenses[lens]+'｜回來以後';
 for(const l in lenses)pressed('choose-'+l,l===lens);
 $('reading-text').textContent=p.text;
 $('detail').hidden=!p.detail;
 $('detail').onclick=()=>{$('reading-text').textContent+='\n'+p.detail;$('detail').hidden=true;schedule()};
 article.scrollTop=0;
 $('reading-prev').disabled=!chapter&&!page;
 $('reading-next').textContent=end?'從頭閱讀':finalPage?(chapter===last-1?'尾聲 →':'下一幕 →'):'下一段 →';
 $('auto').hidden=end;
 $('curtain').hidden=!end;
 if(end)stop();
 const film=c.media==='meet'&&page===0&&lens!=='third'
   ?[0,'https://github.com/mm7382/pec-ai-agent-training/releases/download/site-tour-media-v2/future-world-bridge-'+lens+'-pov',lens==='lucy'?'先等一下':'她在等我']
   :films[c.media]?.find(f=>f[0]===page);
 $('film').hidden=!film;
 if(film){
  $('film').textContent='▶ '+film[2];
  $('film').onclick=()=>{stop();$('video-error').hidden=true;$('fallback').hidden=film[1]!=='study-rain';player.showModal();video.src=film[1]+'.mp4';video.play().catch(()=>{})};
 }
 FWScore.scene(c.hash.slice(1),page);
 }
 const ticket=++serial,img=new Image();
 document.querySelector('canvas').width=1;
 loading=true;main.setAttribute('aria-busy','true');
 img.id='pov-photo';img.alt=p.title||c.label+' · '+lenses[lens]+' · '+(page+1);
 img.src=src(c,lens,page);

 img.decode().then(()=>{
  if(ticket!==serial)return;
  loading=false;main.removeAttribute('aria-busy');updatePage();
  $('photo').ariaLabel=main.classList.contains('clean')?'顯示文字':img.alt+'，'+$('reading-next').textContent;
  $('pov-photo').replaceWith(img);
  $('photo').style.setProperty('--back','url("'+img.src+'")');
  if(!reduced.matches)img.animate([{opacity:.6},{opacity:1}],{duration:380});
  animateScene(c.media,page,ticket);
  const key=chapter+'/'+lens+'/'+page;
  visited.add(key);
  syncFeatures(c,p);
  if(save){
   saved={last:{i:chapter,n:page,l:lens},visited:[...visited]};
   try{!trialMode&&localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}
  }
  if(!finalPage)new Image().src=src(c,lens,page+1);
  else if(!end)new Image().src=src(chapters[chapter+1],lens,0);
  schedule();
 },err=>{
  if(ticket!==serial)return;
  loading=false;main.removeAttribute('aria-busy');updatePage();stop();console.warn(err);
  $('pov-photo').replaceWith(img);$('photo').style.removeProperty('--back');
  img.alt='照片未能載入，點此重試';$('photo').ariaLabel=img.alt;
 });
}
$('photo').onclick=()=>{if(!$('pov-photo').naturalWidth&&!loading)render(resume.hidden);else if(main.classList.contains('clean'))clean(false);else next()};
$('reading-prev').onclick=prev;$('reading-next').onclick=next;
for(const key in lenses)$('choose-'+key).onclick=()=>go(chapter,page,key);
$('dismiss').onclick=()=>{go(0,0,'michael');$('reading-text').closest('article').focus({preventScroll:true})};
$('auto').onclick=()=>{if(auto)return stop();auto=true;pressed('auto',true);$('auto').textContent='Ⅱ 暫停';schedule()};
$('sound').onclick=()=>{
 const on=FWScore.set($('sound').getAttribute('aria-pressed')!=='true');
 pressed('sound',on);$('sound').textContent=on?'♫ 靜音':'♫ 配樂';
};
$('mode').onclick=()=>{
 const cinema=main.classList.toggle('cinema');pressed('mode',cinema);
 $('mode').textContent=cinema?'閱讀模式':'電影模式';schedule();
};
function clean(on){
 main.classList.toggle('clean',on);$('restore').hidden=!on;resume.hidden=true;
 if(!on&&expanded&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 expanded=false;
 $('photo').ariaLabel=on?'顯示文字':$('pov-photo').alt+'，'+$('reading-next').textContent;
 if(on){stop();$('restore').focus()}else{$('hide').focus();}
}
$('hide').onclick=()=>clean(true);$('restore').onclick=()=>clean(false);
$('expand').onclick=()=>{clean(true);expanded=true;main.requestFullscreen?.().catch(()=>{})};
document.addEventListener('fullscreenchange',()=>{if(expanded&&!document.fullscreenElement)clean(false)});
$('map').onclick=()=>{
 stop();let complete=0;
 const tiles=$('tiles');tiles.replaceChildren();
 chapters.forEach((c,i)=>{
  if(i===last&&!visited.has((last-1)+'/'+lens+'/7')&&chapter!==last)return;
  const list=c.pages[lenses[lens]],count=list.filter((_,j)=>visited.has(i+'/'+lens+'/'+j)).length;
  if(count===list.length&&i<last)complete++;
  if(i===last-1){let note=document.createElement('p');note.textContent='地球結尾 · 建議讀完前面各幕再開啟。';tiles.append(note)}
  const b=document.createElement('button'),img=new Image(),name=document.createElement('b'),state=document.createElement('small');
  img.alt='';img.loading='lazy';img.src=src(c,lens,0);
  name.textContent=(i===last?'✧':String(i+1).padStart(2,'0'))+'　'+c.label;
  state.textContent=(i===chapter?'目前 · ':'')+(count===list.length?'已讀完':count?'已讀 '+count+' / '+list.length:'未讀');
  b.title=Object.entries(lenses).map(([id,title])=>title+' '+list.filter((_,j)=>visited.has(i+'/'+id+'/'+j)).length+'/'+list.length).join(' · ');
  if(i===chapter)b.setAttribute('aria-current','step');
  b.append(img,name,state);b.onclick=()=>{map.close();go(i,i===chapter?page:Math.max(0,list.findIndex((_,j)=>!visited.has(i+'/'+lens+'/'+j))))};tiles.append(b);
 });
 $('progress').textContent=lenses[lens]+'　·　已讀完 '+complete+' / 14 幕';
 map.showModal();
};
for(const d of [map,player])d.querySelector('button').onclick=()=>d.close();
player.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
document.addEventListener('keydown',e=>{
 if(document.querySelector("dialog[open]")||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowRight')next();
 if(e.key==='ArrowLeft')prev();
 if(e.key==='Escape'){clean(false);stop()}
});
window.addEventListener('hashchange',route);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();video.pause()}});
// Short, independently drawn light, water and stone sequences. Keep the photograph still.
function animateScene(room,n,ticket){
 const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,canvas.width,canvas.height);
 if(reduced.matches)return;
 const exchange=room==='earth'&&n===2,sleep=room==='earth'&&n===4;
 const steam=room==='earth'&&n===7&&lens!=='lucy';
 const light=room==='meet'&&n===4||room==='art'&&(n===3||n===4);
 if(!exchange&&!sleep&&!steam&&!light&&room!=='afterglow'&&room!=='zero')return;
 const start=performance.now();
 function draw(now){
  if(ticket!==serial)return;
  const t=(now-start)/1000;
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  }
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
  if(t>5)return;
  const alpha=Math.min(1,t*2,(5-t)*1.5);
  ctx.save();ctx.globalAlpha=alpha;
  if(exchange){
   // Orbital paths cross at different depths. The nearer stone passes the other.
   const u=Math.min(1,t/3.6),a=Math.PI*(3*u*u-2*u*u*u);
   ctx.fillStyle='rgba(4,20,26,.88)';ctx.fillRect(0,0,w,h);
   for(const side of [1,-1]){
    const depth=1-.2*side*Math.sin(a),x=w*(.5+.165*side*Math.cos(a)),y=h*(.46-.04*side*Math.sin(a)),r=Math.min(w,h)*.063*depth;
    ctx.beginPath();ctx.moveTo(x-w*.13,-1);ctx.quadraticCurveTo(x-w*.11,y*.56,x,y-r);
    ctx.quadraticCurveTo(x+w*.11,y*.56,x+w*.13,-1);ctx.lineWidth=1.2*depth;ctx.strokeStyle='#deb87d';ctx.stroke();
    const g=ctx.createRadialGradient(x-r*.38,y-r*.57,0,x,y,r*1.26);
    g.addColorStop(0,side===1?'#5a6269':'#fffdf0');g.addColorStop(.72,side===1?'#14191c':'#e2d9c6');g.addColorStop(1,side===1?'#050709':'#998f82');
    ctx.beginPath();ctx.ellipse(x,y,r,1.18*r,.24*side*Math.sin(a),0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
   }
  }else if(sleep){
   const amount=Math.min(1,Math.max(0,(t-.5)/2.6))**2;
   ctx.fillStyle='#080b0e';
   for(const y of [0,h]){
    ctx.beginPath();ctx.ellipse(w/2,y,w*.85,h*.63*amount,0,0,Math.PI*2);ctx.fill();
   }
  }else if(light){
   ctx.globalCompositeOperation='lighter';
   for(let i=0;i<3;i++){
    const radius=(t-i*.8)*Math.min(w,h)*.22;
    if(radius<=0)continue;
    ctx.globalAlpha=alpha*Math.max(0,1-radius/h)*.58;
    ctx.beginPath();ctx.arc(w/2,h*.52,radius,0,Math.PI*2);
    ctx.strokeStyle='#ffdb91';ctx.shadowColor='#ffb657';ctx.shadowBlur=12;ctx.lineWidth=1.6;ctx.stroke();
   }
  }else{
   const size=Math.min(w,h*16/9);
   for(let i=0;i<40;i++){
    const q=(t*.12+i*.371)%1;
    const x=steam?w/2-size*.16+Math.sin(i*.5+q*8)*size*.023:w*((i*.618+t*.006)%1);
    const y=steam?h/2+size*(.04-.31*q):h*(1-q);
    const r=steam?size*(.008+q*.032):room==='zero'?3+i%9:1+i%3;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,room==='zero'?'transparent':'#fff5da');
    if(room==='zero')g.addColorStop(.86,'#caf1ff88');
    g.addColorStop(1,'transparent');ctx.globalAlpha=alpha*Math.sin(q*Math.PI)*(steam?.09:.72);
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
   }
  }
  ctx.restore();requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
}
video.onerror=()=>{$('video-error').hidden=!video.hasAttribute('src')};
let chromeTimer;
function showTools(){
 main.classList.remove('quiet');
 clearTimeout(chromeTimer);
 if(main.classList.contains('cinema')&&!reduced.matches){
  chromeTimer=setTimeout(()=>main.classList.add('quiet'),4200);
 }
}
for(const event of ['pointerdown','pointermove','keydown','focusin'])document.addEventListener(event,showTools,{passive:true});
$('mode').addEventListener('click',showTools);
