import {$,$$,icon,link,act,ib,esc,mount,sections,modal,closeModal,go,toast} from './ui/kit.js'
import {state as s,prefs,save,demoMode} from './store.js'
import {desk,inspect,toggleBookmark} from './views/desk.js'
import {lessons} from './views/syllabus.js'
import {tools,svg,dot,spark,rep} from './science/plates.js'
import {random} from './science/math.js'

import {lab} from './views/lab.js'
import {academy} from './views/academy.js'
import {experiments,data,models,availableSets} from './views/research.js'
import {atlas} from './views/atlas.js'
import {journal,settings} from './views/notebook.js'
import {python} from './views/python.js'
const views={desk,python,atlas,journal,settings,experiments,data,models,lab,academy}
import {annotations} from './glossary/annotations.js'
const glossary=annotations(s)
let page,current='desk'
const previous = new URLSearchParams(location.search).get('look') === 'original'
const rng=random(32)
const avatar=svg(40,40,'<defs><radialGradient id="moon" cx=".25" cy=".27" r=".74"><stop stop-color="#f0ecff"/><stop offset=".62" stop-color="#aea3e5"/><stop offset="1" stop-color="#343046"/></radialGradient></defs>'+dot(20,20,20,'url(#moon)')+rep(180,()=>dot(rng()*40,rng()*40,rng()**5*3+.2,'#30294e',.2*rng()))+spark(27,15,5,'white'),'','avatar')
function shell(){
 const nav=k=>link(k,icon(k,21)+'<span>'+sections[k]+'</span>','rail-item'+(k===current?' on':''),`title="${sections[k]}" aria-label="${sections[k]}" ${k===current?'aria-current="page"':''}`)
 $('aside').innerHTML=`<a href="#desk" class="brand" aria-label="Neural Lab"><img src="mark.svg" alt=""><span>Neural Lab</span></a>
 <nav aria-label="Разделы">${nav('desk')}
 <div class="group-label">Обучение</div>${['academy','lab','atlas','python'].map(nav).join('')}
 <div class="group-label">Исследования</div>${['experiments','data','models','journal'].map(nav).join('')}
 <div class="rail-bottom">${nav('settings')}${act('demo',icon('info',17)+'<span>'+(demoMode?'Выйти из демо':'Деморежим')+'</span>','demo',demoMode?'title="Выйти из демо" aria-label="Выйти из демо"':'title="Деморежим" aria-label="Деморежим"')}</div></nav>`
 $('header').innerHTML=`${ib('menu',innerWidth<=1000?'menu':'pane','Меню разделов','panel-toggle',21)}
 <h1>${sections[current]}</h1><div class="bar-right">
 ${act('search',icon('search',21)+'<span>Поиск</span> <kbd>⌘ K</kbd>','search','aria-label="Поиск"')}
 ${ib('bell','bell','Уведомления','bell'+(s.seen?' seen':''),23)}<span class="vline"></span>
 ${act('profile',avatar+'<span>'+esc(s.name)+'</span>'+icon('down',15),'profile','aria-label="Профиль"')}</div>`
}
function render(){
 glossary.close();page?.destroy?.();closeModal()
 document.documentElement.classList.remove('opened')
 const [route,...args]=location.hash.slice(1).split('/')
 current=Object.hasOwn(sections,route)?route:'desk'
 // Type spans every section. The instrument renderer is still route-specific.
 document.documentElement.classList.toggle('typeset', !previous)
 const review = !previous && (current === 'desk' || (current === 'lab' && args[0] === '0'))
 document.documentElement.classList.toggle('study', review)
 document.title=sections[current]+' · Neural Lab'
 prefs();shell()
 page=views[current]?.(args,render,shell,review)||{}
 glossary.refresh(current,args[0])
 scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const href=e.target.closest('a[href^="#"]')?.getAttribute('href')
 if(href){closeModal();if(href===location.hash){e.preventDefault();render()}return}
 const b=e.target.closest('[data-a]')
 if(!b||b.disabled)return
 let [op,...args]=b.dataset.a.split(':')
 switch(op){
 case 'menu':if(innerWidth<=1000)document.documentElement.classList.toggle('opened');else{s.rail=!s.rail;prefs();save()}break
 case 'bookmark':toggleBookmark(+args[0]);break
 case 'inspect':inspect(2,undefined,document.documentElement.classList.contains('study'));break
 case 'close':closeModal();break
 case 'progress':modal('Мой прогресс','<p>В центре шкалы — доля пройденных уроков Академии. Завершите проверочное задание в конце урока, чтобы обновить её. У практикумов и Python свои счётчики.</p>');break
 case 'demo':modal(demoMode?'Выход из деморежима':'Демонстрационный режим',`<div class="stack"><p>${demoMode?'Ваш личный прогресс сохранён. После выхода откроется ваш рабочий стол.':'Посмотрите пример профиля с пройденными уроками, записями и экспериментами. Изменения в деморежиме сохраняются отдельно.'}</p>${act('switchMode',demoMode?'Вернуться к обучению':'Включить деморежим','btn primary')}</div>`);break
 case 'switchMode':{
  const url=new URL(location.href)
  if(demoMode)url.searchParams.delete('demo')
  else url.searchParams.set('demo','1')
  url.hash='desk'
  location.assign(url.href)
  break
 }
 case 'profile':modal(esc(s.name),`<div class="stack">${link('settings','Настройки профиля','btn')}${link('academy/saved','Закладки · '+s.bookmarks.length,'btn')}${link('journal','Научный журнал','btn')}</div>`);break
 case 'bell':s.seen=true;save();b.classList.add('seen')
 modal('Уведомления',`<div class="stack"><p>Ваш текущий урок в Академии</p>${link('academy/'+s.current,lessons[s.current].title,'btn')}${s.runs[0]?'<p>Последний эксперимент завершён</p>'+link('experiments/run/'+s.runs[0].id,esc(s.runs[0].name),'btn'):''}</div>`);break
 case 'search':search();break
 default:page?.action?.(op,args,b)
  if(op==='toggle'&&args[0]==='annotations')glossary.refresh(current)
 }
})
function search(){
 glossary.close()
 const items=[...['Перцептрон','Свёрточная сеть','Трансформер'].map((t,i)=>['atlas/'+i,t,'Атлас']),...availableSets().map(d=>['data/'+d.id,d.name,'Выборка']),...Object.entries(sections).map(([k,t])=>[k,t,'Раздел']),...tools.map((t,i)=>['lab/'+i,t,'Практикум']),
 ...lessons.map((t,i)=>['academy/'+i,t.title,'Урок']),...s.notes.map(n=>['journal/'+n.id,n.title,'Журнал']),
 ...s.models.map(m=>['models/'+m.id,m.name,'Модель']),...s.runs.map(r=>['experiments/run/'+r.id,r.name,'Эксперимент'])]
 modal('Поиск по лаборатории','<input id="query" type="search" autofocus placeholder="Термин, урок, инструмент или запись" aria-label="Запрос"><div id="results"></div>','',()=>{
  const q=$('#query'),norm=v=>v.toLowerCase().replaceAll('ё','е')
  q.oninput=()=>{
   let v=norm(q.value.trim())
   glossary.close()
   const terms=glossary.results(v)
   const routes=items.filter(([,t,k])=>norm(k+' '+t).includes(v)).slice(0,v?60:16).map(([r,t,k])=>link(r,esc(t)+'<span class="meta">'+k+'</span>','note-line spread')).join('')
   $('#results').innerHTML=(terms+routes)||'<p style="padding-top:20px">Совпадений нет. Попробуйте другое название.</p>'
  }
  q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#results button, #results a')?.click()}}
  q.oninput();q.focus()
 })
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape')document.documentElement.classList.remove('opened')
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'){e.preventDefault();search()}
})
window.addEventListener('hashchange',render)
matchMedia('(max-width:1000px)').addEventListener('change',()=>{document.documentElement.classList.remove('opened');shell()})
render()
