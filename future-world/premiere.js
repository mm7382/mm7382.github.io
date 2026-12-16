'use strict';
const opening=$('opening'),extras=$('extras'),hiddenStory=$('hidden-story');
let noticeTimer;
function notice(text){
 $('notice').textContent=text;$('notice').hidden=false;
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,4500);
}
const openingText=[lang('你還記得我嗎？',"Do you remember me?"),lang('沒關係。',"It’s all right."),lang('這一次，我們可以重新認識。',"We can meet for the first time again.")];
const introVideo=opening.querySelector('video'),introLine=opening.querySelector('p');
let introTimers=[],soundBefore=false;
function intro(){
 stop();soundBefore=$('sound').getAttribute('aria-pressed')==='true';
 introVideo.removeAttribute('src');introVideo.load();
 opening.classList.remove('playing');introLine.textContent=lang('她問我還記不記得她。那是我第一次見到她。',"She asked if I remembered her. It was the first time I’d ever seen her.");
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
 $('bonus').textContent=unlocked()?lang('✧ 在你離開以後',"✧ After You Left"):lang('三視角隱藏章節',"Hidden chapter");
}
const memories=[
 ['meet',4,lang('窗邊的半步',"Half a step"),lang('Lucy 折起畫紙，空出靠他那一側的手。Michael 卻以為她想靠窗看得更清楚，悄悄往旁邊讓了半步。那半步，後來他們誰也沒提。',"Lucy folded the drawing to free the hand nearest him. Michael thought she wanted a better view and moved half a step away. Neither mentioned it again.")],
 ['art',3,lang('那張圖紙',"The drawing"),lang('那天晚上，Lucy 在畫紙的背面鉛筆寫了一個小小的「一」。她想，等下一次牽手，再寫「二」。',"That night Lucy pencilled a tiny 1 on the back of the drawing. Next time we hold hands, she thought, I’ll put a 2 beside it.")],
 ['dining',3,lang('桌子中間',"Between them"),lang('那一小片晚霞化在碟子裡，誰也沒吃到。後來想起那頓飯，Lucy 總記得他舉著湯匙，等她說「下次」的樣子。',"One sliver of sunset melted on the saucer before either of them could taste it. What Lucy remembered was his spoon, poised in midair while he waited for her to say “next time.”")],
 ['earth',7,lang('靠窗的第二個杯子',"The second cup"),lang('地球上的白杯子始終是空的。遠方，Lucy 把自己的椅子拉向窗邊。兩個人都給對方讓出了一點晨光。',"On Earth the white cup stayed empty. Far away, Lucy drew her chair up to the window. Each had saved a little morning light for the other.")]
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
  el.textContent=missing.length?chapters[i].label+' · '+(3-missing.length)+lang('/3　讀',"/3 · Read as ")+lenses[missing[0]]+' →':name+'\n'+secret;
  if(media==='earth'&&missing.length===3){
   el.disabled=true;el.textContent=lang('地球結尾 · 讀完這一幕後再來',"Back on Earth · Come back after this scene");
  }else if(missing.length)el.onclick=()=>{extras.close();go(i,n,missing[0])};
  $('notes').append(el);
 }
 const total=chapters.slice(0,last).reduce((sum,c,i)=>sum+allLenses.reduce((v,l)=>v+c.pages[lenses[l]].filter((_,j)=>visited.has(i+'/'+l+'/'+j)).length,0),0);
 $('unlock').textContent=unlocked()?lang('閱讀隱藏章節《在你離開以後》 →',"Read After You Left →"):lang('隱藏章節 · 三視角閱讀進度 ',"Hidden chapter · All three viewpoints ")+total+' / 270';
 $('unlock').disabled=!unlocked();extras.showModal();
}
$('more').onclick=extraMenu;
$('bonus').onclick=()=>{map.close();if(unlocked())bonus();else extraMenu()};
$('card').onclick=()=>{
 extras.close();
 const url=new URL('https://mm7382.github.io/future-world/');
 url.hash=current().hash;url.searchParams.set('pov',lens);url.searchParams.set('page',page+1);
 Keepsake.open({media:current().media,page,lens,label:current().label,text:pages()[page].text,src:new URL(src(current(),lens,page),document.baseURI).href,url:url.href});
};
const letters=[
 ['study-lucy-01',lang('第一天，我照常去了書房。門只開了一半，我側過身，等你先走。\n過了一會兒，門在我面前，輕輕地合上了。',"On the first day I went to my study as usual. The door was halfway open. I turned sideways to let you go first.\nAfter a while it closed, very gently, in my face.")],
 ['bridge-lucy-06',lang('第二天，我擦了你的椅子。窗邊那張桌子的腳短了一點，我摺了一小片畫紙，墊在下面。這樣，你的杯子就不會再晃了。',"On the second day I dusted your chair. One leg of the table by the window was a little short. I folded a scrap of drawing paper and slipped it under. Your cup won’t wobble now.")],
 ['bridge-lucy-02',lang('第三天，去花園的路上，我又繞了一圈，從那扇窗底下走過。\n那天我才知道，原來抬頭看一眼，也會變成習慣。',"On the third day I took the long way to the garden again, under that window.\nI hadn’t known that looking up could become a habit.")],
 ['garden-lucy-03',lang('後來，花園換過很多次模樣。有人把一條小河引到橋下。河水撞上石階，響兩聲，停一下。\n我去那裡坐了一下午。',"The garden has changed many times since. Someone led a little river under the bridge. Water strikes the steps twice, then pauses.\nI sat there all afternoon.")],
 ['gravity-lucy-05',lang('今天，我翻到一段只有四秒的記憶。你踉蹌了一下，站穩，回頭把手伸給我。\n我看了好多次，才發現，每次快要碰到你的時候，我都會把手伸出去。',"Today I found four seconds of you. You stumble, catch yourself, turn and hold out your hand.\nI watched it over and over before I noticed. Just before our fingers touch, I reach out. Every time.")],
 ['study-lucy-02',lang('我一直以為，只要記得夠清楚，就能隨時回到那一天。\n可是，Michael，今天下雨了。我好想告訴你，橋下有一條河。',"I thought that if I could remember clearly enough, I could go back to that day whenever I wanted.\nBut Michael, it rained today. I want so badly to tell you there’s a river under the bridge.")]
];
let letter=0;
function readLetter(n){
 letter=n;
 const [photo,words]=letters[n],img=hiddenStory.querySelector('img');
 img.src='assets/scene-sequences/'+photo+'.webp?v=1215r1';img.alt=lang('Lucy 的記憶 · 第 ',"Lucy’s memory · ")+(n+1)+lang(' 幕',"");
 hiddenStory.querySelector('p').textContent=words;
 hiddenStory.querySelector('span').textContent=(n+1)+' / '+letters.length;
 $('back').disabled=!n;$('forth').textContent=n===letters.length-1?lang('合上信 →',"Close letter →"):lang('下一段 →',"Next →");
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
   opening.classList.remove('playing');introLine.textContent=lang('序幕已暫停，可重新播放或直接閱讀。',"The prologue has paused. Replay it or start reading.");
  }

 }
});
const arriving=!location.hash&&!new URL(location.href).searchParams.has('page');
let firstVisit=arriving&&(!saved.last||(!saved.last.i&&!saved.last.n));
try{firstVisit=firstVisit&&!localStorage.getItem('returning.intro')}catch{}
if(firstVisit||new URL(location.href).searchParams.get('intro')==='1')intro();
route();