(() => {
  'use strict';
  const objects = [
    {name:lang('畫紙',"Drawing"), rooms:['bridge','study','meet'], photo:'study-lucy-02', intro:lang('有一行鉛筆字，藏在畫紙折過的地方。',"A pencil mark hides in the fold."), actions:[
      [lang('攤開畫紙',"Unfold the paper"),lang('橋上這個人的背影，我畫過好多次。總是右肩稍微低一點，像在等誰趕上來。今天才知道，他叫 Michael。',"I’ve drawn this figure on the bridge so many times. His right shoulder always dips a little, as though he’s waiting for someone to catch up. Today I learned his name. Michael."),'bridge-third-02'],
      [lang('看背面的字',"Turn it over"),lang('「下次記得，畫他的時候，要把旁邊那個位置也畫進去。」　—— Lucy',"“Next time I draw him, remember to draw the space beside him, too.” — Lucy"),'study-lucy-02']
    ]},
    {name:lang('鋼琴',"Piano"), rooms:['art'], photo:'art-lucy-05', intro:lang('Lucy 在兩個音中間，留了一扇窗。',"Lucy left a window open between two notes."), actions:[
      [lang('聽前半段',"Listen"),lang('一句琴音走到半途，停在一盞還沒亮的窗前。',"A phrase stops halfway, outside a dark window.")],
      [lang('補上最後一音',"Play the last note"),lang('你按下最後一個鍵。遠處那扇窗，終於有人點了燈。',"You press the last key. Far away, someone turns on a light.")]
    ]},
    {name:lang('黑白石',"Two stones"), rooms:['workshop','sensory','earth','afterglow'], photo:'workshop-third-02', intro:lang('把一顆石頭握在手心，聽聽它留住的片刻。',"Hold a stone. Listen for the moment it kept."), actions:[
      [lang('握住黑石',"Black stone"),lang('「他看畫的時候，手指沿著空橋走了一遍。到那個沒畫完的地方，他等了我一下。」　—— Lucy',"“He traced the bridge with a finger. Where my pencil had stopped, he waited for me.” — Lucy")],
      [lang('握住白石',"White stone"),lang('「那時候，她的手離我只有一點點。我怕一動就碰到她，又偷偷盼著她動一動。」　—— Michael',"“Her hand was so close. I was scared I’d brush it if I moved. I kept hoping she’d move.” — Michael")]
    ]},
    {name:lang('機器人',"Robot"), rooms:['garden','handling','gravity','repair','zero'], photo:'handling-third-01', intro:lang('搬運車上有一張小小的工作單。',"A small work order rides on the cart."), actions:[
      [lang('查看工單',"Read the order"),lang('右臂抬不起來。請把重力轉向側壁，好讓沉重的零件自己滑進托座。',"Right arm won’t lift. Turn gravity toward the side wall so the heavy part slides into its cradle."),'handling-third-04'],
      [lang('翻到背面',"Turn it over"),lang('有人在背面補了一行小字。「修好以後，麻煩先去看看步道旁邊那排花。已經兩天沒下雨了。」',"Someone has added a note. “When you’re done, please check on the flowers by the path first. It hasn’t rained in two days.”"),'handling-third-01']
    ]},
    {name:lang('窗戶',"Window"), rooms:['home','dining'], photo:'bridge-lucy-01', intro:lang('指尖輕點玻璃，就能向這座城市借一段時光。',"Touch the glass to borrow a little time from the city."), actions:[
      [lang('借一個白天',"Borrow a day"),lang('窗子記住了陽光穿過橋面的角度，連雲的影子都在原來的地方。',"The window remembered the angle of sunlight on the bridge. Even the shadows of the clouds are where you left them."),'bridge-lucy-01'],
      [lang('還給夜晚',"Give it back"),lang('天光一寸一寸收回去。玻璃上又浮出兩個人的倒影。',"Daylight recedes an inch at a time. Two reflections return to the glass."),'home-third-01']
    ]}
  ];
  const formats=[
    [lang('明信片',"Postcard"),1800,1200],[lang('IG 限時動態',"Stories"),1080,1920],['Facebook',1600,840],
    ['LINE',1200,1200],[lang('手機桌布',"Wallpaper"),1440,3120]
  ];
  let dialog, active, context, preview, photo, cardFile, generation=0;
  const el=id=>dialog.querySelector('#ks-'+id);
  function silence(){
    if(context){context.close().catch(()=>{});context=null}
  }
  function playNotes(finish){
    silence();
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){el('story').textContent=lang('此瀏覽器無法播放琴音。',"This browser can’t play the piano.");return}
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
        if(item.name===lang('鋼琴',"Piano"))playNotes(j===1);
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
    dialog.innerHTML=english?`
      <div class="ks-bar"><h2 id="ks-heading">Keep this moment</h2><button aria-label="Back to the story" id="ks-close">✕</button></div>
      <div class="ks-modes"><button id="ks-browse">Explore</button><button id="ks-create">Make a postcard</button></div>
      <div id="ks-explore">
        <div id="ks-objects"></div>
        <img id="ks-scene" alt="">
        <p id="ks-story" aria-live="polite"></p>
        <div id="ks-choices"></div>
      </div>
      <div id="ks-make" hidden>
        <div class="ks-proof"><canvas id="ks-preview" aria-label="Postcard preview"></canvas></div>
        <div class="ks-options">
          <label>Format<select id="ks-format"></select></label>
          <label id="ks-caption">Your words<textarea rows="3" maxlength="180" id="ks-quote"></textarea></label>
          <small id="ks-limit">Up to 180 characters. Made on this device.</small>
          <div class="ks-buttons"><button id="ks-save">Save PNG</button><button id="ks-share">Share image & link</button><button id="ks-copy">Copy scene link</button></div>
          <input type="text" id="ks-url" aria-label="Scene link" readonly hidden>
          <small id="ks-status" role="status"></small>
        </div>
      </div>`:`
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
          <div class="ks-buttons"><button id="ks-save">下載 PNG</button><button id="ks-share">分享圖片與連結</button><button id="ks-copy">複製故事連結</button></div>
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
    el('status').textContent=lang('準備圖片中…',"Preparing image…");
  }
  async function loadPhoto(){
    invalidate();
    const img=new Image(),session=active;
    img.src=session.src;
    try{
      await img.decode();
      if(session!==active||!dialog.open)return;
      photo=img;draw();
    }catch{if(session===active)el('status').textContent=lang('照片未能載入，請重新開啟明信片。',"Couldn’t load this photo. Please reopen the postcard.")}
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
      const code=qrcode(0,'M')
      code.addData(el('url').value)
      code.make()
      const count=code.getModuleCount()
      const unit=Math.max(3,Math.round(w*.16/(count+8))),edge=(count+8)*unit
      const left=w-margin-edge,top=Math.round(last-edge*.94)
      ctx.fillStyle='#fff';ctx.fillRect(left,top,edge,edge)
      ctx.fillStyle='#081319'
      for(let row=0;row<count;row++)for(let col=0;col<count;col++)
        if(code.isDark(row,col))ctx.fillRect(left+(4+col)*unit,top+(4+row)*unit,unit,unit)
      let size=Math.round(w*(portrait?.054:.036)),lines;
      do{
        ctx.font=size+font;lines=wrap(ctx,el('quote').value,left-margin*1.5);
        if(lines.length*size*1.45<h*(portrait?.245:.36))break;
        size-=2;
      }while(size>16);
      ctx.fillStyle='#fff9ed';
      lines.forEach((line,i)=>ctx.fillText(line,margin,last-w*.058-(lines.length-i-1)*size*1.45));
      ctx.fillStyle='#efc995';ctx.font=Math.round(w*(portrait?.032:.022))+font;
      ctx.fillText(lang('回來以後　／　',"Upon Returning  /  ")+active.label,margin,last);
      ctx.font=Math.round(w*.018)+'px Georgia';
      ctx.fillText('mm7382.github.io/future-world/',margin,last+w*.032);
    }
    preview.toBlob(blob=>{
      if(ticket!==generation)return;
      if(!blob){el('status').textContent=lang('無法輸出圖片，請更換版型。',"Couldn’t create this image. Try another format.");return}
      cardFile=new File([blob],'upon-returning-'+active.media+'-'+(active.page+1)+'-'+w+'x'+h+'.png',{type:'image/png'});
      el('save').disabled=false;
      el('share').hidden=!(navigator.share&&navigator.canShare?.({files:[cardFile]}));
      el('status').textContent=wallpaper?lang('桌布不印連結，可另外複製。',"No code on wallpapers. Copy the link separately."):el('share').hidden?lang('下載後可分享圖片。明信片上的 QR 碼會開啟這一幕。',"The postcard includes a code that opens this scene."):'';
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
    const data={files:[cardFile],title:lang('回來以後 · ',"Upon Returning · ")+active.label,url:el('url').value}
    try{await navigator.share(navigator.canShare(data)?data:{files:data.files,title:data.title});window.dispatchEvent(new Event('postcard:shared'))}
    catch(err){if(err.name!=='AbortError')el('status').textContent=lang('請先下載 PNG，再從相簿分享。',"Download the PNG to share it from your photos.")}
  }
  async function copy(){
    try{await navigator.clipboard.writeText(el('url').value);window.dispatchEvent(new Event('postcard:copied'));el('status').textContent=lang('已複製這一段的公開連結。',"Scene link copied.")}
    catch{el('url').hidden=false;el('url').select();el('status').textContent=lang('請手動複製上方連結。',"Select and copy the scene link above.")}
  }
  window.Keepsake={open(data){
    if(!dialog)init();
    active={...data};photo=null;preview.width=1;preview.height=1;
    const url=new URL('https://mm7382.github.io/future-world/'+(english?'en/read.html':''));
    url.hash=new URL(data.url,location.href).hash;url.searchParams.set('via','card');
    url.searchParams.set('pov',data.lens);url.searchParams.set('page',data.page+1);
    el('url').value=url.href;el('url').hidden=true;
    const quote=data.text.trim(), max=el('quote').maxLength;
    el('quote').value=quote.length<=max?quote:quote.slice(0,max-1).replace(english?/\s+\S*$/:/$/,'')+'…';
    el('format').selectedIndex=0;
    view(false);
    showObject(Math.max(0,objects.findIndex(o=>o.rooms.includes(data.media))));
    dialog.showModal();dialog.scrollTop=0;
  }};
})();
