const one = s => document.querySelector(s)
const track = (event, data = {}) => {
  if (window.ym) ym(113666612,'reachGoal','consult_'+event,data)
  if (window.gtag) gtag('event','consult_'+event,data)
}
document.querySelectorAll('.buy').forEach(a=>a.addEventListener('click',()=>track(a.dataset.src)))
const fields=['pain','choice','line1','line2','result','key','draft','check','prompt']
const topics=['leads','content','meet']
const plans=[
  fields.map(key=>one('#'+key).textContent),
  ['«После эфира не знаю, с чего начать пост»','Разберём короткий фрагмент твоего выступления. Выберем одну мысль и сохраним твои слова.',
   'Из записи · Сначала я смотрю, где клиент остался без ответа.','Из записи · А уже потом считаю, сколько заявок пришло.',
   'Черновик начала поста','Первый абзац','Утром я сначала проверяю, кому мы вчера забыли ответить. Считать новые заявки буду после этого.',
   'Сверим абзац с записью. Уберём обороты, которых ты не используешь, и факты, которых в записи нет.',
   'Выдели одну мысль из расшифровки. Напиши начало поста от первого лица. Под ним приведи точные слова из исходника, на которые опираешься. Не добавляй цифры и истории.'],
  ['«На созвоне договорились, а кто делает — забыли»','Возьмём фрагмент встречи. Отделим то, что люди обещали сделать, от идей, которые только обсудили.',
   'Участник А · Я пришлю смету к пятнице.','Участник Б · Может, позовём ещё дизайнера?',
   'Поручения и открытые вопросы','Одна задача, один вопрос','А пришлёт смету к пятнице. Приглашение дизайнера ещё не согласовано. Ответственного пока нет.',
   'Проверим, что ИИ не записал предложение как принятое решение и не придумал исполнителя.',
   'Собери решения встречи в таблицу. Для каждого укажи задачу, ответственного, срок и цитату. Если данных нет, напиши «уточнить». Идеи без решения вынеси в отдельный список.']
]
let selected=-1
const copy=one('#copy')
function selectTopic(i){
  selected=i
  document.querySelectorAll('.switch button').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.id)===i))
  fields.forEach((key,n)=>one('#'+key).textContent=plans[i][n])
  copy.textContent='Скопировать запрос'
  track('example',{topic:topics[i]})
  links()
}
document.querySelectorAll('.switch button').forEach(btn=>btn.onclick=()=>selectTopic(Number(btn.dataset.id)))
copy.onclick=async()=>{
  try{
    await navigator.clipboard.writeText(one('#prompt').textContent)
    copy.textContent='Запрос скопирован ✓'
  }catch(e){
    const r=document.createRange()
    r.selectNodeContents(one('#prompt'))
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(r)
    copy.textContent='Скопируй выделенный текст'
  }
  track('sample_copy',{topic:topics[Math.max(0,selected)]})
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
  const key=source()+'_'+(topics[selected]||'task')
  document.querySelectorAll('a.buy').forEach(a=>a.href='https://t.me/iisystema_producer_bot?start=consult_'+key)
}
links()
const example=topics.indexOf(params.get('topic'))
if(example>=0)selectTopic(example)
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
