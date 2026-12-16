import {terms} from './terms.js'

export const byId=new Map(terms.map(t=>[t.id,t]))
const lower=s=>s.toLowerCase().replaceAll('ё','е').replace(/[‐‑‒–—−]/g,'-')
const tokens=s=>[...s.matchAll(/[\p{L}\p{N}]+|[∇√]/gu)]
const normalize=s=>tokens(s).map(m=>lower(m[0])).join(' ')
const forms=new Map()
// Only decline vocabulary stems. No fuzzy stemming of arbitrary Russian prose.
function inflect(words,cut,ends){
 for(const w of words.split(' ')){
  const base=lower(w)
  for(const end of ends.split(' '))forms.set(base.slice(0,base.length-cut)+end,base)
 }
}
inflect('алгоритм параметр гиперпараметр коэффициент градиент класс объект прогноз вектор тензор нейрон вход выход сигнал канал токен результат логит эксперимент порог катет процент перцептрон трансформер классификатор минимум максимум размах вывод запрос сдвиг дисбаланс косинус штраф скаляр график пакет тест параметр пример код цикл аргумент шаг блок фактор элемент фильтр момент оптимизатор',0,'а у ом е ы ов ам ами ах')
inflect('признак шаг источник язык',0,'а у ом е и ов ам ами ах')
inflect('скорость вероятность точность сходимость плоскость нелинейность размерность связь часть воспроизводимость разность',1,'и ью ей ям ями ях')
inflect('модель слой пиксель знаменатель определитель множитель',1,'я ю ем е и ей ям ями ях')
inflect('ключ',0,'а е ом у и ей ами ах')
inflect('голова сумма матрица эпоха форма координата гипотеза гипотенуза парабола величина карта перемена система метрика полнота строка',1,'ы е у ой ою ам ами ах')
inflect('точка выборка ошибка оценка свертка проверка настройка развертка библиотека нормировка строка',1,'и е у ой ам ами ах')
inflect('функция активация классификация нормализация оптимизация итерация инициализация регуляризация позиция проекция операция информация',1,'и ей ю й ям ями ях')
inflect('значение смещение измерение обучение распространение движение сложение произведение представление внимание самовнимание преобразование уравнение распределение решение дополнение отклонение предсказание наблюдение обобщение выражение условие разбиение переобучение округление сравнение',1,'я ю ем и й ям ями ях')
inflect('потеря доля',1,'и ю ей е ям ями ях')
inflect('вес',0,'а ов у ом е ам ами ах')
inflect('скрытый полносвязный выходной входной линейный градиентный многослойный искусственный сверточный прямой обратный скалярный нулевой целевой нейронный остаточный проверочный тренировочный бинарный положительный отрицательный пространственный частный учебный начальный аффинный диагональный числовой квадратный промежуточный прямоугольный тестовый позиционный дискретный синтетический гиперболический векторный',2,'ая ую ой ых ые ыми ым ое ого ом ому')
inflect('переменная касательная производная',2,'ой ую ые ых ыми ым')
for(const [lemma,values] of Object.entries({
 слой:'слои слоев слоями слоям слоях слое',данные:'данных данными данным',ядро:'ядра ядру ядром ядре ядер ядрах ядрами',
 число:'чисел числа числах числом числе числами',окно:'окне окна окном окон окнах',узел:'узле узлы узла узлу узлов узлами',
 сеть:'сети сетью сетей сетях сетями сетям',вес:'веса весов весами весу весом весе',угол:'угла углу углы углов углом',
 список:'списка списки списку списками списком списков списке',точка:'точек',выборка:'выборок',матрица:'матриц',
 потеря:'потерь',связь:'связей',ось:'осью оси осей осями осях осям',пакет:'пакетах',смещение:'смещений',
 слагаемое:'слагаемые слагаемых',длина:'длину длине длиной длины длин',среднее:'среднего средним среднем средние средних среднему',
 шаг:'шаге шагу шагом шага шагов шаги',эпоха:'эпох эпохи',координата:'координат',ошибка:'ошибок',точность:'точности точностью',
 модель:'моделях моделей',параметр:'параметров',граница:'границ границы границах границу границе',
 набор:'набора наборе наборы наборов наборами',класс:'класса классе классам классами классу классы классов',
 функция:'функций',доля:'долей',значение:'значений',формула:'формулы формуле формулу'
}))for(const v of values.split(' '))forms.set(v,lemma)
const lemma=w=>forms.get(lower(w))||lower(w)
const key=s=>tokens(s).map(m=>lemma(m[0])).join(' ')
// Expand regular English plurals only for known terms.
for(const word of 'function weight gradient parameter coefficient epoch iteration algorithm neuron layer network tensor vector model sample variable token feature class activation prediction matrix'.split(' ')){
 forms.set(word==='matrix'?'matrices':word==='class'?'classes':word+'s',word)
}
const index=new Map(),catalog=[]
for(const t of terms){
 const names=[t.ru,t.en,...t.abbreviations,...t.aliases]
 const keys=new Set(names.map(key))
 catalog.push({t,names:[...new Set(names.map(normalize))],keys})
 for(const name of keys){
  if(!name)continue
  let node=index
  for(const part of name.split(' ')){
   if(!node.has(part))node.set(part,new Map())
   node=node.get(part)
  }
  ;(node.entriesHere??=[]).push(t)
 }
}
export function lookup(query,context=''){
 const q=normalize(query),k=key(query)
 if(!q)return []
 if(['термин','термины','глоссарий','словарь','glossary'].includes(q))return [...terms].sort((a,b)=>a.ru.localeCompare(b.ru,'ru'))
 const found=[]
 for(const {t,names,keys} of catalog){
  const rank=names.includes(q)?0:keys.has(k)?1:names.some(n=>n.startsWith(q))?2:
   names.some(n=>n.split(' ').includes(q))?3:q.length>1&&names.some(n=>n.includes(q))?4:5
  if(rank<5)found.push({t,rank:rank+(relevant(t.id,context,q)?0:0.25)})
 }
 return found.sort((a,b)=>a.rank-b.rank||a.t.ru.localeCompare(b.t.ru,'ru')).map(x=>x.t)
}
const specialized={
 datasetrow:'data',testing:'settings',inputpy:'python',row:'matrix',image:'matrix',step:'descent',
 pyfunc:'python',pyparam:'python',pyvar:'python',string:'python',loop:'python',print:'python',return:'python',compare:'python',
 stride:'vision',map:'vision',window:'vision',channel:'vision',attweight:'attention',value:'attention',head:'attention',key:'attention',query:'attention',
 ln:'attention',ffn:'attention'
}
function relevant(id,ctx,name){
 if(specialized[id]&&specialized[id]!==ctx){
  if(id==='step'&&name.includes('градиент'))return true
  if(name===normalize(byId.get(id).ru)||name===normalize(byId.get(id).en))return true
  if(!ctx&&name.split(' ').length>1)return true
  if(!ctx&&['query','key','map','head','window','loop','string','print','ln','multi'].includes(id))return true
  return false
 }
 if(ctx==='python'&&['variable','function','parameter','error','weight'].includes(id))return false
 if(ctx==='attention'&&['weight','mean'].includes(id))return false
 if(name.length===1&&['q','v','k'].includes(name))return false
 if(id==='bias'&&ctx==='geometry')return false
 if(id==='square'&&ctx==='matrix')return false
 if(id==='linear'&&name.startsWith('преобразован')&&ctx!=='matrix')return false
 if(id==='line'&&/прямой/.test(name)&&ctx==='geometry')return false

 if(id==='measurement'&&ctx==='vision')return false
 if(id==='validation'&&key(name)==='проверка'&&ctx!=='evaluation')return false
 if(id==='sample'&&ctx==='python')return false

 if(id==='test'&&key(name)==='тест'&&!['research','data','evaluation','journal'].includes(ctx))return false
 if(id==='graph'&&ctx==='settings')return false
 if(id==='test'&&ctx==='settings')return false
 if(id==='input'&&ctx==='python'&&name==='input')return false
 if(id==='train'&&ctx==='vision')return false
 if(id==='accuracy'&&ctx==='python')return false
 if(id==='minimum'&&name==='минимум'&&ctx==='data')return false
 if(id==='train'&&name==='на тренировочной')return false
 if(id==='graph'&&name==='графика'&&ctx!=='geometry'&&ctx!=='function')return false
 return true
}
export function contextFor(route,n){
 if(route==='academy'){
  if(n>=24&&n<=25)return 'vision'
  if(n>=27&&n<=28)return 'attention'
  if(n>=6&&n<=9)return 'geometry'
  if(n===10||n===11)return 'matrix'
  if(n===21)return 'descent'
  if(n>=30)return 'evaluation'
 }
 if(route==='atlas')return ['network','vision','attention'][n]||'network'
 if(route==='lab')return ['function','descent','geometry','network','matrix','attention'][n]||'lab'
 if(route==='experiments'||route==='models')return 'research'
 return route
}
// Match full words on the original UTF-16 offsets. Never cross punctuation or a paragraph.
export function scan(text,context=''){
 const words=tokens(text),out=[]
 if(context==='journal'&&/[\n.!?]/.test(text)){
  let offset=0
  for(const sentence of text.split(/([\n.!?]+)/)){
   if(!/^[\n.!?]*$/.test(sentence)){
    for(const part of scan(sentence,context))out.push({...part,start:part.start+offset,end:part.end+offset})
   }
   offset+=sentence.length
  }
  return out
 }
 if(context==='journal'&&/python|print\(|def\s+\w+/iu.test(text))context='python'
 if(/внимани[еяю]|самовнимани|запрос.*ключ|веса смешивают|attention weights?/iu.test(text)&&context!=='python')context='attention'
 for(let i=0;i<words.length;i++){
  const start=words[i].index
  let best,node=index,end=start
  for(let j=i;j<words.length;j++){
   const token=words[j]
   if(!/^[ \t\u00a0\u202f‐‑–—-]*$/u.test(text.slice(end,token.index)))break
   node=node.get(lemma(token[0]))
   if(!node)break
   end=token.index+token[0].length
   if(!node.entriesHere)continue
   const raw=text.slice(start,end),name=normalize(raw)
   const scope=context==='attention'&&/^вес[а-я]*\s+(нейрона|связи|слоя)/iu.test(text.slice(start))?'network':context
   const candidates=node.entriesHere.filter(t=>relevant(t.id,scope,name))
   const t=candidates.find(t=>specialized[t.id]===scope)||candidates[0]
   if(!t)continue
   best={id:t.id,start,end,last:j}
  }
  if(best){out.push(best);i=best.last}
 }
 return out
}
