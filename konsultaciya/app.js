const one = s => document.querySelector(s)
const track = (event, data = {}) => {
  if (window.ym) ym(113666612,'reachGoal','consult_'+event,data)
  if (window.gtag) gtag('event','consult_'+event,data)
}
document.querySelectorAll('.buy').forEach(a=>a.addEventListener('click',()=>track(a.dataset.src)))
const sampleFields = ['inputTitle','inputText','inputMore','outputTitle','draft','outputMore','methodText','prompt']
const examples = {
  leads: Object.fromEntries(sampleFields.map(id=>[id,one('#'+id).textContent])),
  content: {
    inputTitle: 'Фрагмент твоего эфира',
    inputText: '«Когда я не знаю, что снимать, иду в чаты с клиентами. Ну, смотрю, что чаще всего спрашивают. И снимаю ответы».',
    outputTitle: 'Пост для Telegram',
    draft: 'Где брать темы для роликов?',
    outputMore: 'Моя шпаргалка — переписка с клиентами. Нахожу частые вопросы и снимаю короткие ответы. Один вопрос — один ролик.',
    methodText: 'Выберем одну мысль из твоего эфира. Покажу, как убрать повторы с помощью ИИ и подобрать первую строку. Вместе отредактируем пост, чтобы он звучал в твоём стиле.',
    prompt: 'Преврати фрагмент эфира в короткий пост для Telegram от первого лица. Начни с вопроса, на который я отвечаю в записи. Дальше объясни мой способ простыми словами. Сохрани мой тон, убери повторы. Не добавляй факты и обещания.'
  },
  meet: {
    inputTitle: 'Фрагмент созвона',
    inputText: '«Я пришлю смету к пятнице», — говорит Анна.',
    inputMore: '«Может, позовём дизайнера?» — предлагает Илья.',
    outputTitle: 'Задачи и открытые вопросы',
    draft: 'Анна пришлёт смету к пятнице.',
    outputMore: 'Пока не решили, приглашать ли дизайнера.',
    methodText: 'Покажу, как с помощью ИИ собрать в один список задачи, сроки и ответственных. Сверим итог с записью. Например, Илья предложил позвать дизайнера, но не обещал сделать это сам.',
    prompt: 'Составь итоги встречи. Для каждой договорённости укажи, кто что сделает и к какому сроку. Отдельно выпиши предложения, по которым ещё нет решения. Не назначай ответственных и не придумывай сроки.'
  }
}
const copy = one('#copy')
const copyLabel = copy.textContent
const manualCopy = one('#manual-copy')
const sampleLink = one('#sampleLink')
const worksheet = {href:sampleLink.getAttribute('href'), text:sampleLink.textContent}
let selected = null
function selectTopic(topic){
  if (!Object.prototype.hasOwnProperty.call(examples,topic)) return
  selected = topic
  document.querySelectorAll('.switch button').forEach(btn=>{
    btn.setAttribute('aria-pressed',btn.dataset.topic === topic)
  })
  const example = examples[topic]
  for (const field of sampleFields) {
    const el = one('#'+field)
    el.textContent = example[field] || ''
    el.hidden = !example[field]
  }
  one('.request').open = false
  copy.textContent = copyLabel
  manualCopy.hidden = true
  manualCopy.value = ''
  sampleLink.href = topic==='leads' ? worksheet.href : '#pack'
  sampleLink.textContent = topic==='leads' ? worksheet.text : 'Все материалы консультации ↓'
  track('example',{topic})
  links()
  sticky()
}
document.querySelectorAll('.switch button').forEach(btn=>{
  btn.onclick=()=>selectTopic(btn.dataset.topic)
})
copy.onclick=async()=>{
  const topic = selected || 'leads'
  const sample = examples[topic]
  const text = [sample.prompt,'',sample.inputText,sample.inputMore].filter(v=>v!=null).join('\n').trim()
  try {
    await navigator.clipboard.writeText(text)
    if (topic !== (selected || 'leads')) return
    copy.textContent='Запрос и пример скопированы ✓'
  } catch {
    if (topic !== (selected || 'leads')) return
    manualCopy.value=text
    manualCopy.hidden=false
    manualCopy.focus()
    manualCopy.select()
    copy.textContent='Скопируй выделенный текст'
  }
  track('sample_copy',{topic})
}
const params=new URLSearchParams(location.search)
function source(){
  const u=params.get('utm_source'), m=params.get('utm_medium'), c=params.get('utm_campaign')
  if(c==='cast'||/^c[a-f0-9]{8}$/.test(params.get('utm_content')||''))return 'cast'
  if(c==='pin')return 'pin'
  if(m==='manager'||u==='manager')return 'manager'
  if(m==='materials'||u==='materials')return 'materials'
  if(['instagram','youtube','tiktok'].includes(u))return 'reel'
  if(u==='telegram')return 'channel'
  try{const ref=new URL(document.referrer)
    if(ref.hostname==='video.petrsolovarov.ru')return 'materials'
    if(ref.hostname===location.hostname){
      if(ref.pathname.startsWith('/blog'))return 'blog'
      if(/^\/(cases|je30|iisystema|vetctschool|orient)/.test(ref.pathname))return 'case'
      return 'home'
    }
  }catch(e){}
  return 'site'
}
function links(){
  const key=source()+'_'+(selected||'task')
  document.querySelectorAll('a.buy').forEach(a=>a.href='https://t.me/iisystema_producer_bot?start=consult_'+key)
}
links()
if(params.has('topic')) selectTopic(params.get('topic'))
const modal=one('dialog')
if(modal.showModal) document.querySelectorAll('.screens a').forEach(a=>a.onclick=e=>{
  e.preventDefault()
  const caption=a.querySelector('img').alt
  modal.querySelector('img').src=a.href
  modal.querySelector('img').alt=modal.querySelector('p').textContent=caption
  modal.showModal()
  track('screen',{caption})
})
modal.onclick=e=>{if(e.target===modal)modal.close()}
one('video').addEventListener('play',()=>track('john_play'),{once:true})
one('video').addEventListener('ended',()=>track('john_end'),{once:true})
function sticky(){
  one('.sticky').classList.toggle('on',one('.hero .buy').getBoundingClientRect().bottom<0 && one('#price').getBoundingClientRect().top>innerHeight-80)
}
addEventListener('scroll',sticky,{passive:true})
addEventListener('resize',sticky)
sticky()
