const one = s => document.querySelector(s)
const invitePage = document.documentElement.hasAttribute('data-invite')
const track = (event, data = {}) => {
  if (invitePage) return
  if (window.ym) ym(113666612,'reachGoal','consult_'+event,data)
  if (window.gtag) gtag('event','consult_'+event,data)
}
function topicFor(a){
  return selected || (a.dataset.src==='example' ? 'leads' : 'task')
}
document.querySelectorAll('.buy').forEach(a=>a.addEventListener('click',()=>track(a.dataset.src,{consult_source:source(),consult_topic:topicFor(a)})))
const sampleFields = ['opening','pain','role','training','step1','step2','step3','trial','takeaway','bookTopic']
const examples = {
  leads: Object.fromEntries(sampleFields.map(id=>[id,one('#'+id).textContent])),
  content: {
    opening: '«Столько идей, а в канале опять тишина»',
    pain: 'В телефоне копятся голосовые и записи эфиров. Чтобы сделать из них пост и сценарий ролика, нужен целый вечер. После работы сил уже нет, и ты снова откладываешь публикацию.',
    role: 'ИИ-редактор в твоём стиле',
    training: 'Собираем твой «второй мозг» из лучших постов, эфиров и вопросов аудитории. На этих примерах учим ИИ-редактора писать твоими словами.',
    step1: 'Принимает голосовое в Telegram и выделяет главную мысль.',
    step2: 'Находит пример из твоей практики, готовит пост для канала и сценарий короткого ролика.',
    step3: 'Присылает оба черновика тебе на проверку. За тобой остаются правки и решение о публикации.',
    trial: 'Возьмём одно голосовое или фрагмент эфира и пару твоих постов. Выделим особенности твоего стиля и вместе с ИИ сделаем первый черновик для канала.',
    takeaway: 'Ты получишь черновик поста, правила для редактора и план, как превращать новые голосовые в публикации и сценарии роликов.',
    bookTopic: 'Разобрать мой контент'
  },
  meet: {
    opening: '«А кто должен был отправить смету?»',
    pain: 'На созвоне обещали смету к пятнице. Уже пятница, а клиент всё ещё ждёт. Все думали, что этим занимается кто-то другой. И вот ты снова ищешь ответственного и объясняешься с клиентом.',
    role: 'ИИ-ассистент для встреч',
    training: 'Собираем «второй мозг» команды из договорённостей, списка проектов и ролей сотрудников. Учим ассистента отличать принятое решение от идеи, которую просто обсудили.',
    step1: 'После созвона собирает в один список, кто что обещал и к какому сроку.',
    step2: 'Показывает, где забыли назначить ответственного или договориться о дате.',
    step3: 'После твоего подтверждения ставит задачи и напоминает о сроках в Telegram.',
    trial: 'Возьмём фрагмент расшифровки твоего созвона. Вместе с ИИ составим список поручений, сверим его с записью и найдём задачи, за которые никто не взялся.',
    takeaway: 'Ты получишь протокол с задачами и сроками, шаблон для следующих созвонов и план настройки напоминаний в Telegram.',
    bookTopic: 'Разобрать мои встречи'
  }
}
let selected = null
function selectTopic(topic){
  if (!Object.prototype.hasOwnProperty.call(examples,topic)) return
  selected = topic
  document.querySelectorAll('.switch button').forEach(btn=>{
    btn.setAttribute('aria-pressed',btn.dataset.topic === topic)
  })
  for (const field of sampleFields) one('#'+field).textContent = examples[topic][field]
  track('example',{topic})
  links()
  sticky()
}
document.querySelectorAll('.switch button').forEach(btn=>{
  btn.onclick=()=>{
    selectTopic(btn.dataset.topic)
    if (innerWidth <= 950 && one('#sample').getBoundingClientRect().top > innerHeight * .48) {
      one('.switch').scrollIntoView({block:'start'})
    }
  }
})
const params=new URLSearchParams(location.search)
// Use bounded source codes understood by the consultation bot. Never forward raw UTM values.
function atlasSource(content){
  const match = /^(?:case|pick|show)_(brain|voxvet|lapis|je|otpusti|smart|avatar|seo|producer|jarvis|tech|iza|mail|pult|buddy)$/.exec(content)
  if (match) return 'atlas' + match[1]
  const pages = new Map([
    ['home', 'home'],
    ['john_review', 'john'],
    ['smart_results', 'smart'],
    ['smart_reviews', 'smart'],
    ['guide_proverka-otveta-ii-po-arhivu-dokumentov', 'archive'],
    ['guide_avtorskiy-stil-ii-golosovye-i-pravki', 'style'],
    ['guide_kogda-napisat-klientu-posle-pauzy', 'clients']
  ])
  return 'atlas' + (pages.get(content) || '')
}
function source(){
  const u=params.get('utm_source'), m=params.get('utm_medium'), c=params.get('utm_campaign')
  if(u==='brain' && c==='second_brain_atlas'){
    const via=params.get('atlas_via')
    const code=atlasSource(params.get('utm_content')||'')
    return ['channel','bot','site','search'].includes(via) ? code+'via'+via : code
  }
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
  if (invitePage) {
    if(window.promoLinks) window.promoLinks(selected)
    return
  }
  const channel=source()
  document.querySelectorAll('a.buy').forEach(a=>{
    const topic = topicFor(a)
    a.href='https://t.me/iisystema_producer_bot?start=consult_'+channel+'_'+topic
  })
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
  const withinPage = one('.hero .buy').getBoundingClientRect().bottom<0 && one('#price').getBoundingClientRect().top>innerHeight-80
  const example = one('#example').getBoundingClientRect()
  const sample = one('#example .buy').getBoundingClientRect()
  const inScenario = example.top < innerHeight*0.45 && example.bottom > innerHeight*0.45
  const amount = invitePage ? '0 ₽' : '5 000 ₽'
  const label = inScenario ? examples[selected || 'leads'].bookTopic+' · '+amount : 'Записаться за '+amount
  const stickyLabel = one('#stickyLabel')
  if (stickyLabel.textContent !== label) stickyLabel.textContent = label
  const target = inScenario ? one('#example .buy').href : one('.hero .buy').href
  const button = one('.sticky .buy')
  if (target && button.href !== target) button.href = target
  const inlineVisible = sample.top < innerHeight-36 && sample.bottom > 0
  one('.sticky').classList.toggle('on',withinPage && !inlineVisible)
}
addEventListener('scroll',sticky,{passive:true})
addEventListener('resize',sticky)
sticky()
