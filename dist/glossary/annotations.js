import {scan,contextFor,lookup} from './match.js'
import {createPopup} from './popup.js'
import {esc} from '../ui/kit.js'

// Define reading surfaces explicitly. Text in navigation links, code and editors
// keeps its original semantics. No HTML is parsed from a journal entry.
const surface=[
 '.reader .formula','.anatomy .formula','.hero h2','.reader article .headline','.figure h2','.quiz h3','.prose',
 '.plot-sheet h2','.controls .cap','.controls p','.lab-catalog p',
 '.anatomy h2','.atlas-media .meta',
 '.page .spread>div.headline','.ide h2','.ide .formula','.editor-bar .small:not(.mono)',
 '.stats .meta','.plot-sheet .cap','#hint','#paramcount','#edit .small','#resultsBlock h3','#resultsBlock p.meta',
 '.data-grid h2','.book p.sub','.predict-title','.range-name','.field-name',
 '.modal-body p','#layerText h2','.scope .cap','#modal-title','.python-names',
 '.gl-reading>div','.gl-reading>h2','[data-gloss]'
].join(',')
const ignore='button,a,textarea,pre,code,svg,select,output,[contenteditable],[data-term],.science-note,#results,#query,.source'
function marker(label,id){
 const el=document.createElement('span')
 el.className='gl-term'
 el.dataset.term=id
 el.tabIndex=0
 el.setAttribute('role','button')
 el.setAttribute('aria-expanded','false')
 el.setAttribute('aria-description','Открыть определение')
 const tail=document.createElement('span')
 tail.className='gl-tail'
 const start=label.search(/\S+$/u)
 if(start)el.append(label.slice(0,start))
 tail.textContent=label.slice(start)
 el.append(tail)
 return el
}
function replace(node,ctx){
 const text=node.data,parts=scan(text,ctx)
 const math=node.parentElement.matches('.reader .formula,.anatomy .formula')
 if(!parts.length)return
 const frag=document.createDocumentFragment(),seen=new Set()
 let cursor=0
 for(const {start,end,id} of parts){
  if(math&&!['tp','tn','fp','fn','accuracy','recall','multi','ffn','ln','softmax','relu','attention','exponential','diagonal','cosine'].includes(id))continue
  if(/\n\s*\n/.test(text.slice(cursor,start)))seen.clear()
  if(seen.has(id))continue
  seen.add(id)
  frag.append(text.slice(cursor,start),marker(text.slice(start,end),id))
  cursor=end
 }
 if(!cursor)return
 frag.append(text.slice(cursor))
 node.replaceWith(frag)
}
export function definitions(query,ctx){
 return lookup(query,ctx).map(t=>`<button type="button" class="note-line spread gl-result" data-term="${t.id}" aria-expanded="false">
  <span>${esc(t.ru)}<small lang="en">${esc([...t.abbreviations,t.en].join(' · '))}</small></span><span class="meta">Термин</span></button>`).join('')
}
export function annotations(state){
 const popup=createPopup()
 let ctx='',enabled=state.annotations
 const context=el=>el.closest('.scope')?'network':el.closest('[data-gloss]')?.dataset.gloss||ctx
 function add(root){
  if(!enabled||!root.isConnected)return
  if(root.nodeType===Node.TEXT_NODE){
   if(root.parentElement?.matches(surface)&&!root.parentElement.closest(ignore))replace(root,context(root.parentElement))
   return
  }
  if(root.nodeType!==1||root.closest(ignore))return
  const blocks=root.matches(surface)?[root]:[]
  blocks.push(...root.querySelectorAll(surface))
  for(const block of blocks){
   if(block.closest(ignore))continue
   const local=context(block)
   for(const node of [...block.childNodes]){
    if(node.nodeType===Node.TEXT_NODE&&node.data.trim())replace(node,local)
   }
  }
 }
 const observer=new MutationObserver(records=>{
  popup.check()
  if(!enabled)return
  observer.disconnect()
  try{
   for(const record of records){
    if(record.target.closest?.('svg,#plot,#expression,#ink,#gutter,#diagram,#wires,#timeline,#decision,#table,.science-note,#results'))continue
    for(const node of record.addedNodes)add(node)
   }
  }finally{watch()}
 })
 function watch(){
  for(const el of document.querySelectorAll('main,dialog'))observer.observe(el,{childList:true,subtree:true})
 }
 function refresh(route,id){
  popup.close()
  observer.disconnect()
  enabled=state.annotations
  ctx=contextFor(route,route==='academy'?state.current:Number(id))
  for(const root of document.querySelectorAll('main,dialog')){
   if(enabled)add(root)
   else{
    const parents=new Set()
    for(const el of root.querySelectorAll('.gl-term')){
     parents.add(el.parentElement)
     el.replaceWith(el.textContent)
    }
    for(const parent of parents)parent.normalize()
   }
  }
  watch()
 }
 return {refresh,close:popup.close,results:q=>definitions(q,ctx)}
}
