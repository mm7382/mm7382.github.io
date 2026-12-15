'use strict';
const opening=$('opening'),extras=$('extras'),hiddenStory=$('hidden-story');
let noticeTimer;
function notice(text){
 $('notice').textContent=text;$('notice').hidden=false;
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,4500);
}
const openingText=['你還記得我嗎？','沒關係。','這一次，我們可以重新認識。'];
const introVideo=opening.querySelector('video'),introLine=opening.querySelector('p');
let introTimers=[],soundBefore=false;
function intro(){
 stop();soundBefore=$('sound').getAttribute('aria-pressed')==='true';
 introVideo.removeAttribute('src');introVideo.load();
 opening.classList.remove('playing');introLine.textContent='她問我還記不記得她。那是我第一次見到她。';
 opening.showModal();
}
$('start').onclick=()=>{
 opening.classList.add('playing');
 introVideo.src='forward-2m.mp4';introVideo.play().catch(()=>{});
 if(!reduced.matches)introVideo.animate([{opacity:0},{opacity:.56,offset:.3},{opacity:.56,offset:.78},{opacity:0}],{duration:3800});
 FWScore.set(true);
 function line(i){
  introLine.textContent=openingText[i];
  if(!reduced.matches)introLine.animate([{opacity:0},{opacity:1}],{duration:700});
 }
 line(0);
 introTimers=[setTimeout(()=>{
  introVideo.src='bridge-lucy-stops.mp4';introVideo.play().catch(()=>{});
  if(!reduced.matches)introVideo.animate([{opacity:0},{opacity:.56,offset:.2},{opacity:.56,offset:.86},{opacity:0}],{duration:8300,fill:'forwards'});
  line(1);
 },3800),setTimeout(()=>line(2),6800),setTimeout(()=>{
  opening.classList.remove('playing');$('start').hidden=true;introLine.textContent='';
 },12100),setTimeout(()=>opening.close(),15000)];
};
$('skip').onclick=()=>opening.close();
opening.onclose=()=>{
 introTimers.forEach(clearTimeout);introVideo.pause();introVideo.getAnimations().forEach(a=>a.cancel());FWScore.set(soundBefore);
 $('start').hidden=false;
 try{localStorage.setItem('returning.intro','seen')}catch{}

};
$('again').onclick=()=>{map.close();intro()};
for(const d of [extras,hiddenStory])d.querySelector('.bar button').onclick=()=>d.close();
function syncFeatures(c,p){
 $('bonus').textContent=unlocked()?'✧ 在你離開以後':'三視角隱藏章節';
}
const memories=[
 ['meet',4,'窗邊的半步','Lucy 折起畫紙，空出靠他那一側的手。Michael 卻以為她想靠窗看得更清楚，悄悄往旁邊讓了半步。那半步，後來他們誰也沒提。'],
 ['art',3,'那張圖紙','那天晚上，Lucy 在畫紙的背面鉛筆寫了一個小小的「一」。她想，等下一次牽手，再寫「二」。'],
 ['dining',3,'桌子中間','他們都等對方吃最後一口。等得太久，薄片自己化了。後來他們每次想起那頓飯，最先想起的，都是沒吃到的那一口。'],
 ['earth',7,'靠窗的第二個杯子','地球上的白杯子始終是空的。遠方，Lucy 把自己的椅子拉向窗邊。兩個人都給對方讓出了一點晨光。']
];
const allLenses=Object.keys(lenses);
function unlocked(){
 return chapters.slice(0,last).every((c,i)=>allLenses.every(l=>c.pages[lenses[l]].every((_,j)=>visited.has(i+'/'+l+'/'+j))));
}
function extraMenu(){
 stop();resume.hidden=true;
$('notes').replaceChildren();
 for(const [media,n,name,secret] of memories){
  const i=chapters.findIndex(c=>c.media===media);
  const missing=allLenses.filter(l=>!visited.has(i+'/'+l+'/'+n));
  const el=document.createElement(missing.length?'button':'p');
  el.textContent=missing.length?chapters[i].label+' · '+(3-missing.length)+'/3　讀'+lenses[missing[0]]+' →':name+'\n'+secret;
  if(media==='earth'&&missing.length===3){
   el.disabled=true;el.textContent='地球結尾 · 讀完這一幕後再來';
  }else if(missing.length)el.onclick=()=>{extras.close();go(i,n,missing[0])};
  $('notes').append(el);
 }
 const total=chapters.slice(0,last).reduce((sum,c,i)=>sum+allLenses.reduce((v,l)=>v+c.pages[lenses[l]].filter((_,j)=>visited.has(i+'/'+l+'/'+j)).length,0),0);
 $('unlock').textContent=unlocked()?'閱讀隱藏章節《在你離開以後》 →':'隱藏章節 · 三視角閱讀進度 '+total+' / 270';
 $('unlock').disabled=!unlocked();extras.showModal();
}
$('more').onclick=extraMenu;
$('bonus').onclick=()=>{map.close();if(unlocked())bonus();else extraMenu()};
$('card').onclick=()=>{
 extras.close();
 const url=new URL('https://mm7382.github.io/future-world/');
 url.hash=current().hash;url.searchParams.set('pov',lens);url.searchParams.set('page',page+1);
 Keepsake.open({media:current().media,page,lens,label:current().label,text:pages()[page].text,src:new URL(src(current(),lens,page),location.href).href,url:url.href});
};
const letters=[
 ['study-lucy-01','第一天，我照常去了書房。門只開了一半，我側過身，等你先走。\n過了一會兒，門在我面前，輕輕地合上了。'],
 ['bridge-lucy-06','第二天，我擦了你的椅子。窗邊那張桌子的腳短了一點，我摺了一小片畫紙，墊在下面。這樣，你的杯子就不會再晃了。'],
 ['bridge-lucy-02','第三天，去花園的路上，我又繞了一圈，從那扇窗底下走過。\n那天我才知道，原來抬頭看一眼，也會變成習慣。'],
 ['garden-lucy-03','後來，花園換過很多次模樣。有人把一條小河引到橋下。河水撞上石階，響兩聲，停一下。\n我去那裡坐了一下午。'],
 ['gravity-lucy-05','今天，我翻到一段只有四秒的記憶。你踉蹌了一下，站穩，回頭把手伸給我。\n我看了好多次，才發現，每次快要碰到你的時候，我都會把手伸出去。'],
 ['study-lucy-02','我一直以為，只要記得夠清楚，就能隨時回到那一天。\n可是，Michael，今天下雨了。我好想告訴你，橋下有一條河。']
];
let letter=0;
function readLetter(n){
 letter=n;
 const [photo,words]=letters[n],img=hiddenStory.querySelector('img');
 img.src='assets/scene-sequences/'+photo+'.webp?v=1215r1';img.alt='Lucy 的記憶 · 第 '+(n+1)+' 幕';
 hiddenStory.querySelector('p').textContent=words;
 hiddenStory.querySelector('span').textContent=(n+1)+' / '+letters.length;
 $('back').disabled=!n;$('forth').textContent=n===letters.length-1?'合上信 →':'下一段 →';
}
function bonus(){
 if(!unlocked())return;
 stop();extras.close();hiddenStory.showModal();readLetter(0);
}
$('unlock').onclick=bonus;
$('back').onclick=()=>readLetter(letter-1);
$('forth').onclick=()=>letter===letters.length-1?hiddenStory.close():readLetter(letter+1);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  
  if(opening.open&&opening.classList.contains('playing')){
   introTimers.forEach(clearTimeout);introVideo.pause();introVideo.getAnimations().forEach(a=>a.cancel());FWScore.set(false);
   opening.classList.remove('playing');introLine.textContent='序幕已暫停，可重新播放或直接閱讀。';
  }

 }
});
const arriving=!location.hash&&!new URL(location.href).searchParams.has('page');
let firstVisit=arriving&&(!saved.last||(!saved.last.i&&!saved.last.n));
try{firstVisit=firstVisit&&!localStorage.getItem('returning.intro')}catch{}
if(firstVisit||new URL(location.href).searchParams.get('intro')==='1')intro();
route();