import {byId} from './match.js'
import {illustration} from './figures.js'
import {esc,icon} from '../ui/kit.js'

export function createPopup(){
 const tip=document.createElement('section')
 tip.id='science-note'
 tip.className='science-note'
 tip.setAttribute('role','region')
 tip.setAttribute('aria-labelledby','science-word')
 tip.setAttribute('popover','manual')
 tip.tabIndex=-1
 let anchor,locked=false,timer,frame,history=[],fragment=0
 const viewport=window.visualViewport
 const target=el=>el?.closest?.('[data-term]')
 const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(fn,ms)}
 function close(restore=false){
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  frame=0
  if(!anchor)return
  const old=anchor
  anchor=null
  locked=false
  history=[]
  old.setAttribute('aria-expanded','false')
  old.removeAttribute('aria-controls')
  if(tip.hidePopover&&tip.isConnected)tip.hidePopover()
  tip.remove()
  if(restore&&old.isConnected)old.focus({preventScroll:true})
 }
 function position(){
  frame=0
  if(!anchor)return
  if(!anchor.isConnected||!tip.isConnected||!anchor.getClientRects().length)return close()
  const parent=anchor.closest('dialog')
  if(parent&&!parent.open)return close()
  const rects=anchor.getClientRects()
  const r=rects[Math.min(fragment,rects.length-1)]
  const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0
  const w=viewport?.width||document.documentElement.clientWidth,h=viewport?.height||innerHeight
  const area=parent?.getBoundingClientRect()
  if(r.bottom<Math.max(y,area?.top??y)||r.top>Math.min(y+h,area?.bottom??y+h)||r.right<x||r.left>x+w)return close()
  const margin=12,gap=9
  tip.style.width=Math.min(368,w-2*margin)+'px'
  const above=r.top-y-gap-margin,below=y+h-r.bottom-gap-margin
  const right=x+w-r.right-gap-margin,left=r.left-x-gap-margin
  const width=tip.offsetWidth
  const side=Math.max(above,below)<285&&Math.max(right,left)>=width
  tip.style.maxHeight=Math.min(h-2*margin,side?560:Math.min(560,Math.max(above,below,150)))+'px'
  const height=tip.offsetHeight
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))
  let top=below>=height||below>=above?r.bottom+gap:r.top-gap-height
  let pos=r.left+(r.width-width)/2
  if(side){
   pos=right>=width?r.right+gap:r.left-gap-width
   top=r.top-50
  }
  tip.style.left=clamp(pos,x+margin,x+w-width-margin)+'px'
  tip.style.top=clamp(top,y+margin,y+h-height-margin)+'px'
 }
 function schedule(){
  if(anchor&&!frame)frame=requestAnimationFrame(position)
 }
 function content(id){
  const t=byId.get(id)
  const english=[...t.abbreviations,t.en].join(' · ')
  tip.innerHTML=`<div class="gl-top">
    <div>${history.length?'<button class="gl-back" type="button">Назад</button>':''}<h3 id="science-word">${esc(t.ru)}</h3>
    <div class="gl-en" lang="en">${esc(english)}</div></div>
    <button class="ib gl-close" type="button" aria-label="Закрыть определение">${icon('close',18)}</button>
   </div>
   <p>${esc(t.plain)}</p>
   <p class="gl-example"><span>Пример. </span>${esc(t.example)}</p>
   <details><summary>Подробнее</summary>
    <p>${esc(t.definition)}</p>
    ${t.formula?`<div class="gl-formula">${esc(t.formula)}</div>`:''}
    ${illustration(id)}
   </details>
   <div class="gl-related">${t.related.map(k=>`<button type="button" data-related="${k}">${esc(byId.get(k).ru)}</button>`).join('')}</div>`
  tip.dataset.id=id
  tip.scrollTop=0
  tip.querySelector('details').ontoggle=schedule
  position()
 }
 function open(el,pin,event){
  clearTimeout(timer)
  if(!el?.isConnected||!byId.has(el.dataset.term))return
  if(anchor!==el){
   close()
   anchor=el
   locked=pin
   fragment=Math.max(0,[...el.getClientRects()].findIndex(r=>event&&event.clientY>=r.top&&event.clientY<=r.bottom))
   el.setAttribute('aria-controls',tip.id)
   el.setAttribute('aria-expanded','true')
   ;(el.closest('dialog')||document.body).append(tip)
   tip.showPopover?.()
   content(el.dataset.term)
  }else if(pin)locked=true
  if(pin&&!event?.detail)tip.querySelector('.gl-close')?.focus({preventScroll:true})
 }
 function activate(el,event){
  if(el===anchor&&locked){close(true);return}
  open(el,true,event)
 }
 document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||locked)return
  const el=target(e.target)
  if(tip.contains(e.target)||el===anchor&&el){clearTimeout(timer);return}
  if(!el||el.matches('button')||el.contains(e.relatedTarget))return
  later(()=>open(el,false,e),400)
 })
 document.addEventListener('pointerout',e=>{
  if(e.pointerType!=='mouse'||locked)return
  const el=target(e.target)
  if(!el&&!tip.contains(e.target))return
  if(tip.contains(e.relatedTarget)||el?.contains(e.relatedTarget))return
  clearTimeout(timer)
  if(anchor)later(()=>close(),260)
 })
 document.addEventListener('pointerdown',e=>{
  clearTimeout(timer)
  if(tip.contains(e.target)){locked=true;return}
  if(anchor&&!anchor.contains(e.target))close()
 },true)
 document.addEventListener('click',e=>{
  const el=target(e.target)
  if(el){
   e.preventDefault()
   activate(el,e)
  }else if(anchor&&!tip.contains(e.target))close()
 },true)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&anchor){
   e.preventDefault();e.stopPropagation()
   close(locked||tip.contains(document.activeElement))
   return
  }
  const el=target(e.target)
  if(el&&!el.matches('button')&&(e.key==='Enter'||e.key===' ')){
   e.preventDefault()
   if(!e.repeat)activate(el,e)
  }
  if(e.key==='Tab'&&anchor){
   if(el===anchor&&!e.shiftKey){e.preventDefault();locked=true;tip.querySelector('button').focus({preventScroll:true})}
   else if(tip.contains(e.target)){
    const list=tip.querySelectorAll('button,summary')
    if(e.shiftKey&&e.target===list[0]){e.preventDefault();close(true)}
    else if(!e.shiftKey&&e.target===list[list.length-1])close(true)
   }
  }
 },true)
 tip.onclick=e=>{
  locked=true
  if(e.target.closest('.gl-close'))return close(true)
  const next=e.target.closest('[data-related]')?.dataset.related
  if(next||e.target.closest('.gl-back')){
   if(next)history.push(tip.dataset.id)
   content(next||history.pop())
   tip.focus({preventScroll:true})
  }
 }
 document.addEventListener('focusin',e=>{if(anchor&&!tip.contains(e.target)&&!anchor.contains(e.target))close()})
 document.addEventListener('close',e=>{if(e.target.contains(anchor))close()},true)
 document.addEventListener('scroll',e=>{if(!tip.contains(e.target))schedule()},true)
 window.addEventListener('resize',schedule)
 viewport?.addEventListener('resize',schedule)
 viewport?.addEventListener('scroll',schedule)
 new ResizeObserver(schedule).observe(tip)
 return {close,check(){if(anchor&&(!anchor.isConnected||!tip.isConnected))close()}}
}
