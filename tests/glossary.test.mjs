import test from 'node:test'
import assert from 'node:assert/strict'
import {terms} from '../dist/glossary/terms.js'
import {scan,byId,contextFor,lookup} from '../dist/glossary/match.js'
import {illustration} from '../dist/glossary/figures.js'
import {lessons} from '../dist/views/syllabus.js'

const ids=(text,ctx)=>scan(text,ctx).map(x=>x.id)

test('Все статьи заполнены, связи разрешаются, графика конечна',()=>{
 assert.equal(terms.length,byId.size)
 for(const t of terms){
  for(const field of ['id','ru','en','category','plain','definition','example'])assert.ok(t[field].trim(),t.id)
  assert.ok(t.related.length)
  for(const id of t.related)assert.ok(byId.has(id),id)
  assert.doesNotMatch(illustration(t.id)||'',/NaN|Infinity|undefined/)
 }
})

test('Поиск по каждому названию, варианту и сокращению',()=>{
 assert.equal(lookup('глоссарий').length,terms.length)
 for(const t of terms){
  assert.equal(lookup(t.ru)[0].id,t.id)
  for(const name of [t.en,...t.aliases,...t.abbreviations])assert.ok(lookup(name).includes(t),name)
 }
 assert.equal(lookup('градиентного спуска')[0].id,'descent')
 assert.equal(lookup('mlp')[0].id,'mlp')
})

test('Границы слов, падежи и длинные совпадения',()=>{
 assert.deepEqual(ids('Функции активации, функции потерь и градиентного спуска.'),['activation','loss','descent'])
 assert.deepEqual(ids('весна параметрыXYZ алгоритмический'),[])
 assert.deepEqual(ids('Научная графика, тесты','settings'),['graphics','testing'])
})

test('Выбор смысла по предметной области и предложению в журнале',()=>{
 for(const [text,ctx,id] of [
  ['функция','python','pyfunc'],['функция','academy','function'],
  ['строка','matrix','row'],['строка','data','datasetrow'],['строка','python','string'],
  ['шаг','vision','stride'],['шаг','descent','step'],['веса','attention','attweight'],['веса','network','weight']
 ])assert.deepEqual(ids(text,ctx),[id])
 assert.deepEqual(ids('Веса внимания. Вес нейрона.','journal').filter(x=>x.includes('weight')),['attweight','weight'])
})

test('Во всех уроках есть аннотации без пересечений',()=>{
 assert.ok(lessons.length>=36)
 lessons.forEach(({title,text,formula,q},index)=>{
  for(const part of [title,text,formula,q]){
   const matches=scan(part||'',contextFor('academy',index))
   if(part===title||part===text)assert.ok(matches.length,title)
   let end=0
   for(const hit of matches){
    assert.ok(hit.start>=end&&hit.end>hit.start&&hit.end<=part.length)
    end=hit.end
   }
  }
 })
})
