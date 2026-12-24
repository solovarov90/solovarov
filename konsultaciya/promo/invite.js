// Фрагмент не попадает в запрос страницы. Сервер и бот проверяют срок независимо.
;(() => {
  const token = location.hash.slice(1)
  const gate = one('#gate')
  const page = one('#invited')
  let active=false, pending=false, deadline=0, closed=false
  const reasons={
    invalid:['Открой личную ссылку','Используй полную ссылку из сообщения Петра.'],
    expired:['Время записи истекло','Ссылка действовала 24 часа. Если ты уже записался в Telegram, встреча в силе.'],
    used:['Запись уже подтверждена','Повторная запись по этой ссылке закрыта. Если ты подтвердил встречу, Пётр согласует время в Telegram.'],
    revoked:['Приглашение закрыто','Запись по этой ссылке больше недоступна.'],
    error:['Пока не удаётся проверить ссылку','Проверь соединение и попробуй ещё раз.']
  }
  function stop(status){
    active=false
    closed=status!=='error'
    document.querySelectorAll('.buy').forEach(a=>a.removeAttribute('href'))
    page.hidden=true
    gate.hidden=false
    ;[one('#gateHeading').textContent,one('#gateText').textContent] = reasons[status] || reasons.invalid
    one('#retry').hidden=closed
  }
  window.promoLinks = topic=>{
    if(!active)return
    document.querySelectorAll('.buy').forEach(a=>{
      const choice=topic || (a.dataset.src==='example'?'leads':'task')
      a.href='https://t.me/iisystema_producer_bot?start=promo_'+token+'_'+choice
    })
  }
  function render(){
    if(!active)return
    const left=Math.ceil((deadline-performance.now())/1000)
    if(left<=0){stop('expired');return}
    const clock=[Math.floor(left/3600),Math.floor(left%3600/60),left%60].map(n=>String(n).padStart(2,'0')).join(':')
    document.querySelectorAll('.countdown').forEach(t=>t.textContent=clock)
  }
  async function check(){
    if(pending||closed)return
    if(!/^[a-zA-Z0-9_-]{24}$/.test(token))return stop('invalid')
    pending=true
    const abort=new AbortController()
    const timer=setTimeout(()=>abort.abort(),8500)
    try{
      const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
      const digest=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
      const r=await fetch('/konsultaciya/invite-status',{method:'POST',body:digest,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:abort.signal})
      if(!r.ok)throw new Error()
      const data=await r.json()
      if(data.status!=='active')return stop(data.status)
      const remaining=data.expires-data.now
      if(!Number.isInteger(remaining)||remaining>86400||remaining<=0)throw new Error()
      deadline=performance.now()+1000*remaining
      const time=new Date(data.expires*1000)
      const end=time.toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})
      document.querySelectorAll('.deadline').forEach(t=>t.textContent='До '+end+' МСК')
      active=true
      gate.hidden=true
      page.hidden=false
      window.promoLinks(selected)
      render()
      sticky()
    }catch{if(!active)stop('error')}
    finally{clearTimeout(timer);pending=false}
  }
  document.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{
    e.preventDefault()
    one(a.getAttribute('href'))?.scrollIntoView()
  })
  page.addEventListener('click',e=>{
    if(e.target.closest('.buy') && (!active || performance.now()>=deadline)){
      e.preventDefault()
      stop('expired')
    }
  },true)
  one('#retry').onclick=check
  addEventListener('hashchange',()=>location.reload())
  addEventListener('pageshow',e=>{if(e.persisted)check()})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
  setInterval(render,1000)
  setInterval(()=>{if(!document.hidden&&active)check()},30000)
  check()
})()
