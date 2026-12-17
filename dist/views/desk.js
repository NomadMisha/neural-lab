import {link,act,ib,icon,$,$$,pad,esc,date,modal,toast,mount} from '../ui/kit.js'
import {state as s,save} from '../store.js'
import {orrery,instrument,shape,layers} from '../science/orrery.js'
import {plate,dial,tools,palettes,curve,svg} from '../science/plates.js'
import {studyInstrument,drawStudy} from '../science/orbit-study.js'
import {miniature,scaleDial,lossTrace} from '../science/studies.js'
import {lessons} from './syllabus.js'
export function bookmark(i){
 const on=s.bookmarks.includes(i)
 return ib('bookmark:'+i,'bookmark',on?'Убрать из закладок':'Добавить в закладки','box'+(on?' active':''),20,on)
}
export function toggleBookmark(i){
 if(s.bookmarks.includes(i)){s.bookmarks=s.bookmarks.filter(n=>n!==i);toast('Закладка удалена')}
 else{s.bookmarks.push(i);toast('Урок добавлен в закладки')}
 save()
 $$('[data-a="bookmark:'+i+'"]').forEach(el=>el.outerHTML=bookmark(i))
}
export const desc=['Четыре числа описывают один объект. Входные узлы передают значения признаков первому скрытому слою.',
 'Каждый из восьми нейронов получает четыре входа. Умножаем их на веса, добавляем смещение и применяем функцию активации.',
 'Двенадцать нейронов собирают признаки из восьми выходов предыдущего слоя. Нити показывают все 96 связей между этими слоями.',
 'Восемь нейронов объединяют признаки предыдущего слоя. Без нелинейности цепочку таких слоёв можно было бы заменить одним аффинным преобразованием.',
 'Три выхода соответствуют трём классам. Softmax превращает оценки сети в вероятности. Их сумма равна единице.']
