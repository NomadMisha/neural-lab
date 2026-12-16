import { test } from 'node:test'
import assert from 'node:assert/strict'
import { acts } from '../dist/science/math.js'
import { activationStudy, sampleActivation } from '../dist/science/activation-study.js'
import { scaleDial, miniature, lossTrace } from '../dist/science/studies.js'
import { studyInstrument, drawStudy } from '../dist/science/orbit-study.js'
import { orrery, shape } from '../dist/science/orrery.js'

test('Точка и наклон на всех 723 положениях регулятора',()=>{
 for(const [fn,f] of Object.entries(acts))for(let i=-120;i<=120;i++){
  const x=i/20, p=sampleActivation({fn,x})
  assert.equal(p.y,f(x))
  assert.equal(p.u,320+44*x)
  assert.ok(Math.abs((341-p.v)*(p.high-p.low)/288+p.low-f(x))<1e-12)
  assert.ok(p.v>=53&&p.v<=341)
  if(fn==='ReLU'&&i===0)assert.equal(p.slope,null)
  else assert.ok(Math.abs(p.slope-(f(x+.00001)-f(x-.00001))/.00002)<1e-8)
  const study=activationStudy({fn,x})
  assert.ok(!/NaN|Infinity|undefined/.test(study.overlay))
  assert.ok(study.body.includes(study.overlay))
 }
})
test('Касательная выключается независимо от расчёта функции',()=>{
 const p={fn:'sigmoid',x:0}
 assert.equal(activationStudy(p,false).txt,'sigmoid(0) = 0,5')
 assert.match(activationStudy(p).txt,/f′\(0\) = 0,25/)
 assert.match(activationStudy({fn:'ReLU',x:0}).txt,/не существует/)
})
test('Чертежи воспроизводимы, без фильтров и нечисловых координат',()=>{
 const set=()=>[studyInstrument(),...[0,1,2].map(miniature),...[0,15/36,1].map(scaleDial)]
 assert.deepEqual(set(),set())
 for(const s of set())assert.doesNotMatch(s,/NaN|Infinity|undefined|<filter|Gradient|feTurbulence/)
 assert.match(lossTrace([1,.5,0],'red'),/M4 5L45 15L86 25/)
})
test('При вращении все 35 узлов и 248 связей передаются из общей модели',()=>{
 const parts={'.tilt':{setAttribute(){}},'.fibres':{},'.annotations':{},'.beads':{
  children:Array.from({length:35},()=>({setAttribute(){},firstElementChild:{setAttribute(){}}}))
 }}
 const root={id:'test',querySelector:key=>parts[key]}
 let chosen
 const net=orrery(root,(l,i)=>{chosen=[l,i]},-1,drawStudy)
 const first=parts['.fibres'].innerHTML
 assert.equal(parts['.beads'].innerHTML.match(/data-point=/g).length,shape.reduce((a,b)=>a+b))
 for(const key of ['ArrowRight','ArrowLeft','Enter']){
  root.onkeydown({key,preventDefault(){}})
  const ink=parts['.fibres'].innerHTML
  assert.equal((ink.match(/M/g)||[]).length,248)
  assert.doesNotMatch(ink,/NaN|Infinity|undefined/)
  if(key==='ArrowRight')assert.notEqual(ink,first)
 }
 assert.deepEqual(chosen,[2,undefined])
 net.reset()
 assert.equal(parts['.fibres'].innerHTML,first)
})
