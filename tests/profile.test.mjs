import test from 'node:test'
import assert from 'node:assert/strict'

const storage=new Map()
globalThis.document={addEventListener(){}}
globalThis.localStorage={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)}
let boot=0
function openProfile(search=''){
 globalThis.location={search}
 return import('../dist/store.js?boot='+ ++boot)
}

test('New profiles start empty and demo changes stay separate',async()=>{
 const personal=await openProfile()
 assert.equal(personal.state.current,0)
 for(const key of ['done','practiced','solved','notes','models','runs','bookmarks','sets'])assert.deepEqual(personal.state[key],[])
 personal.state.done.push(0)
 personal.save()
 const demo=await openProfile('?look=original&demo=1')
 assert.equal(demo.state.done.length,15)
 assert.equal(demo.state.practiced.length,3)
 assert.equal(demo.state.notes.length,2)
 demo.state.done.push(15)
 demo.save()
 assert.deepEqual((await openProfile()).state.done,[0])
 assert.equal((await openProfile('?demo=1')).state.done.length,16)
})
test('Existing personal data survives the upgrade',async()=>{
 storage.set('neural-lab.v1',JSON.stringify({name:'Ира',done:[2,4],current:5}))
 const {state}=await openProfile()
 assert.equal(state.name,'Ира')
 assert.deepEqual(state.done,[2,4])
 assert.equal(state.current,5)
})
