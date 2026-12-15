(() => {
  'use strict';
  const objects = [
    {name:'畫紙', rooms:['bridge','study','meet'], photo:'study-lucy-02', intro:'有一行鉛筆字，藏在畫紙折過的地方。', actions:[
      ['攤開畫紙','橋上這個人的背影，我畫過好多次。總是右肩稍微低一點，像在等誰趕上來。今天才知道，他叫 Michael。','bridge-third-02'],
      ['看背面的字','「下次記得，畫他的時候，要把旁邊那個位置也畫進去。」　—— Lucy','study-lucy-02']
    ]},
    {name:'鋼琴', rooms:['art'], photo:'art-lucy-05', intro:'Lucy 在兩個音中間，留了一扇窗。', actions:[
      ['聽前半段','一句琴音走到半途，停在一盞還沒亮的窗前。'],
      ['補上最後一音','你按下最後一個鍵。遠處那扇窗，終於有人點了燈。']
    ]},
    {name:'黑白石', rooms:['workshop','sensory','earth','afterglow'], photo:'workshop-third-02', intro:'把一顆石頭握在手心，聽聽它留住的片刻。', actions:[
      ['握住黑石','「他看畫的時候，手指沿著空橋走了一遍。到那個沒畫完的地方，他等了我一下。」　—— Lucy'],
      ['握住白石','「那時候，她的手離我只有一點點。我怕一動就碰到她，又偷偷盼著她動一動。」　—— Michael']
    ]},
    {name:'機器人', rooms:['garden','handling','gravity','repair','zero'], photo:'handling-third-01', intro:'搬運車上有一張小小的工作單。', actions:[
      ['查看工單','右臂抬不起來。請把重力轉向側壁，好讓沉重的零件自己滑進托座。','handling-third-04'],
      ['翻到背面','有人在背面補了一行小字。「修好以後，麻煩先去看看步道旁邊那排花。已經兩天沒下雨了。」','handling-third-01']
    ]},
    {name:'窗戶', rooms:['home','dining'], photo:'bridge-lucy-01', intro:'指尖輕點玻璃，就能向這座城市借一段時光。', actions:[
      ['借一個白天','窗子記住了陽光穿過橋面的角度，連雲的影子都在原來的地方。','bridge-lucy-01'],
      ['還給夜晚','天光一寸一寸收回去。玻璃上又浮出兩個人的倒影。','home-third-01']
    ]}
  ];
  const formats=[
    ['明信片',1800,1200],['IG 限時動態',1080,1920],['Facebook',1600,840],
    ['LINE',1200,1200],['手機桌布',1440,3120]
  ];
  let dialog, active, context, preview, photo, cardFile, generation=0;
  const el=id=>dialog.querySelector('#ks-'+id);
  function silence(){
    if(context){context.close().catch(()=>{});context=null}
  }
  function playNotes(finish){
    silence();
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){el('story').textContent='此瀏覽器無法播放琴音。';return}
    context=new Audio();
    context.resume().catch(()=>{});
    const notes=finish?[[0,659.26],[.1,329.63],[.14,493.88]]:[[0,293.66],[.6,440],[1.25,554.37],[2.1,493.88]];
    for(const [delay,freq] of notes){
      for(const [multiple,level] of [[1,.09],[2,.023],[3,.007]]){
        const start=context.currentTime+delay;
        const osc=context.createOscillator(),gain=context.createGain();
        osc.frequency.value=freq*multiple;
        gain.gain.setValueAtTime(0,start);
        gain.gain.linearRampToValueAtTime(level,start+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,start+2.7/multiple);
        osc.connect(gain).connect(context.destination);osc.start(start);osc.stop(start+3);
      }
    }
  }
  function showObject(i){
    silence();
    const item=objects[i];
    const display=(words,name)=>{
      el('scene').src='assets/scene-sequences/'+(name||item.photo)+'.webp?v=1214';
      el('scene').alt=item.name;
      el('story').textContent=words;
    };
    display(item.intro);
    [...el('objects').children].forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j));
    el('choices').replaceChildren(...item.actions.map(([title,words,name],j)=>{
      const button=document.createElement('button');
      button.textContent=title;
      button.onclick=()=>{
        display(words,name);
        for(const b of el('choices').children)b.setAttribute('aria-pressed',button===b);
        if(item.name==='鋼琴')playNotes(j===1);
      };
      return button;
    }));
  }
  function view(make){
    silence();
    el('explore').hidden=make;el('make').hidden=!make;
    el('browse').setAttribute('aria-pressed',!make);el('create').setAttribute('aria-pressed',make);
    if(make&&!photo)loadPhoto();
  }
  function init(){
    dialog=document.createElement('dialog');
    dialog.id='keepsake';
    dialog.setAttribute('aria-labelledby','ks-heading');
    dialog.innerHTML=`
      <div class="ks-bar"><h2 id="ks-heading">拾起這一刻</h2><button aria-label="回到故事" id="ks-close">✕</button></div>
      <div class="ks-modes"><button id="ks-browse">探索物件</button><button id="ks-create">製作明信片</button></div>
      <div id="ks-explore">
        <div id="ks-objects"></div>
        <img id="ks-scene" alt="">
        <p id="ks-story" aria-live="polite"></p>
        <div id="ks-choices"></div>
      </div>
      <div id="ks-make" hidden>
        <div class="ks-proof"><canvas id="ks-preview" aria-label="明信片預覽"></canvas></div>
        <div class="ks-options">
          <label>版型<select id="ks-format"></select></label>
          <label id="ks-caption">寫在照片上的話<textarea rows="3" maxlength="60" id="ks-quote"></textarea></label>
          <small id="ks-limit">可自行改寫，最多 60 字。只在這台裝置製作。</small>
          <div class="ks-buttons"><button id="ks-save">下載 PNG</button><button id="ks-share">分享圖片</button><button id="ks-copy">複製故事連結</button></div>
          <input type="text" id="ks-url" aria-label="故事連結" readonly hidden>
          <small id="ks-status" role="status"></small>
        </div>
      </div>`;
    document.body.append(dialog);
    preview=el('preview');
    dialog.onclose=()=>{silence();generation++;cardFile=null;photo=null};
    document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
    el('close').onclick=()=>dialog.close();
    el('create').onclick=()=>view(true);
    el('browse').onclick=()=>view(false);
    objects.forEach((item,i)=>{
      const b=document.createElement('button');
      b.textContent=item.name;b.onclick=()=>showObject(i);el('objects').append(b);
    });
    formats.forEach(([label,w,h],i)=>el('format').add(new Option(label+' · '+w+' × '+h,i)));
    el('format').onchange=draw;
    el('quote').oninput=draw;
    el('save').onclick=download;
    el('share').onclick=share;
    el('copy').onclick=copy;
  }
  function invalidate(){
    generation++;cardFile=null;el('save').disabled=true;el('share').hidden=true;
    el('status').textContent='準備圖片中…';
  }
  async function loadPhoto(){
    invalidate();
    const img=new Image(),session=active;
    img.src=session.src;
    try{
      await img.decode();
      if(session!==active||!dialog.open)return;
      photo=img;draw();
    }catch{if(session===active)el('status').textContent='照片未能載入，請重新開啟明信片。'}
  }
  function wrap(ctx,str,width){
    const lines=[];let line='';
    const tokens=str.trim().replace(/\s+/g,' ').match(/[a-zA-Z0-9]+|./gu)||[];
    for(let t of tokens){
      if(ctx.measureText(line+t).width>width&&line){lines.push(line);line=''}
      for(const char of t){
        if(ctx.measureText(line+char).width>width&&line){lines.push(line);line=''}
        if(line||char!==' ')line+=char;
      }
    }
    if(line)lines.push(line);
    return lines;
  }
  function draw(){
    invalidate();
    const ticket=generation;
    const index=el('format').selectedIndex,[,w,h]=formats[index];
    const wallpaper=index===4;
    el('caption').hidden=el('limit').hidden=wallpaper;
    if(!photo)return;
    preview.width=w;preview.height=h;
    const ctx=preview.getContext('2d'),margin=Math.round(w*.062);
    const font='px Georgia,"Songti TC","Noto Serif TC",serif';
    const scale=Math.max(w/photo.naturalWidth,h/photo.naturalHeight);
    const iw=photo.naturalWidth*scale,ih=photo.naturalHeight*scale;
    ctx.drawImage(photo,(w-iw)/2,(h-ih)/2,iw,ih);
    if(!wallpaper){
      const portrait=h>w;
      if(portrait){
        ctx.fillStyle='rgba(11,24,30,.68)';ctx.fillRect(0,0,w,h);
        ctx.drawImage(photo,0,h*.215,w,w*photo.naturalHeight/photo.naturalWidth);
      }
      const shade=ctx.createLinearGradient(0,h*(portrait?.48:.32),0,h);
      shade.addColorStop(0,'rgba(8,19,25,0)');shade.addColorStop(.66,'rgba(8,19,25,.83)');shade.addColorStop(1,'#081319');
      ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
      const last=h*(portrait?.83:.90);
      let size=Math.round(w*(portrait?.054:.036)),lines;
      do{
        ctx.font=size+font;lines=wrap(ctx,el('quote').value,w-2*margin);
        if(lines.length*size*1.45<h*(portrait?.245:.36))break;
        size-=2;
      }while(size>16);
      ctx.fillStyle='#fff9ed';
      lines.forEach((line,i)=>ctx.fillText(line,margin,last-w*.058-(lines.length-i-1)*size*1.45));
      ctx.fillStyle='#efc995';ctx.font=Math.round(w*(portrait?.032:.022))+font;
      ctx.fillText('回來以後　／　'+active.label,margin,last);
      ctx.font=Math.round(w*.018)+'px Georgia';
      ctx.textAlign='right';ctx.fillText('mm7382.github.io/future-world/',w-margin,last);
    }
    preview.toBlob(blob=>{
      if(ticket!==generation)return;
      if(!blob){el('status').textContent='無法輸出圖片，請更換版型。';return}
      cardFile=new File([blob],'upon-returning-'+active.media+'-'+(active.page+1)+'-'+w+'x'+h+'.png',{type:'image/png'});
      el('save').disabled=false;
      el('share').hidden=!(navigator.share&&navigator.canShare?.({files:[cardFile]}));
      el('status').textContent=el('share').hidden?'下載圖片後，可自行分享至社群。':'';
    },'image/png');
  }
  function download(){
    if(!cardFile)return;
    const link=document.createElement('a'),url=URL.createObjectURL(cardFile);
    link.download=cardFile.name;link.href=url;document.body.append(link);link.click();link.remove();window.dispatchEvent(new Event('postcard:download'))
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  async function share(){
    if(!cardFile)return;
    try{await navigator.share({files:[cardFile],title:'回來以後 · '+active.label});window.dispatchEvent(new Event('postcard:shared'))}
    catch(err){if(err.name!=='AbortError')el('status').textContent='請先下載 PNG，再從相簿分享。'}
  }
  async function copy(){
    try{await navigator.clipboard.writeText(el('url').value);window.dispatchEvent(new Event('postcard:copied'));el('status').textContent='已複製這一段的公開連結。'}
    catch{el('url').hidden=false;el('url').select();el('status').textContent='請手動複製上方連結。'}
  }
  window.Keepsake={open(data){
    if(!dialog)init();
    active={...data};photo=null;preview.width=1;preview.height=1;
    const url=new URL('https://mm7382.github.io/future-world/');
    url.hash=new URL(data.url,location.href).hash;url.searchParams.set('via','card');
    url.searchParams.set('pov',data.lens);url.searchParams.set('page',data.page+1);
    el('url').value=url.href;el('url').hidden=true;
    el('quote').value=Array.from(data.text.trim()).slice(0,60).join('');
    el('format').selectedIndex=0;
    view(false);
    showObject(Math.max(0,objects.findIndex(o=>o.rooms.includes(data.media))));
    dialog.showModal();dialog.scrollTop=0;
  }};
})();
