import {link,act,ib,icon,mount,$,$$,tabs,go,esc} from '../ui/kit.js'
import {desc} from './desk.js'
import {layers,shape,orrery,instrument} from '../science/orrery.js'
import {svg,rep,dot,pearl,line,curve,spark,label} from '../science/plates.js'
import {polar,tau,random} from '../science/math.js'

const titles=['Перцептрон','Свёрточная сеть','Трансформер']
const anatomy=[
 layers.map((v,i)=>[v,desc[i],i?'W · '+shape[i]+' × '+shape[i-1]+'   /   b · '+shape[i]:'x ∈ ℝ⁴']),
 [
 ['Изображение','Вход состоит из одного канала размером 28 на 28 пикселей. В каждом пикселе хранится интенсивность.','1 × 28 × 28'],
 ['Свёртка и ReLU','Восемь ядер 3 × 3 с шагом 1 и без дополнения дают восемь карт. ReLU обнуляет отрицательные отклики.','8 × 26 × 26'],
 ['Максимум в окне','В каждой карте окно 2 × 2 с шагом 2 оставляет наибольшее число. Площадь карты уменьшается вчетверо.','8 × 13 × 13'],
 ['Развёртка','Восемь карт упорядочиваются в единый вектор. Этот переход меняет форму, сохраняя все значения.','8 × 13 × 13 = 1 352'],
 ['Классификатор','Полносвязный слой переводит 1 352 числа в оценки десяти классов. Softmax даёт распределение вероятностей.','1 352 → 10']
 ],
 [
 ['Токены и позиции','Три токена получают векторы из 64 чисел. В этой модели к ним прибавляются позиционные векторы той же длины.','X ∈ ℝ³ˣ⁶⁴'],
 ['Запросы, ключи, значения','Три проекции нормализованного входа дают запросы Q, ключи K и значения V. Делим каждую проекцию на четыре головы.','4 головы × 3 × 16'],
 ['Самовнимание','В каждой голове сравниваем три запроса с тремя ключами, делим оценки на √16 и применяем Softmax по строкам. Полученные веса смешивают значения V.','A = softmax(QKᵀ / 4)'],
 ['Сложение с входом','Выходы четырёх голов объединяются, проходят общую линейную проекцию и складываются с исходным входом.','H = X + MHA(LN(X))'],
 ['Сеть для каждой позиции','Второй подблок нормализует H и применяет к каждому токену одну и ту же двухслойную сеть с нелинейностью. Ещё одна остаточная связь завершает блок кодировщика.','Y = H + FFN(LN(H))']
 ]
]
const A='#bcaeff',B='#ffbd94',M='#9fe2d1',T='#9c9dbe',cols=[A,M,B,A,M]
const frame=(i,active,x,body,caption)=>`<g data-a="part:${i}" class="part" opacity="${active===i?1:.74}"><rect x="${x-60}" y="48" width="120" height="300" fill="transparent"/>${body}
 ${line(x,301,x,336,cols[i],.55,1,'2 4')}${label(x,386,caption,active===i?'#f6f4ff':T,16)}${active===i?spark(x,322,6):''}</g>`
