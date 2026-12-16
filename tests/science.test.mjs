import { test } from 'node:test'
import assert from 'node:assert/strict'
import { examples, parameters, split, startRun, parseCSV, seedRuns, network, epoch, measure, predict } from '../dist/science/network.js'
import { acts, softmax } from '../dist/science/math.js'
import { plots } from '../dist/science/plots.js'
import { lessons, modules } from '../dist/views/syllabus.js'
import { runPython } from '../dist/science/python.js'

const sets = examples()
const config = {hidden: [6,4,5], fn: 'tanh', lr: .18, epochs: 100}
const approx = (a,b,eps=1e-8) => assert.ok(Math.abs(a-b)<eps, a+' ≠ '+b)

test('Учебные данные и связи с инструментами', () => {
  assert.equal(lessons.length, modules.length*6)
  assert.equal(new Set(lessons.map(l=>l.title)).size, lessons.length)
  for (const l of lessons) {
    assert.equal(new Set(l.answers).size,3)
    assert.ok(plots[l.lab])
  }
})
test('Активации и численная устойчивость softmax', () => {
  assert.equal(acts.ReLU(-4),0)
  approx(acts.sigmoid(0),.5)
  const v=softmax([10000,10000,10000])
  v.forEach(x=>approx(x,1/3))
})
test('Графика для шести инструментов', () => {
  const params=[{x:-6,fn:'ReLU'},{lr:1.9,steps:18,start:2},{ax:-3,ay:3,bx:-3,by:3},
    {x1:.5,x2:-1,w1:2,w2:1,b:0},{a:2,b:2,c:2,d:2},{q:0,k1:1,k2:1,k3:-1}]
  for(const [i,p] of params.entries()){
    const {body,txt}=plots[i](p)
    assert.match(body,/^<svg/)
    assert.doesNotMatch(body,/NaN|undefined|Infinity/)
    if(i===3)assert.match(txt,/0,5/)
    if(i===4)assert.match(txt,/det A = 0/)
  }
})
test('Разбиение воспроизводимо, классы сбалансированы, утечки между частями нет', () => {
  for(const set of sets){
    const {train,test}=split(set.rows)
    assert.equal(train.length,160)
    assert.equal(test.filter(row=>row[2]===1).length,20)
    assert.ok(test.every(row=>!train.includes(row)))
    assert.deepEqual(test,split(set.rows).test)
  }
})
test('CSV с заголовком и десятичной запятой. Некорректные строки отбраковываются',()=>{
  const sample='x1;x2;class\n'+Array.from({length:14},(_,i)=>i+';2,5;'+(i%2)).join('\n')
  const rows=parseCSV(sample)
  assert.equal(rows[0][1],2.5)
  assert.throws(()=>parseCSV(sample+'\n2;5;3'))
  assert.throws(()=>parseCSV(sample+'\n2;;1'))
  assert.throws(()=>parseCSV(''))
  assert.deepEqual(parseCSV(sets[1].rows.map(r=>r.join(',')).join('\n')),sets[1].rows)
})
test('Счёт параметров и конечные разности для градиента каждого слоя',()=>{
  assert.equal(parameters(config),77)
  const sp=split(sets[0].rows),m=network(config,sp)
  const e=1e-5,lr=.001,next=structuredClone(m)
  epoch(next,sp.train,lr)
  for(const [i,layer] of m.weights.entries()){
    for(const k of [0,layer[0].length-1]){
      const a=layer[0][k]
      layer[0][k]=a+e
      const plus=measure(m,sp).loss
      layer[0][k]=a-e
      const minus=measure(m,sp).loss
      layer[0][k]=a
      approx((plus-minus)/(2*e),(a-next.weights[i][0][k])/lr,1e-6)
    }
  }
})
test('История из действительных измерений. Прогноз воспроизводится после сериализации',()=>{
  for(const run of seedRuns(sets)){
    assert.ok(run.loss<run.history[0].loss)
    assert.equal(run.history.length,run.config.epochs+1)
    const serialized=JSON.parse(JSON.stringify(run.model))
    approx(predict(run.model,[1,0]),predict(serialized,[1,0]))
  }
  const job=startRun(config,sets[0])
  for(let i=0;i<100;i++) job.step()
  approx(job.history.at(-1).acc,.875)
})
test('Интерпретатор, пять учебных заданий',()=>{
  for(const [src,out] of [
    ['print("Привет, мир!")','Привет, мир!'],
    ['w=12\nh=8\nprint(w*h)','96'],
    ['v=[3,5,7]\nprint(sum(v)/len(v))','5'],
    ['for i in range(1,6):\n    print(i**2)','1\n4\n9\n16\n25'],
    ['def relu(x):\n    if x < 0:\n        return 0\n    else:\n        return x\nprint(relu(-2))\nprint(relu(3))','0\n3']
  ]) assert.equal(runPython(src).out,out)
})
test('Ошибки учебного интерпретатора',()=>{
  for(const bad of ['print(1/0)','print(a)','range(900000)','x = [1,2]\nprint(x[3])','if True:\nprint(1)'])
    assert.ok(runPython(bad).error)
})
