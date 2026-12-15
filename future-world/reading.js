(()=>{
  const endCard=document.createElement('button')
  endCard.id='end-card'
  endCard.textContent='留張明信片'
  endCard.hidden=true
  endCard.onclick=()=>$('card').click()
  $('auto').after(endCard)
  setInterval(()=>{endCard.hidden=chapter!==last || loading},250)
})()