function cartouche(){
 const rng=random(531)
 return rep(530,i=>dot(rng()*760,rng()*400,.22+rng()*.78,T,.38))+
 line(20,192,740,192,T,.53,.75,'8 4 1 4')+line(380,10,380,363,T,.36,.75,'4 4')+
 dot(380,192,163,T,.29,true)+dot(380,192,157,T,.34,true)+
 rep(120,i=>line(...polar(380,192,164,tau*i/120),...polar(380,192,i%5?168:173,tau*i/120),T,.6))+
 '<ellipse cx="380" cy="192" rx="359" ry="110" fill="none" stroke="#9994ca" opacity=".35"/>'+spark(380,29,6,A)
}
function convolution(i){
 const X=[82,232,386,526,675]
 function tile(x,w,n,c){
  const p=(a,b)=>[x+.46*w*a,192+w*b-.21*w*a]
  return `<polygon fill="#131526" stroke="${c}" stroke-opacity=".88" points="${[[-1,-1],[1,-1],[1,1],[-1,1]].map(u=>p(...u).join(',')).join(' ')}"/>`+
  rep(n-1,k=>{let a=2*(k+1)/n-1;return line(...p(a,-1),...p(a,1),c,.48,.7)+line(...p(-1,a),...p(1,a),c,.48,.7)})
 }
 const rng=random(15)
 return svg(760,414,cartouche()+
 rep(4,k=>[-1,1].map(s=>line(X[k],192+s*[89,81,50,83][k],X[k+1],192+s*[81,50,83,94][k],cols[k],.74,.9,'4 4')).join(''))+
 frame(0,i,X[0],tile(82,89,28,A)+'<path d="M76 168l9-20 9-2v83" fill="none" stroke="#cdbfff" stroke-width="9" stroke-linecap="round"/>','28 × 28')+
 frame(1,i,232,rep(8,k=>tile(207+k*7,79,k===7?26:2,M)),'8 карт')+
 frame(2,i,386,rep(8,k=>tile(362+k*7,50,k===7?13:2,B)),'2 × 2')+
 frame(3,i,526,rep(40,k=>line(516,107+k*4.3,536,107+k*4.3,A,.25+.72*rng(),2.8)),'1 352')+
 frame(4,i,675,rep(10,k=>rep(6,j=>line(536,110+33*j,675,107+19*k,M,.35,.7))+pearl(675,107+19*k,4,M)),'10 классов'),'Свёрточный классификатор. Карты и развёртка показаны условно.')
}
function transformer(i){
 const a=[78,227,380,535,679]
 const glass=(x,y,c)=>rep(8,k=>line(x-24+k*6,y-12,x-24+k*6,y+12,c,.35+(k%3)*.23,4))
 const node=(x,y)=>dot(x,y,18,'#1e2238')+dot(x,y,18,A,1,true)+line(x-7,y,x+7,y,A,1,1.8)+line(x,y-7,x,y+7,A,1,1.8)
 const links=rep(3,k=>rep(3,j=>line(104,124+68*k,202,115+j*77,A,.5,.8))+line(252,115+77*k,349,124+k*68,M,.65,1)+line(411,124+68*k,519,192,B,.6,1))
 return svg(760,414,cartouche()+links+
 '<path d="M78 110V60H535V173M535 211V288H723V211" fill="none" stroke="#c4acf7" stroke-width="1.5" stroke-dasharray="5 3"/>'+
 label(311,51,'X',A,15)+label(615,307,'H',A,15)+
 frame(0,i,a[0],rep(3,k=>glass(78,124+k*68,A)),'X + позиция')+
 frame(1,i,a[1],rep(3,k=>glass(227,115+k*77,M)+label(227,95+k*77,'QKV'[k],M,16)),'Проекции')+
 frame(2,i,a[2],rep(3,k=>rep(3,j=>line(349,124+k*68,411,124+j*68,B,.55,1+3*(j===k))))+rep(3,k=>pearl(349,124+k*68,5,B)+pearl(411,124+k*68,5,B)),'Внимание')+
 frame(3,i,a[3],node(535,192)+line(554,192,608,192,A,1,1.6),'Сумма')+
 frame(4,i,a[4],rep(3,k=>rep(7,j=>line(608,146+k*46,639,108+j*28,M,.56)+line(639,108+j*28,670,146+k*46,M,.56)))+rep(7,j=>pearl(639,108+j*28,3.8,M))+rep(3,k=>pearl(608,146+k*46,4,M)+pearl(670,146+k*46,4,M)+line(670,146+k*46,705,192,M,1,1))+node(723,192),'FFN + H'),'Блок кодировщика с двумя остаточными связями')
}
export function atlas([id]){
 const k=anatomy[+id]?+id:0,parts=anatomy[k]
 let active=2,net
 mount(`<section class="page stack">${tabs(titles,k,'arch')}
 <div class="spread wrap"><div class="headline">${['Многослойный перцептрон','Свёрточный классификатор','Блок кодировщика'][k]}</div>
 ${link('academy/'+[15,24,28][k],'К теории')}</div>
 <div class="atlas-grid">
 <div class="atlas-media"><div id="diagram">${k?'':instrument('atlasNet')}</div>
 <div class="spread"><span class="meta">${['4 входа · 3 скрытых слоя · 3 выхода','Схема обработки одного изображения','Показана одна голова. Нормализация LN перед каждым подблоком.'][k]}</span>
 ${!k?ib('restore','reset','Сбросить ракурс'):''}</div></div>
 <div class="atlas-parts">${parts.map((p,i)=>act('part:'+i,`<span class="mono">${k?'0'+(i+1):shape[i]}</span>${p[0]}`,'')).join('')}</div></div>
 <div id="anatomy" class="anatomy"></div></section>`)
 if(!k)net=orrery($('#atlasNet'),update,active)
 function update(i){
  active=i
  if(!k)net.select(i);else $('#diagram').innerHTML=(k===1?convolution:transformer)(i)
  $$('.atlas-parts button').forEach((b,j)=>b.classList.toggle('active',j===i))
  $('#anatomy').innerHTML=`<div class="stack"><h2>${parts[i][0]}</h2><p class="prose">${parts[i][1]}</p></div><div class="formula">${parts[i][2]}</div>`
 }
 update(active)
 return {destroy:()=>net?.destroy(),action(op,[v]){
  if(op==='part')update(+v)
  if(op==='arch')go('atlas/'+v)
  if(op==='restore')net?.reset()
 }}
}