export function inspect(l=2,n,review=false){
 const figure=review?studyInstrument:instrument
 modal('Многослойный перцептрон',`<div class="scope"><div>${figure('scopeCanvas')}<div class="row">${ib('rotate','rotate','Автовращение')}${ib('restore','reset','Исходный ракурс')}</div></div>
 <div class="stack"><span class="cap">Слои сети</span>
 <div class="layers">${shape.map((v,i)=>act('layer:'+i,v,'',`title="${layers[i]}"`)).join('')}</div>
 <div id="layerText" class="stack"></div>${link('atlas','Открыть в атласе','btn')}</div></div>`,'large',el=>{
  let net=orrery($('#scopeCanvas'),show,l,review?drawStudy:null)
  function show(i,k){
   net.select(i)
   $$('.layers button',el).forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)})
   $('#layerText').innerHTML=`<h2>${layers[i]}${k!=null?' · '+(k+1):''}</h2><p>${desc[i]}</p><div class="mono accent">${i?'W · '+shape[i]+' × '+shape[i-1]+' + '+shape[i]+' смещ.':'x ∈ ℝ⁴'}</div>`
  }
  show(l,n)
  $$('.layers button',el).forEach((b,i)=>b.onclick=()=>show(i))
  $('[data-a=rotate]',el).onclick=e=>e.currentTarget.classList.toggle('active',net.spin())
  $('[data-a=restore]',el).onclick=()=>{const b=$('[data-a=rotate]',el);if(b.classList.contains('active'))b.click();net.reset()}
  return ()=>net.destroy()
 })
}
export const skill=i=>link('lab/'+i,plate(i)+'<span>'+tools[i]+'</span>','skill',`style="--tone:${palettes[i]}" aria-label="${tools[i]}"`)
export function historyRows(limit=3,review=false){
 return s.runs.slice(0,limit).map((r,i)=>{
  const yy=r.history.map(k=>k.loss),max=Math.max(.01,...yy),min=Math.min(...yy),c=palettes[i%6]
  return link('experiments/run/'+r.id,`<span style="color:${c}">${icon('experiments',22)}</span><span title="${esc(r.name)}" class="flex truncate">${esc(r.name)}</span>
   ${review?lossTrace(yy,c):svg(90,30,curve(yy.length-1,t=>[2+86*t,4+22*(yy[Math.round(t*(yy.length-1))]-min)/(max-min||1)],c,.95,1.4),'Динамика потерь')}
   <span class="metric mono">${(100*r.acc).toFixed(1).replace('.',',')}%</span><span class="meta">${date(r.time)}</span>`,'run-line')
 }).join('')||link('experiments','Запустить первый эксперимент')
}
const studySkill=i=>link('lab/'+i,miniature(i)+'<span>'+tools[i]+'</span>','skill',`style="--tone:${palettes[i]}" aria-label="${tools[i]}"`)
export function desk(args,redraw,shell,review=false){
 const next=lessons.findIndex((_,i)=>i>s.current&&!s.done.includes(i))
 const n=s.done.includes(s.current)&&next!==-1?next:s.current,l=lessons[n],p=s.done.length/lessons.length
 const longTitle=l.title.length>28||(review&&l.title.split(' ').some(w=>w.length>=15))
 mount(`<section class="desk"><div class="hero"><div class="hero-text">
  <div class="eyebrow"><span class="row">${icon('academy',19)} Академия</span><span>Модуль ${pad(Math.floor(n/6)+1)}</span></div>
  <h2 class="${longTitle?'long':''}">${l.title}</h2>
  <div class="lesson-meta row"><span>Урок ${n%6+1} из 6</span><b></b><span class="row">${icon('clock',17)} ${l.min} мин</span></div>
  <div class="row hero-actions">${link('academy/'+n,icon('play',17,true)+(s.done.includes(n)?'Повторить урок':s.done.length?'Продолжить урок':'Начать урок'),'btn primary')}${bookmark(n)}</div></div>
  <div class="machine">${review?studyInstrument():instrument()}</div>
  <div class="hero-tools">${ib('spin','rotate','Автовращение','',21)}${ib('inspect','expand','Разобрать сеть по слоям','',19)}</div>
 </div>
 <div class="bench"><div class="instruments">
 <div class="spread sect-title"><h2>Практикумы</h2> ${link('lab','Все практикумы')}</div>
 <div class="gallery">${[0,1,2].map(review?studySkill:skill).join('')}</div></div>
 <div class="progress"><div class="spread sect-title"><h2>Мой прогресс</h2>${ib('progress','info','Как считается прогресс','',18)}</div>
 ${link('academy',`<div class="gauge">${review?scaleDial(p):dial(p)}<div>${Math.round(p*100)}<span>%</span></div></div>
 <div class="reading">${[['Уроки',s.done.length,lessons.length],['Практикумы',s.practiced.length,6],['Python',s.solved.length,5]].map(([k,v,t])=>`<div class="spread"><span>${k}</span><div class="score">${v} <span>/ ${t}</span></div></div>`).join('')}</div>`,'progress-body')}</div>
 <div class="recents">
 <div class="spread sect-title"><h2>Эксперименты</h2>${link('experiments',icon('plus',17)+'Новый','link row')}</div>${historyRows(3,review)}</div>
 <div class="diary"><div class="spread sect-title"><h2>Научный журнал</h2>${link('journal/new',icon('plus',21),'ib','title="Новая запись" aria-label="Новая запись"')}</div>
 ${s.notes.slice(0,3).map(n=>link('journal/'+n.id,`${icon('pen',19)}<span title="${esc(n.title)}" class="flex truncate">${esc(n.title||'Без названия')}</span><span class="meta">${date(n.time)}</span>`,'note-line')).join('')||link('journal/new','Новая запись')}</div>
 </div></section>`)
 const net=orrery($('#orrery'),(i,n)=>inspect(i,n,review),-1,review?drawStudy:null)
 const spinButton=$('[data-a=spin]')
 function toggleRotation(){
  const active=net.spin()
  spinButton.classList.toggle('active',active)
  spinButton.setAttribute('aria-pressed',String(active))
 }
 spinButton.onclick=toggleRotation
 toggleRotation()
 return net
}
