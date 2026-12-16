// Only an allow-listed channel is forwarded. No referrer URL or search term is stored.
(() => {
  const tag=new URLSearchParams(location.search).get('via')
  const campaigns=['card','friend','partner','club','press','itch','social','search','poster']
  let source=campaigns.includes(tag)?tag:null
  if(!source&&document.referrer){
    try{
      const host=new URL(document.referrer).hostname
      if(/(^|\.)(google\.(com|com\.tw|co\.uk|co\.jp|ca|de|fr)|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(host))source='search'
      if(/(^|\.)itch\.io$/.test(host))source='itch'
    }catch{}
  }
  window.storySource=source||(['en','lucy','michael','third'].includes(tag)?tag:null)
  if(!source)return
  document.addEventListener('DOMContentLoaded',()=>{
    for(const a of document.querySelectorAll('a[href]')){
      const target=new URL(a.href)
      if(target.origin===location.origin&&target.pathname.startsWith('/future-world/')){
        target.searchParams.set('via',source);a.href=target.href
      }
    }
  })
})()
