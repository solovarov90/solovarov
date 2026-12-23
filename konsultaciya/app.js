const one = s => document.querySelector(s)
const track = (event, data = {}) => {
  if (window.ym) ym(113666612,'reachGoal','consult_'+event,data)
  if (window.gtag) gtag('event','consult_'+event,data)
}
document.querySelectorAll('.buy').forEach(a=>a.addEventListener('click',()=>track(a.dataset.src)))
const plans=[
  [one('#pain').textContent,one('#choice').textContent,...Array.from(document.querySelectorAll('#plan li'),li=>li.lastChild.textContent)],
  ['«На расшифровку и пост после эфира уходит весь вечер»','Возьмём отрывок твоего эфира. Составим запрос, который сохранит твою лексику и привяжет каждую цитату к исходнику.',
   'Выбери три минуты записи. Отметь главную мысль и одну точную цитату.','Собери из расшифровки план и черновик. Сверь цитаты с записью.','Попробуй тот же запрос на другом эфире. Сравни время до публикации с обычным.'],
  ['«На созвоне всё решили, а потом непонятно, кто что делает»','Из обезличенного фрагмента встречи соберём таблицу задач. Если срок не называли, ИИ должен оставить вопрос.',
   'Запиши вручную решения, имена ответственных и сроки по одной встрече.','Дай ИИ тот же текст и шаблон. Проверь, где он перепутал предложение с решением.','Повтори на новой встрече. Сверь задачи с командой, запиши число правок.']
]
document.querySelectorAll('.switch button').forEach(btn=>btn.onclick=()=>{
  const i=Number(btn.dataset.id)
  document.querySelectorAll('.switch button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
  one('#counter').textContent='0'+(i+1)+' / 03'
  one('#pain').textContent=plans[i][0]
  one('#choice').textContent=plans[i][1]
  document.querySelectorAll('#plan li').forEach((li,n)=>li.lastChild.textContent=plans[i][n+2])
  track('example',{topic:btn.textContent})
})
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
