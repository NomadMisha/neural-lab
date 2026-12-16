import {state as s,save} from '../store.js'
import {icon,link,act,ib,mount,$,$$,range,select,tabs,toast,go,uid} from '../ui/kit.js'
import {tools,palettes,plate} from '../science/plates.js'
import {activationStudy} from '../science/activation-study.js'
import {plots} from '../science/plots.js'
import {contextFor} from '../glossary/match.js'
import {skill} from './desk.js'
const labs=[
 ['Проведите точку по графику. Сравните, какие значения пропускают три функции.','fn:Сигмоида/ReLU/tanh','x:Вход x:1:-6:6:0.05'],
 ['Подберите шаг η. Один шаг умножает обе координаты на 1 − η. При η > 1 точка перелетает через минимум.','start:Начальная координата x:-1.9:-2:2','lr:Шаг η:0.28:0.01:1.9:0.01','steps:Итерации:3:0:18:1'],
 ['Соберите параллелограмм. Мятный вектор соединяет начало координат с конечной точкой суммы.','ax:a по x:2:-3:3:1','ay:a по y:3:-3:3:1','bx:b по x:-3:-3:3:1','by:b по y:1:-3:3:1'],
 ['Два входа, два веса и одно смещение. Выход ограничен сигмоидой. Попробуйте получить ровно 0,5.','x1:Вход x₁:1:-2:2','x2:Вход x₂:0.5:-2:2','w1:Вес w₁:0.8:-2:2','w2:Вес w₂:-0.6:-2:2','b:Смещение b:0.2:-2:2'],
 ['Сетка показывает образ квадрата [−1, 1]². При нулевом определителе его площадь исчезает.','a:Строка 1 · a:1.5:-2:2:0.25','b:Строка 1 · b:0.5:-2:2:0.25','c:Строка 2 · c:-0.5:-2:2:0.25','d:Строка 2 · d:1:-2:2:0.25'],
 ['Один скалярный запрос и три ключа. Толщина линий отражает вес внимания. Обнулите запрос и сравните доли.','q:Запрос q:1:-3:3','k1:Ключ 1:-1:-2:2','k2:Ключ 2:1.4:-2:2','k3:Ключ 3:0.7:-2:2']
]
export function lab([id],redraw,shell,review=false){
 if(!labs[+id]){
  mount(`<section class="page stack"><div class="spread wrap"><h2 class="headline">Инструменты</h2><span class="small muted">Пройдено ${s.practiced.length} из 6</span></div>
  <div class="lab-catalog">${tools.map((t,i)=>`<div>${skill(i)}<p class="small sub" data-gloss="${contextFor('lab',i)}">${labs[i][0]}</p>${s.practiced.includes(i)?'<div class="green small row">'+icon('done',16)+'Пройдено</div>':''}</div>`).join('')}</div></section>`)
  return
 }
 const i=+id,[copy,...params]=labs[i]
 let result,timer,values
 const status=()=>s.practiced.includes(i)?icon('done',18)+'Пройдено':'Завершить практикум'
 function build(){
  mount(`<section class="page stack">
   <div class="spread wrap">${link('lab','Все практикумы')}${select('tool',tools,i,'aria-label="Практикум"')}</div>
   <div class="workbench" style="--tone:${palettes[i]}">
    <div class="plot-sheet stack"><div class="spread"><h2 class="headline">${tools[i]}</h2>${ib('default','reset','Начальные значения')}</div>
     <div id="plot"></div><div class="formula" id="expression"></div>
    </div>
    <div class="controls stack"><span class="cap">Параметры</span>
    <form id="params" class="stack">${params.map(t=>{let [k,l,...args]=t.split(':');return k==='fn'?select(k,{sigmoid:'Сигмоида',ReLU:'ReLU',tanh:'tanh'},'sigmoid','aria-label="Активация"'):range(l,k,...args.map(Number))}).join('')}</form>
    ${i===1?act('step',icon('play',16,true)+'По шагам'):''}
    ${review?`<label class="tangent"><input id="slope" type="checkbox" checked>Показать касательную</label>
    <p class="small sub">Перемещайте точку по кривой. Производная показывает наклон касательной в этой точке.</p>`:`<p class="small sub">${copy}</p>`}</div>
   </div><div class="actions">${act('complete',status(),s.practiced.includes(i)?'btn':'btn primary',`aria-pressed="${s.practiced.includes(i)}"`)}${act('put',icon('journal',18)+'Записать в журнал')}</div></section>`)
  $('[name=tool]').onchange=e=>go('lab/'+e.target.value)
  $('#params').oninput=draw
  if(review)$('#slope').onchange=draw
  draw()
  if(i===0){
   const plot=$('#plot')
   plot.className='dragplot'
   function move(e){
    const r=plot.firstElementChild.getBoundingClientRect(),el=$('[name=x]')
    el.value=((e.clientX-r.left)/r.width*640-320)/44
    el.dispatchEvent(new Event('input',{bubbles:true}))
   }
   plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);move(e)}
   plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))move(e)}
  }
 }
 function draw(){
  values=Object.fromEntries([...new FormData($('#params'))].map(([k,v])=>[k,k==='fn'?v:+v]))
  const tangent=review&&$('#slope').checked
  result=review?activationStudy(values,tangent):plots[i](values)
  const plot=$('#plot')
  if(review&&plot.dataset.fn===values.fn){
   // A drag only moves the probe. Keep the curve, hatch and axes in place.
   $('.probe',plot).innerHTML=result.overlay
   $('svg',plot).setAttribute('aria-label',result.txt)
  }else{
   plot.innerHTML=result.body
   if(review)plot.dataset.fn=values.fn
  }
  const expr=$('#expression')
  if(review){
   const input=$('#params output')
   input.value=input.value.replace('-','−')
   expr.innerHTML=`<span>${result.output}</span>${tangent?`<span>${result.derivative}</span>`:''}`
  }else expr.textContent=result.txt
 }
 build()
 return {destroy(){clearInterval(timer)},action(op,args,b){
  if(op==='default'){clearInterval(timer);timer=0;build()}
  if(op==='step'){
   const el=$('[name=steps]')
   if(timer){clearInterval(timer);timer=0;b.textContent='По шагам';return}
   el.value=0;el.dispatchEvent(new Event('input',{bubbles:true}));b.textContent='Пауза'
   timer=setInterval(()=>{el.stepUp();el.dispatchEvent(new Event('input',{bubbles:true}));if(el.value===el.max)b.click()},360)
  }
  if(op==='complete'){
   if(!s.practiced.includes(i)){s.practiced.push(i);toast('Практикум завершён')}else{s.practiced=s.practiced.filter(n=>n!==i);toast('Отметка о прохождении снята')}
   save();b.innerHTML=status();b.classList.toggle('primary',!s.practiced.includes(i));b.setAttribute('aria-pressed',s.practiced.includes(i))
  }
  if(op==='put'){
   let id=uid()
   s.notes.unshift({id,title:tools[i],body:Object.entries(values).map(([k,v])=>k+' = '+v).join(' · ')+'\n\n'+result.txt+'\n\n',kind:'Наблюдение',time:Date.now()})
   save();go('journal/'+id)
  }
 }}
}
