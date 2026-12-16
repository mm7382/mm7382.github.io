// Optional, time-limited progress. No identifier is created until the reader opts in.
(() => {
  if (new URLSearchParams(location.search).has('trial') || window.top !== window) return
  const via=window.storySource

  const key = 'returning.reading.v2'
  const steps = chapters.map(c => c.pages.Michael.length)
  const goal = steps.reduce((sum,n) => sum+n, 0)
  const rank = () => steps.slice(0,chapter).reduce((sum,n)=>sum+n,0)+page+1
  const fields = ['start','reached','finish','card','copied','shared','revisit','download','inquiryClick']
  const switches = []
  let state = null, previous = '', activeSince = 0, lastSent = '', inFlight = false
  let retry = 0
  const unavailable = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1'
  const ttl=28*86400000
  function restore(){
    previous='';lastSent='';retry=0;state=null
    try {
      const saved=JSON.parse(localStorage.getItem(key))
      if(unavailable)return
      if(saved?.id && Array.isArray(saved.seen) && Date.now()-saved.created<ttl) state=saved
      else if(saved) localStorage.removeItem(key)
    }catch{}
    switches.forEach(s=>s.checked=!!state)
  }
  restore()
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)restore()})
  window.addEventListener('pageshow',e=>{if(e.persisted)restore()})
  function store(){
    try {if(state)localStorage.setItem(key,JSON.stringify(state));else localStorage.removeItem(key)}catch{}
  }
  function upload(data) {
    if(location.origin!=='https://mm7382.github.io') return Promise.resolve()
    return fetch('https://futurelab-returning.cl3kx7.workers.dev/reading',{
      method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
      body:JSON.stringify(data)}).then(r=>{if(!r.ok)throw Error('reading')})
  }
  function report() {
    if (!state || inFlight || Date.now()<retry || (!state.furthest && !state.card && !state.inquiryClick)) return
    const out = {via:state.via,id:state.id,through:state.through,furthest:state.reached?goal:Math.max(state.through,1)}
    for (const field of fields) if (state[field]) out[field]=true
    // Send milestones, never a per-page stream.
    const signature=JSON.stringify({...out,through:[0,1,8,44,82,91].filter(n=>n<=out.through).pop(),furthest:!!out.reached})
    if(lastSent===signature)return
    inFlight = true
    upload(out).then(()=>{if(state?.id===out.id){lastSent=signature}}).catch(()=>{retry=Date.now()+30000})
      .finally(()=>{inFlight=false; if(!state || state.id!==out.id) erase(out.id)})
  }
  function erase(id) {
    upload({id,remove:true}).catch(()=>notice(lang('已停止記錄，既有紀錄未能立即刪除，最長保留 30 天。',"Sharing stopped. Deletion failed. Records expire within 30 days.")))
  }
  function toggle(e) {
    previous='';lastSent='';retry=0
    if (e.target.checked) {
      state={id:crypto.randomUUID(),created:Date.now(),seen:[],through:0,furthest:0,
        via:via||lang('direct','en')}
    } else {
      const id=state?.id
      state=null
      try{localStorage.removeItem('returning.visit')}catch{};if (id) erase(id)
    }
    store()
    switches.forEach(s=>s.checked=!!state)
  }
  for (const host of [$('opening-copy'),$('extras'),$('space-map')]) {
    if (unavailable) break
    const label=document.createElement('label')
    label.className='reading-choice'
    label.innerHTML=english?'<input type="checkbox"><span>Share anonymous reading stats (optional)<small>For 28 days on this browser, share entry source, progress, returns, postcard actions and collaboration clicks. Records expire within 30 days. Uncheck to delete.</small></span>':'<input type="checkbox"><span>分享匿名閱讀統計（選填）<small>此瀏覽器記住選擇 28 天，統計來源、進度、回訪、明信片和合作點擊。資料最多保留 30 天，可隨時取消並刪除。</small></span>'
    const box=label.firstElementChild
    box.checked=!!state
    box.addEventListener('change',toggle)
    switches.push(box)
    host.append(label)
  }
  // A reader can send a note in their own mail app. No automatic message or identifier.
  const feedback=document.createElement('details')
  const summary=document.createElement('summary'),question=document.createElement('p'),link=document.createElement('a')
  feedback.className='reader-note'
  summary.textContent=lang('有一幕想告訴作者嗎？','A moment you’d like to tell the author about?')
  link.textContent=lang('打開郵件草稿（會顯示你的寄件地址） ↗','Open an email draft (your address will be visible) ↗')
  feedback.append(summary,question,link)
  $('extras').querySelector('.partner').before(feedback)
  function updateNote(){
    const prompt=chapter===last ? lang('讀到最後，哪一個畫面留了下來？有哪裡讓你出戲？','After the last page, what image stayed with you? Did anything pull you out of the story?')
      : chapter>=last-2 ? lang('哪個瞬間讓你最捨不得他們分開？有哪一句你不相信？','When did you most want them to stay together? Was there a line you didn’t believe?')
      : chapter<2 ? lang('是哪一句讓你想繼續，或差點離開？','What made you want to keep reading, or nearly made you stop?')
      : lang('哪個細節讓你更靠近他們，或覺得困惑？','What brought you closer to them, or left you wondering?')
    question.textContent=prompt
    const title=[lang('回來以後','Upon Returning'),current().label,page+1,lenses[lens]].join(' · ')
    link.href='mailto:mm7382@gmail.com?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(prompt+'\n\n')
  }
  feedback.ontoggle=updateNote
  $('more').addEventListener('click',updateNote)
  const endCard=document.createElement('button')
  endCard.id='end-card'
  endCard.textContent=lang('留張明信片',"Postcard")
  endCard.hidden=true
  endCard.onclick=()=>$('card').click()
  $('auto').after(endCard)
  const shareStory=document.createElement('button')
  shareStory.textContent=lang('推薦這本書','Recommend the book')
  shareStory.onclick=async()=>{
    const url='https://mm7382.github.io/future-world/'+(english?'en/':'')+'?via=friend'
    const data={url,title:lang('回來以後','Upon Returning'),text:lang('她問我還記不記得她。那是我第一次見到她。','She asked if I remembered her. It was the first time I’d ever seen her.')}
    try{
      if(navigator.share){await navigator.share(data);event('shared')}
      else {await navigator.clipboard.writeText(url);event('copied');shareStory.textContent=lang('已複製無劇透連結','Story link copied')}
    }catch(err){if(err.name!=='AbortError')window.prompt(lang('複製故事連結','Copy the story link'),url)}
  }
  $('card').after(shareStory)
  function event(name) {
    if (!state || !fields.includes(name)) return
    state[name]=true;store();report()
  }
  $('card').addEventListener('click',()=>event('card'))
  window.addEventListener('postcard:copied',()=>event('copied'))
  window.addEventListener('postcard:shared',()=>event('shared'))
  window.addEventListener('postcard:download',()=>event('download'))
  $('partner').addEventListener('click',()=>event('inquiryClick'))
  const inquiry=document.createElement('a')
  inquiry.textContent=lang('洽談授權、翻譯或展覽（開啟郵件草稿） ↗','Licensing, translation or exhibitions (email draft) ↗')
  inquiry.href='mailto:mm7382@gmail.com?subject='+encodeURIComponent(lang('回來以後｜合作洽詢','Upon Returning | Collaboration'))+'&body='+encodeURIComponent(lang('希望合作的形式：\n預計時間：\n在哪裡看到作品（選填）：','Project idea\nTiming\nWhere I found the story (optional)'))
  $('partner').after(document.createElement('br'),inquiry)
  if(new URLSearchParams(location.search).get('postcard')==='1'){
    const link=new URL(location.href)
    link.searchParams.delete('postcard')
    history.replaceState(null,'',link)
    const ready=setInterval(()=>{
      if(loading || !$('pov-photo').naturalWidth)return
      clearInterval(ready)
      $('card').click()
      document.getElementById('ks-create')?.click()
    },100)
    setTimeout(()=>clearInterval(ready),12000)
  }
  function reset(){previous=''}
  document.addEventListener('visibilitychange',reset)
  window.addEventListener('pagehide',reset)
  new MutationObserver(reset).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','aria-busy','aria-pressed']})
  function tick() {
    endCard.hidden=chapter!==last || loading
    if (!state) return
    if (Date.now()-state.created>=ttl) {
      state=null;store();switches.forEach(s=>s.checked=false);return
    }
    report()
    if (!resume.hidden || document.hidden || loading || auto || main.classList.contains('clean') ||
        document.querySelector('dialog[open]') || !$('pov-photo')?.naturalWidth) return reset()
    const pos=rank()
    const visit=pos+'/'+serial
    if (previous!==visit) {previous=visit;activeSince=performance.now();return}
    if (activeSince===Infinity || performance.now()-activeSince<2500) return
    activeSince=Infinity
    const now=new Date(Date.now())
    const day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())
    if(state.firstDay==null)state.firstDay=day
    if(day>state.firstDay)state.revisit=true
    state.seen[pos]=true
    while(state.through<goal && state.seen[state.through+1]) state.through++
    state.furthest=Math.max(pos,state.furthest)
    if (pos===1) state.start=true
    if (pos===goal) state.reached=true
    if (state.through===goal) state.finish=true
    store();report()
  }
  setInterval(tick,250)
  tick()
})()
