import {state as s,save,demoMode} from '../store.js'
import {icon,link,act,ib,mount,$,$$,range,select,tabs,toast,go,uid,num,esc,date,modal,closeModal,download} from '../ui/kit.js'
import {examples,parseCSV,seedRuns,split,parameters,sizes,predict,startRun} from '../science/network.js'
import {scatter,lossChart,wiring} from '../science/charts.js'
import {historyRows} from './desk.js'

const demos=examples(),datasets=()=>[...demos,...s.sets]
const dataset=id=>datasets().find(d=>d.id===id)||demos[0]
if(demoMode&&!s.seeded){s.runs=seedRuns(demos);s.models=s.runs.slice(0,2).map(r=>({...r,name:r.name+' · MLP'}));s.seeded=true;save()}
const fmt=v=>num(v*100,1)+' %'
const options=()=>Object.fromEntries(datasets().map(d=>[d.id,d.name]))
const legend=()=>'<div class="legend row"><span>Класс 0</span><span>Класс 1</span></div>'
const stats=items=>`<div class="stats">${items.map(([k,v])=>`<div><span class="meta">${k}</span><div>${v}</div></div>`).join('')}</div>`
function importCSV(){
 modal('Импорт CSV',`<div class="stack"><p>Три столбца — два числовых признака и класс 0 или 1. Допустимы запятая или точка с запятой. От 10 до 1000 строк, минимум два объекта каждого класса.</p>
 <div class="formula">x1,x2,class<br>1.3,0.5,0<br>2.1,1.8,1</div>
 <input type="file" accept=".csv,text/csv" id="file" aria-label="Файл CSV">
 <label>Название<input id="set-name" maxlength="60" placeholder="Название выборки"></label><p role="alert" id="msg"></p>
 ${act('import','Добавить выборку','btn primary')}</div>`,'',el=>{
 const file=$('#file')
 file.onchange=()=>{$('#set-name').value=(file.files[0]?.name||'').replace(/\.csv$/i,'').slice(0,60)}
 $('[data-a=import]',el).onclick=async()=>{
  try{
   const f=file.files[0],name=$('#set-name').value.trim()
   if(!f||!name)throw Error('Выберите файл и укажите название.')
   if(f.size>250000)throw Error('Размер файла не должен превышать 250 КБ.')
   const rows=parseCSV(await f.text()),id=uid()
   s.sets.push({id,name,rows});save();go('data/'+id)
  }catch(e){$('#msg').textContent=e.message}
 }
 })
}
export function data([id]){
 const set=dataset(id),all=set.rows,splitData=split(all)
 let filter=-1,page=0,sort=0,asc=1
 mount(`<section class="page stack"><div class="spread wrap">
 <div class="actions">${select('set',options(),set.id,'aria-label="Выборка"')}<span class="meta">${set.demo?'Демоданные':'Локальный CSV'}</span></div>
 <div class="actions">${act('csv',icon('export',18)+'CSV') }${act('upload',icon('plus',18)+'Импорт CSV','btn primary')}</div></div>
 ${stats([['Объекты',all.length],['Признаки',2],['Класс 0',all.filter(r=>!r[2]).length],['Класс 1',all.filter(r=>r[2]).length],['Обучение / тест',splitData.train.length+' / '+splitData.test.length]])}
 <div class="data-grid"><div class="stack"><div class="spread wrap"><h2>Распределение</h2>${legend()}</div>
 <div id="cloud"></div>${link('experiments/new/'+set.id,icon('experiments',19)+'Создать эксперимент','btn')}</div>
 <div class="stack">${tabs(['Все объекты','Класс 0','Класс 1'],0,'filter')}<div id="table"></div>
 <div class="spread"><span class="meta" id="ns"></span><div class="row">${ib('prev','prev','Предыдущая страница')}${ib('next','next','Следующая страница')}</div></div>
 </div></div></section>`)
 $('[name=set]').onchange=e=>go('data/'+e.target.value)
 function update(){
  const rows=all.map((r,i)=>[i+1,...r]).filter(r=>filter<0||r[3]===filter).sort((a,b)=>(a[sort]-b[sort])*asc)
  $('#cloud').innerHTML=scatter(all,null,filter)
  $('#table').innerHTML=`<table><thead><tr>${['№','x₁','x₂','Класс'].map((t,i)=>`<th>${act('sort:'+i,t+(sort===i?(asc?' ↑':' ↓'):''),'')}</th>`).join('')}</tr></thead><tbody>${rows.slice(8*page,8*page+8).map(r=>`<tr>${r.map((v,i)=>`<td class="${i===3?v?'orange':'accent':''}">${num(v,6)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
  $('#ns').textContent=(page*8+1)+'–'+Math.min(rows.length,(page+1)*8)+' из '+rows.length
  $('[data-a=prev]').disabled=page===0;$('[data-a=next]').disabled=(page+1)*8>=rows.length
 }
 update()
 return {action(op,[arg]){
  if(op==='upload')return importCSV()
  if(op==='csv')return download(set.name+'.csv','x1,x2,class\n'+all.map(r=>r.join(',')).join('\n'),'text/csv')
  if(op==='filter'){filter=+arg-1;page=0;$$('.tabs button').forEach((b,i)=>{b.classList.toggle('on',i===+arg);b.setAttribute('aria-pressed',i===+arg)})}
  if(op==='next')page++
  if(op==='prev')page--
  if(op==='sort'){asc=sort===+arg?-asc:1;sort=+arg;page=0}
  update()
 }}
}
function noteOf(run){
 const c=run.config,id=uid()
 s.notes.unshift({id,title:run.name,kind:'Результат',time:Date.now(),body:`Выборка «${dataset(c.set).name}»
Архитектура ${sizes(c).join(' → ')}
Активация ${c.fn}, шаг ${c.lr}
Эпохи ${c.epochs}
Потери на обучении ${num(run.loss,5)}
Точность на тестовой части ${fmt(run.acc)}

Наблюдения
`})
 save();go('journal/'+id)
}
function keep(run){
 modal('Сохранить модель',`<div class="stack"><label>Название<input id="model-name" maxlength="70" value="${esc(run.name)} · MLP"></label>
 ${act('keep','Сохранить','btn primary')}</div>`,'',el=>{
 $('[data-a=keep]',el).onclick=()=>{
  const name=$('#model-name').value.trim()
  if(!name){$('#model-name').focus();return}
  const id=uid()
  s.models.unshift({...run,name,id,time:Date.now(),demo:false,runId:run.id});save();go('models/'+id)
 }
 })
}
const configTemplate=set=>({hidden:[6,4],fn:'tanh',lr:.18,epochs:100,set:dataset(set).id})
export function experiments([mode,id],redraw){
 const past=mode==='run'?s.runs.find(r=>r.id===id):null
 const source=mode==='copy'?[...s.runs,...s.models].find(r=>r.id===id):null
 let cfg=structuredClone((past||source)?.config||configTemplate(id)),active=0,job=null,timer=0,done=past,metric=0
 const running=()=>!!timer
 function design(){
  mount(`<section class="page stack">
  <div class="spread wrap"><h2 class="headline">${done?esc(done.name):'Конструктор сети'}</h2><div class="actions">${act('history','История запусков','link')}${done?link('experiments/copy/'+done.id,'Изменить параметры','btn'):''}</div></div>
  <div class="workbench">
  <div class="plot-sheet stack">
    <div class="spread wrap"><span class="cap">Полносвязная сеть</span><span id="paramcount" class="small muted"></span></div>
    <div id="wires"></div><div id="edit" class="actions"></div>
    <div class="small muted" id="hint"></div>
  </div>
  <div class="controls stack">
   <label class="field"><span class="field-name">Выборка</span>${select('set',options(),cfg.set)}</label>
   <label class="field"><span class="field-name">Активация скрытых слоёв</span>${select('fn',{tanh:'tanh',ReLU:'ReLU'},cfg.fn)}</label>
   ${range('Шаг обучения','lr',cfg.lr,.01,.5,.01)}
   ${range('Эпохи','epochs',cfg.epochs,20,300,10)}
   <div class="stack" id="start-tools"></div>
  </div></div>
  <div id="resultsBlock" class="stack">
  <div id="metrics"></div><div class="twoCharts"><div class="stack"><div id="metric-tabs">${tabs(['Потери','Точность'],metric,'metric')}</div><div id="timeline" tabindex="0" aria-label="Динамика по эпохам. Используйте клавиши влево и вправо."></div><output id="epochTip" class="meta"></output><p class="meta">Потери — бинарная кросс-энтропия на обучении. Точность — доля верных ответов на тестовой части.</p></div>
  <div class="stack"><div class="spread wrap"><h3>Граница решений</h3>${legend()}</div><div id="decision"></div></div></div></div>
  </section>`)
  $$('.controls input, .controls select').forEach(el=>el.oninput=()=>{
   cfg[el.name]=el.tagName==='INPUT'?+el.value:el.value
   if(el.name==='set')$('#decision').innerHTML=scatter(dataset(cfg.set).rows)
   refresh()
  })
  refresh();buttons();charts()
 }
 function refresh(){
  $('#wires').innerHTML=wiring(cfg,done?.model||job?.model,job||done?-1:active)
  const countText=parameters(cfg)+' парам. · '+sizes(cfg).join(' / ')
  if($('#paramcount').textContent!==countText)$('#paramcount').textContent=countText
  if(!(job||done)||!$('#edit .small'))$('#edit').innerHTML=job||done?legendWeights():`<div class="layers">${cfg.hidden.map((n,i)=>act('editLayer:'+i,'H'+(i+1),active===i?'active':'')).join('')}</div>
  <div class="row">${ib('neuron:-1','minus','Уменьшить слой','box')}<output>${cfg.hidden[active]}</output>${ib('neuron:1','plus','Увеличить слой','box')}</div>${cfg.hidden.length<3?act('addLayer','Добавить слой','link'):''}${cfg.hidden.length>1?ib('removeLayer','trash','Убрать выбранный слой'):''}`
  const d=split(dataset(cfg.set).rows)
  const hintText='Обучение на '+d.train.length+' объектах. Отложено для теста — '+d.test.length+'. '+(!done&&!job?'Выберите слой H на схеме и измените число узлов.':'На выходе — сигмоида с порогом 0,5.')
  if($('#hint').textContent!==hintText)$('#hint').textContent=hintText
  if(!job&&!done){
   $('[data-a="neuron:-1"]').disabled=cfg.hidden[active]<=1
   $('[data-a="neuron:1"]').disabled=cfg.hidden[active]>=10
  }
 }
 function legendWeights(){return '<span class="accent small">Положительный вес</span><span class="orange small">Отрицательный вес</span>'}
 function buttons(){
  $$('.controls input,.controls select').forEach(el=>el.disabled=!!job||!!done)
  $('#start-tools').innerHTML=done?act('model',icon('save',18)+'Сохранить модель','btn primary')+act('journal',icon('journal',18)+'В журнал'):act('train',icon(timer?'pause':'play',16,true)+(timer?'Пауза':job?'Продолжить':'Начать обучение'),'btn primary')+(job?act('restart','Сбросить','link'):'')
 }
 function charts(){
  const h=done?.history||job?.history,rows=dataset(cfg.set).rows
  $('#resultsBlock').hidden=!h
  if(!h)return
  const v=h.at(-1),n=h.length-1
  // Keep the label nodes stable while live metric values change.
  const metrics=[['Статус',done?'Завершён':timer?'Обучение':'Пауза'],['Эпоха',n+' / '+cfg.epochs],['Потери',num(v.loss,4)],['Точность',fmt(v.acc)]]
  const cells=$$('#metrics .stats>div>div')
  if(cells.length)cells.forEach((cell,j)=>{cell.textContent=metrics[j][1]})
  else $('#metrics').innerHTML=stats(metrics)
  const chart=$('#timeline'),key=metric?'acc':'loss'
  chart.innerHTML=lossChart(h,cfg.epochs,key)
  const marker=$('.probe',chart)
  let position=n
  const show=i=>{
   position=Math.max(0,Math.min(n,i))
   const x=68+position/cfg.epochs*444,v=h[position],max=metric?1:Math.max(.1,...h.map(d=>d.loss))*1.06
   const y=222-v[key]/max*193
   marker.innerHTML=`<path d="M${x} 29V222" stroke="#e4e2ff" stroke-dasharray="4 4" opacity=".65"/><circle cx="${x}" cy="${y}" r="4" fill="#eeeaff"/>`
   $('#epochTip').textContent='Эпоха '+position+' · Потери '+num(v.loss,5)+' · Точность '+fmt(v.acc)
  }
  show(n);marker.innerHTML=''
  chart.onpointerdown=chart.onpointermove=e=>{const box=chart.firstChild.getBoundingClientRect();show(Math.round(((e.clientX-box.left)*548/box.width-68)*cfg.epochs/444))}
  chart.onpointerleave=()=>{show(n);marker.innerHTML=''}
  chart.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(position+(e.key==='ArrowLeft'?-1:1))}}
  $('#decision').innerHTML=scatter(rows,done?.model||job?.model)
 }
 function stop(){clearInterval(timer);timer=0}
 function train(){
  if(running()){stop();buttons();charts();return}
  const set=dataset(cfg.set)
  if(!job)job=startRun(cfg,set)
  timer=setInterval(()=>{
   for(let j=0;j<Math.ceil(cfg.epochs/48)&&job.history.length<=cfg.epochs;j++)job.step()
   if(job.history.length>cfg.epochs){
    stop()
    done={id:uid(),name:set.name,config:cfg,history:job.history,model:job.model,...job.history.at(-1),time:Date.now()}
    s.runs.unshift(done);save()
    history.replaceState(null,'','#experiments/run/'+done.id)
    $('.headline').textContent=done.name
    $('.page>.spread .actions').insertAdjacentHTML('beforeend',link('experiments/copy/'+done.id,'Изменить параметры','btn'))
    buttons();toast('Обучение завершено')
   }
   refresh();charts()
  },100)
  buttons();refresh();charts()
  if($('#metrics').getBoundingClientRect().bottom>innerHeight)$('#metrics').scrollIntoView({block:'end',behavior:s.motion?'smooth':'instant'})
 }
 design()
 return {destroy:stop,action(op,[v]){
  switch(op){
  case 'train':train();break
  case 'restart':stop();job=null;design();break
  case 'history':modal('История запусков',historyRows(1000));break
  case 'model':keep(done);break
  case 'journal':noteOf(done);break
  case 'metric':metric=+v;$('#metric-tabs').innerHTML=tabs(['Потери','Точность'],metric,'metric');charts();break
  default:
   if(done||job)return
   if(op==='editLayer')active=+v
   if(op==='neuron')cfg.hidden[active]+=+v
   if(op==='addLayer'){cfg.hidden.push(4);active=cfg.hidden.length-1}
   if(op==='removeLayer'){cfg.hidden.splice(active,1);active=0}
   refresh()
  }
 }}
}
export function models([id]){
 const m=s.models.find(x=>x.id===id)||s.models[0]
 if(!m){mount(`<section class="page stack"><h2>Сохранённых моделей пока нет</h2>${link('experiments','Открыть конструктор')}</section>`);return}
 const c=m.config
 mount(`<section class="page stack"><div class="spread wrap"><h2 class="headline">Паспорта моделей</h2>${link('experiments',icon('plus',17)+'Новый эксперимент','btn')}</div>
 <div class="book"><div class="index">${s.models.map(item=>link('models/'+item.id,`<span>${esc(item.name)}</span><small>${date(item.time)}　·　${fmt(item.acc)}</small>`,'entry '+(item.id===m.id?'on':''))).join('')}</div>
 <div class="stack"><div class="spread wrap"><h2>${esc(m.name)}</h2>${ib('exportModel','export','Экспорт весов и параметров')}</div>
 <p class="sub small">${esc(dataset(c.set).name)} · ${c.fn} · ${c.epochs} эпох · ${m.demo?'Демонстрационная модель':'Сохранено локально'}</p>
 ${stats([['Параметры',parameters(c)],['Точность',fmt(m.acc)],['Потери',num(m.loss,4)]])}
 ${wiring(c,m.model)}<h3 class="predict-title">Пробный прогноз</h3>
 <div class="predict">${range('Признак x₁','x1',.3,-3,3,.01)}${range('Признак x₂','x2',1,-3,3,.01)}<div class="formula" id="prob"></div></div>
 <div class="actions">${link('experiments/copy/'+m.id,'Повторить эксперимент','btn primary')}${act('logModel','В журнал')}${ib('deleteModel','trash','Удалить модель')}</div></div></div></section>`)
 function update(){const p=predict(m.model,[+$('[name=x1]').value,+$('[name=x2]').value]);$('#prob').textContent='P(y = 1) = '+fmt(p)}
 $('.predict').oninput=update;update()
 return {action(op){
  if(op==='exportModel')download('neural-model.json',JSON.stringify(m,null,2),'application/json')
  if(op==='logModel')noteOf(m)
  if(op==='deleteModel')modal('Удалить модель?',`<div class="stack"><p>Запуск останется в истории экспериментов.</p>${act('confirmModel','Удалить','btn danger')}</div>`)
  if(op==='confirmModel'){s.models=s.models.filter(v=>v.id!==m.id);save();closeModal();if(location.hash==='#models')models([]);else go('models')}
 }}
}
export const availableSets=datasets
