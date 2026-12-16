import {state as s,save} from '../store.js'
import {modules,lessons} from './syllabus.js'
import {icon,link,act,ib,mount,$,$$,pad,toast} from '../ui/kit.js'
import {bookmark,inspect} from './desk.js'
import {tools,plate,palettes} from '../science/plates.js'
import {orrery,instrument} from '../science/orrery.js'
export function academy([id]){
 const current=lessons[+id]?+id:s.current, unit=Math.floor(current/6),l=lessons[current]
 const toc=i=>link('academy/'+i,`<span class="flex">${lessons[i].title}</span>${s.done.includes(i)?icon('done',18):''}`,'topic '+(i===current?'on':''))
 const contents=`<div class="contents stack"><div class="spread"><h2>Программа</h2>${link('academy/saved',icon('bookmark',18)+' '+s.bookmarks.length,'link row','title="Закладки"')}</div>
 ${modules.map((m,i)=>`<details ${i===unit?'open':''}><summary>${m}${icon('down',15)}</summary>${lessons.slice(i*6,i*6+6).map((_,j)=>toc(i*6+j)).join('')}</details>`).join('')}</div>`
 if(id==='saved'){
  mount(`<section class="page stack"><div class="spread"><h2>Закладки</h2>${link('academy','К урокам')}</div>${s.bookmarks.length?s.bookmarks.map(toc).join(''):'<p class="prose">Добавляйте уроки с помощью значка закладки рядом с названием.</p>'}</section>`)
  return
 }
 s.current=current;save()
 const right=(current+1)%3
 const figure=current===15?`<div class="lesson-chart">${instrument('lessonNet')}${ib('inspect','expand','Увеличить схему')}</div>`:
 `<div class="figure" style="--tone:${palettes[l.lab]}">${plate(l.lab)}<div class="stack"><span class="cap">Связанный практикум</span><h2>${tools[l.lab]}</h2>${link('lab/'+l.lab,'Исследовать','btn sm')}</div></div>`
 mount(`<section class="page reader">${contents}
 <article class="stack">
 <div class="spread"><span class="cap accent">Модуль ${pad(unit+1)}　 /　 Урок ${current%6+1} из 6</span>${bookmark(current)}</div>
 <div class="headline">${l.title}</div><p class="prose">${l.text}</p>
 ${figure}
 ${current===15?'<p class="prose">Нажмите на светящийся узел, чтобы разобрать его слой. Матрица W хранит веса связей, вектор b задаёт смещения. Функция ReLU обнуляет отрицательные значения. Без нелинейности несколько таких преобразований можно было бы заменить одним аффинным.</p>':''}
 <div class="formula">${l.formula}</div>
 ${current===15?`<p class="prose">Второй скрытый слой принимает восемь чисел и выдаёт двенадцать. На каждую пару входа и выхода приходится один вес, на каждый выход — ещё одно смещение.</p>${link('lab/3','Проверить работу одного нейрона')}`:''}
 <div class="quiz stack"><span class="cap">Проверка знаний</span><h3>${l.q}</h3>
 <div class="actions">${l.answers.map((_,i)=>act('answer:'+i,l.answers[(i+3-right)%3],'btn')).join('')}</div><p id="verdict" role="status"></p></div>
 <div class="spread wrap">${current?link('academy/'+(current-1),'Предыдущий урок'):'<span></span>'}${current===35?link('desk','На рабочий стол','btn'):link('academy/'+(current+1),'Следующий урок','btn primary')}</div>
 </article></section>`)
 const net=current===15?orrery($('#lessonNet'),inspect):null
 return {destroy:()=>net?.destroy(),action(op,[idx],btn){
  if(op!=='answer')return
  const ok=+idx===right
  $$('.quiz button').forEach(b=>b.classList.remove('wrong','correct'))
  btn.classList.add(ok?'correct':'wrong')
  $('#verdict').textContent=ok?'Верно. Урок пройден.':'Попробуйте ещё раз. Сверьтесь с формулой выше.'
  if(ok&&!s.done.includes(current)){
   s.done.push(current);save()
   $('.topic.on').insertAdjacentHTML('beforeend',icon('done',18))
   toast('Прогресс обновлён')
  }
 }}
}
