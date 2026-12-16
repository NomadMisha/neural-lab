import {state as s,prefs,save} from '../store.js'
import {icon,link,act,ib,mount,$,$$,select,tabs,toast,go,uid,esc,date,modal,closeModal,download} from '../ui/kit.js'

const kinds=['Наблюдение','Гипотеза','Результат']
export function journal([id],redraw){
 const rec=id==='new'||!s.notes.length?{id:uid(),title:'',body:'',kind:kinds[0],time:Date.now()}:s.notes.find(n=>n.id===id)||s.notes[0]
 let filter=0,q='',debounce,editing=false
 const route=location.hash
 mount(`<section class="page stack"><div class="spread wrap">
  <div id="noteFilter">${tabs(['Все записи',...kinds],filter,'kind')}</div>${link('journal/new',icon('plus',18)+'Новая запись','btn primary')}</div>
 <div class="book"><div class="index"><input id="noteSearch" placeholder="Поиск в журнале" aria-label="Поиск в журнале"><div id="noteList"></div></div>
 <div class="notebook stack"><div class="spread wrap"><div class="actions">${select('kind',kinds,kinds.indexOf(rec.kind),'aria-label="Тип записи"')}<span class="meta" id="stamp"></span></div>
 <div class="row">${s.annotations?act('readNote','Читать','link','aria-pressed="false" title="Читать с научными аннотациями"'):''}${ib('saveNote','save','Сохранить запись')}${ib('exportNote','export','Скачать текст')}${ib('deleteNote','trash','Удалить запись')}</div></div>
 <article class="gl-reading" hidden><h2 class="headline"></h2><div class="prose"></div></article>
 <textarea id="noteTitle" rows="1" class="headline" placeholder="Заголовок" aria-label="Заголовок записи" maxlength="110">${esc(rec.title)}</textarea>
 <textarea id="body" placeholder="Запишите идею, ход опыта или наблюдение…" maxlength="40000" aria-label="Текст записи">${esc(rec.body)}</textarea>
 <div class="spread meta"><span id="saved" role="status"></span><span id="count"></span></div></div></div></section>`)
 const title=$('#noteTitle'),body=$('#body')
 // Keep the stored title on one line even when the editor wraps it.
 let observer
 function fitTitle(){
  if(!observer||!title.isConnected)return
  title.style.height='auto'
  title.style.height=title.scrollHeight+1+'px'
 }
 if(!CSS.supports('field-sizing','content')){
  let width
  observer=new ResizeObserver(([entry])=>{
   if(width===entry.contentRect.width)return
   width=entry.contentRect.width
   fitTitle()
  })
  observer.observe(title)
  document.fonts.ready.then(fitTitle)
 }
 title.oninput=()=>{
  if(title.value.includes('\n')){
   const cursor=title.selectionStart
   title.value=title.value.replace(/\n/g,' ')
   title.setSelectionRange(cursor,cursor)
  }
  fitTitle()
 }
 title.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();body.focus()}}
 function list(){
  const filtered=s.notes.filter(n=>(!filter||n.kind===kinds[filter-1])&&(n.title+' '+n.body).toLowerCase().includes(q))
  $('#noteList').innerHTML=filtered.map(n=>link('journal/'+n.id,`<span>${esc(n.title||'Без названия')}</span><small>${n.kind} · ${date(n.time)}</small>`,'entry '+(n.id===rec.id?'on':''))).join('')||'<p class="sub small">Нет подходящих записей</p>'
  $('#stamp').textContent=date(rec.time)+(rec.demo?' · Демо':'')
  $('#count').textContent=body.value.length+' симв.'
 }
 function commit(){
  clearTimeout(debounce)
  if(!editing)return
  editing=false
  if(!title.value.trim()&&!body.value.trim()){$('#saved').textContent='Пустая запись не сохранена';return}
  Object.assign(rec,{title:title.value.trim(),body:body.value,time:Date.now(),demo:false,kind:kinds[+$('[name=kind]').value]})
  s.notes=[rec,...s.notes.filter(n=>n.id!==rec.id)]
  const saved=save();list();$('#saved').textContent=saved?'Сохранено в браузере':'Только в этой вкладке'
  if(location.hash===route)history.replaceState(null,'','#journal/'+rec.id)
 }
 $('#noteSearch').oninput=e=>{q=e.target.value.trim().toLowerCase();list()}
 $('.notebook').oninput=()=>{editing=true;clearTimeout(debounce);$('#saved').textContent='Редактирование…';$('#count').textContent=body.value.length+' симв.';debounce=setTimeout(commit,420)}
 list()
 if(id==='new')title.focus()
 window.addEventListener('pagehide',commit)
 return {destroy(){observer?.disconnect();commit();window.removeEventListener('pagehide',commit)},action(op,[v]){
  if(op==='readNote'){
   const view=$('.gl-reading'),read=view.hidden
   view.hidden=!read
   title.hidden=body.hidden=read
   const button=$('[data-a="readNote"]')
   button.textContent=read?'Изменить':'Читать'
   button.setAttribute('aria-pressed',String(read))
   button.title=read?'Вернуться к редактированию':'Читать с научными аннотациями'
   if(read){
    $('h2',view).textContent=title.value||'Без названия'
    $('div',view).textContent=body.value||'Пока нет текста'
   }else fitTitle()
  }
  if(op==='saveNote'){editing=true;commit()}
  if(op==='exportNote'){commit();download((rec.title||'Запись')+'.txt',title.value+'\n\n'+body.value)}
  if(op==='kind'){filter=+v;$('#noteFilter').innerHTML=tabs(['Все записи',...kinds],filter,'kind');list()}
  if(op==='deleteNote')modal('Удалить запись?',`<div class="stack"><p>${esc(title.value||'Без названия')}</p>${act('confirmNote','Удалить запись','btn danger')}</div>`)
  if(op==='confirmNote'){editing=false;clearTimeout(debounce);s.notes=s.notes.filter(n=>n.id!==rec.id);save();closeModal();if(location.hash==='#journal')redraw();else go('journal')}
 }}
}
export function settings(args,redraw,shell){
 const sw=(key,name)=>act('toggle:'+key,`${name}<span class="switch"></span>`,'switchline',`role="switch" aria-checked="${s[key]}"`)
 mount(`<section class="page preferences">
 <div><h2>Профиль</h2><div class="stack"><label class="field">Имя исследователя<input id="researcher" maxlength="32" value="${esc(s.name)}"></label><div>${act('rename','Сохранить имя','btn primary')}</div></div></div>
 <div><h2>Рабочая среда</h2><div class="stack"><span class="small muted">Цвет управления</span><div class="actions">
 ${[['iris','Ирис','#b5a4ff'],['aqua','Мята','#8fe2cf'],['amber','Абрикос','#ffc297']].map(([k,t,c])=>act('accent:'+k,`<i style="background:${c}"></i>${t}`,'btn swatch',`aria-pressed="${s.accent===k}"`)).join('')}</div>
 ${sw('annotations','Научные аннотации')}${sw('motion','Плавные переходы')}${sw('contrast','Повышенный контраст')}${sw('rail','Подписи в боковом меню на компьютере')}</div></div>
 <div><h2>Данные</h2><div class="stack"><p class="prose">Личные и демонстрационные данные хранятся в этом браузере отдельно. Выгрузка в JSON включает записи, импортированные выборки, запуски, параметры моделей, прогресс и код.</p>
 <div class="actions">${act('backup',icon('export',18)+'Экспорт JSON')}${act('clearStudy','Обнулить прогресс','link')}</div></div></div>
 <div><h2>Neural Lab</h2><div class="stack"><p class="prose">Визуальный прототип. Интерфейс, научная графика, учебные данные и расчёты разделены по модулям. Исходники включают шрифты, тесты и руководство по интеграции.</p>
 <div><a class="btn" href="Neural-Lab-source.zip" download>${icon('export',18)}Скачать исходники</a></div></div></div></section>`)
 return {action(op,[k],b){
  if(op==='rename'){const v=$('#researcher').value.trim();if(!v){toast('Введите имя');return}s.name=v;shell();toast('Имя сохранено')}
  if(op==='toggle'){s[k]=!s[k];b.setAttribute('aria-checked',s[k]);prefs()}
  if(op==='accent'){s.accent=k;$$('.swatch').forEach(el=>el.setAttribute('aria-pressed',el===b));prefs()}
  if(op==='backup')download('Neural-Lab-data.json',JSON.stringify(s,null,2),'application/json')
  if(op==='clearStudy')modal('Начать обучение сначала?',`<div class="stack"><p>Сбросятся отметки о пройденных уроках, практикумах и задачах Python. Записи, код, модели и закладки сохранятся.</p>${act('clearConfirmed','Обнулить прогресс','btn danger')}</div>`)
  if(op==='clearConfirmed'){s.done=[];s.practiced=[];s.solved=[];s.current=0;closeModal();toast('Прогресс обнулён')}
  save()
 }}
}
