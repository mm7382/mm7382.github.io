// Optional, tab-scoped progress. No identifier is created until the reader opts in.
(() => {
  if (new URLSearchParams(location.search).has('trial') || window.top !== window) return
  const via=new URLSearchParams(location.search).get('via')

  const key = 'returning.reading.v1'
  const steps = chapters.map(c => c.pages.Michael.length)
  const goal = steps.reduce((sum,n) => sum+n, 0)
  const rank = () => steps.slice(0,chapter).reduce((sum,n)=>sum+n,0)+page+1
  const fields = ['start','reached','finish','card','copied','shared','revisit','download','inquiryClick']
  const switches = []
  let state = null, previous = '', activeSince = 0, lastSent = '', inFlight = false
  let retry = 0
  const unavailable = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1'
  try {
    const saved = JSON.parse(sessionStorage.getItem(key))
    if (!unavailable && saved?.id && Date.now()-saved.created<86400000) state=saved
  } catch {}
  function store() {
    try { if (state) sessionStorage.setItem(key, JSON.stringify(state)); else sessionStorage.removeItem(key) } catch {}
  }
  function upload(data) {
    if(location.origin!=='https://mm7382.github.io') return Promise.resolve()
    return fetch('https://futurelab-returning.cl3kx7.workers.dev/reading',{
      method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
      body:JSON.stringify(data)}).then(r=>{if(!r.ok)throw Error('reading')})
  }
  function report() {
    if (!state || inFlight || Date.now()<retry || !state.furthest) return
    const out = {via:state.via,id:state.id,through:state.finish?goal:Number(!!state.start),furthest:state.reached?goal:1}
    for (const field of fields) if (state[field]) out[field]=true
    const json=JSON.stringify(out)
    if (lastSent===json) return
    inFlight = true
    upload(out).then(()=>{if(state?.id===out.id){lastSent=json;state.confirmed=out.through;store()}}).catch(()=>{retry=Date.now()+30000})
      .finally(()=>{inFlight=false; if(!state || state.id!==out.id) erase(out.id)})
  }
  function erase(id) {
    upload({id,remove:true}).catch(()=>notice('已停止記錄，既有紀錄未能立即刪除，最長保留 30 天。'))
  }
  function toggle(e) {
    previous='';lastSent='';retry=0
    if (e.target.checked) {
      state={id:crypto.randomUUID(),created:Date.now(),through:0,furthest:0,
        via:['en','michael','lucy','third','card'].includes(via)?via:'direct'}
    } else {
      const id=state?.id
      state=null
      try{localStorage.removeItem('returning.visit')}catch{};if (id) erase(id)
    }
    store()
    switches.forEach(s=>s.checked=!!state)
  }
  for (const host of [$('opening-copy'),$('extras')]) {
    if (unavailable) break
    const label=document.createElement('label')
    label.className='reading-choice'
    label.innerHTML='<input type="checkbox"><span>分享匿名閱讀統計（選填）<small>記錄來源、進度、跨日回訪、明信片與合作點擊，最長 30 天。可在「探索與分享」取消並刪除本次紀錄。</small></span>'
    const box=label.firstElementChild
    box.checked=!!state
    box.addEventListener('change',toggle)
    switches.push(box)
    host.append(label)
  }
  const endCard=document.createElement('button')
  endCard.id='end-card'
  endCard.textContent='留張明信片'
  endCard.hidden=true
  endCard.onclick=()=>$('card').click()
  $('auto').after(endCard)
  function event(name) {
    if (!state || !fields.includes(name)) return
    state[name]=true;store();report()
  }
  $('card').addEventListener('click',()=>event('card'))
  window.addEventListener('postcard:copied',()=>event('copied'))
  window.addEventListener('postcard:shared',()=>event('shared'))
  window.addEventListener('postcard:download',()=>event('download'))
  $('partner').addEventListener('click',()=>event('inquiryClick'))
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
    if (Date.now()-state.created>=86400000) {
      state=null;store();switches.forEach(s=>s.checked=false);return
    }
    report()
    if (document.hidden || loading || auto || main.classList.contains('clean') ||
        document.querySelector('dialog[open]') || !$('pov-photo')?.naturalWidth) return reset()
    const pos=rank()
    const visit=pos+'/'+serial
    if (previous!==visit) {previous=visit;activeSince=performance.now();return}
    if (activeSince===Infinity || performance.now()-activeSince<2500) return
    activeSince=Infinity
    try{
      const date=new Date().toISOString().slice(0,10)
      const prior=localStorage.getItem('returning.visit')
      if(prior && prior<date && Date.parse(date)-Date.parse(prior)<=30*86400000)state.revisit=true
      localStorage.setItem('returning.visit',date)
    }catch{}
    state.furthest=Math.max(pos,state.furthest)
    if (pos===1) state.start=true
    if (pos===goal) state.reached=true
    if (pos===state.through+1) state.through=pos
    if (state.through===goal) state.finish=true
    store();report()
  }
  setInterval(tick,250)
  tick()
})()
