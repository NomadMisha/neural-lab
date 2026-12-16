import {state as s,save} from '../store.js'
import {icon,link,act,ib,mount,$,$$,tabs,toast,go,esc,modal,download} from '../ui/kit.js'
import {runPython} from '../science/python.js'
const tasks=[
 ['Первый вывод','Выведите слова «Привет, мир!» без кавычек. Сохраните запятую и восклицательный знак.','print("Привет, мир!")','Привет, мир!'],
 ['Переменные','Чему равна площадь прямоугольника со сторонами 12 и 8? Выведите произведение переменных.','w = 12\nh = 8\nprint(w + h)','96'],
 ['Список','Найдите среднее трёх чисел. Разделите их сумму на длину списка.','values = [3, 5, 7]\nprint(sum(values))','5'],
 ['Цикл','Напечатайте квадраты целых чисел от 1 до 5 включительно. Каждое число должно быть на отдельной строке.','for i in range(1, 6):\n    print(i)','1\n4\n9\n16\n25'],
 ['Функция ReLU','Дополните функцию. Если вход меньше нуля, верните ноль. Иначе верните сам вход. Выведите результат для −2 и 3.','def relu(x):\n    return x\n\nprint(relu(-2))\nprint(relu(3))','0\n3'],
 ['Песочница','Пишите код, экспериментируйте с формулами и сохраняйте .py. Вкладка помнит последний текст.','# Взвешенная сумма\nx = [1, 2, 3]\nw = [0.2, -0.5, 1.1]\nz = 0\nfor i in range(len(x)):\n    z += x[i] * w[i]\nprint("z =", round(z, 3))']
]
function highlight(text){
 const re=/(#[^\n]*|'[^'\n]*'|"[^"\n]*"|\b(?:if|else|for|in|def|return|True|False|None|and|or|not)\b|\b(?:print|sum|range|int|str|float|max|min|len|round|abs|list)\b|\b\d+\.?\d*)/g
 return text.split(re).map((s,i)=>i%2?`<span class="${s.startsWith('#')?'muted':/^["']/.test(s)?'green':/^\d/.test(s)?'orange':'accent'}">${esc(s)}</span>`:esc(s)).join('')
}
export function python([id]){
 const i=id==='free'?5:tasks[+id]?+id:Math.max(0,tasks.slice(0,5).findIndex((_,j)=>!s.solved.includes(j)))
 const [title,desc,initial,expected]=tasks[i]
 mount(`<section class="page stack"><div class="spread wrap">${tabs(['Задания','Песочница'],i===5?1:0,'pyTab')}${act('help',icon('info',16)+'Учебный Python','link row')}</div>
 <div class="ide"><div class="stack">
 <div class="cap">${i<5?'Задание '+(i+1)+' из 5':'Свободный режим'}</div><h2>${title}</h2><p class="prose">${desc}</p>
 ${i===5?'<div class="formula">print()　range()　len()<br>sum()　max()　min()</div>':tasks.slice(0,5).map(([t],j)=>link('python/'+j,`<span>${t}</span>${s.solved.includes(j)?icon('done',17):''}`,'topic '+(i===j?'on':''))).join('')}
 </div><div class="editor">
 <div class="spread editor-bar wrap"><span class="mono small row">${icon('python',18)} ${i===5?'sandbox.py':'lesson_0'+(i+1)+'.py'}</span><div class="row">${ib('resetCode','reset','Вернуть исходный код')}${ib('exportCode','export','Скачать код')}${act('runCode',icon('play',15,true)+'Запустить','btn primary sm')}</div></div>
 <div class="source"><pre id="gutter"></pre><pre aria-hidden="true" id="ink"></pre><textarea id="code" aria-label="Код Python" autocapitalize="off" autocorrect="off" autocomplete="off" wrap="off" maxlength="16000" spellcheck="false"></textarea></div>
 <div class="spread editor-bar"><div class="small">Консоль</div>${act('clearCode','Очистить','link')}</div>
 <pre id="console" role="log" class="muted">Здесь появится вывод print()</pre>
 <div class="spread wrap" id="feedback"></div></div></div></section>`)
 const code=$('#code'),ink=$('#ink'),gutter=$('#gutter'),output=$('#console')
 function sync(){
  const text=code.value
  ink.innerHTML=highlight(text)+'\n';gutter.textContent=text.split('\n').map((_,i)=>i+1).join('\n')
  ink.scrollTop=gutter.scrollTop=code.scrollTop;ink.scrollLeft=code.scrollLeft
  s.code[i]=text;save()
 }
 code.value=s.code[i]??initial;sync();code.oninput=sync
 code.onscroll=()=>{ink.scrollTop=gutter.scrollTop=code.scrollTop;ink.scrollLeft=code.scrollLeft}
 function run(){
  const r=runPython(code.value),ok=!r.error&&r.out===expected
  output.textContent=[r.out,r.error].filter(Boolean).join('\n')||(r.count?'':'Код выполнен без вывода')
  output.className=r.error?'orange':''
  if(ok&&!s.solved.includes(i)){s.solved.push(i);save();$('.ide .topic.on').insertAdjacentHTML('beforeend',icon('done',17))}
  $('#feedback').innerHTML=r.error?'':i===5?'<span class="green">Выполнено</span>':ok?'<span class="green">Верный вывод</span>'+link('python/'+(i+1),i===4?'К песочнице':'Следующее задание'):'<span class="sub">Вывод пока отличается от ожидаемого.</span>'+act('showOutput','Ожидаемый вывод','link')
 }
 code.onkeydown=e=>{
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}
  else if(e.key==='Tab'||e.key==='Enter'){
   e.preventDefault()
   const line=code.value.slice(0,code.selectionStart).split('\n').pop()
   code.setRangeText(e.key==='Tab'?'    ':'\n'+line.match(/^ */)[0]+(line.trimEnd().endsWith(':')?'    ':''),code.selectionStart,code.selectionEnd,'end')
   sync()
  }
 }
 return {action(op,[v]){
  if(op==='pyTab')go(+v?'python/free':'python')
  if(op==='runCode')run()
  if(op==='clearCode'){output.textContent='';$('#feedback').textContent=''}
  if(op==='resetCode')modal('Вернуть пример?',`<div class="stack"><p>Изменения в текущем редакторе будут заменены исходным примером.</p>${act('confirmedCode','Вернуть пример','btn')}</div>`)
  if(op==='confirmedCode'){code.value=initial;sync();$('dialog').close();output.textContent='';$('#feedback').textContent=''}
  if(op==='exportCode')download('neural_lab.py',code.value)
  if(op==='showOutput')modal('Ожидаемый вывод','<pre>'+esc(expected)+'</pre>')
  if(op==='help')modal('Учебный Python',`<div class="stack"><p>Локальный интерпретатор подмножества Python. Поддерживаются числа, строки, списки, индексы, арифметика, сравнения, if / else, for, def и return. Задания проверяются по тексту вывода.</p><div class="formula python-names">print, range, len, list, sum, min, max, abs, round, int, float, str</div><p>Библиотеки, импорт, файлы и ввод с клавиатуры через input() недоступны. Числа вычисляются с точностью JavaScript. Есть ограничения на длину данных и число операций.</p><p>Запуск с клавиатуры — Ctrl или ⌘ и Enter.</p></div>`)
 }}
}
