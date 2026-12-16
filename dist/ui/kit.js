import {icon} from './icons.js'
export {icon}
export const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)]
export const esc=v=>String(v??'').replace(/[<>'"&]/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[s]))
export const num=(v,n=2)=>Number(v.toFixed(n)).toLocaleString('ru-RU',{maximumFractionDigits:n}),pad=n=>String(n).padStart(2,'0')
export const date=t=>new Date(t).toLocaleDateString('ru-RU',{day:'numeric',month:'short'})
export const act=(a,t,c='btn',attr='')=>`<button type="button" class="${c}" data-a="${esc(a)}" ${attr}>${t}</button>`
export const ib=(a,i,title,c='',sz=20,fill=false)=>act(a,icon(i,sz,fill),'ib '+c,`title="${esc(title)}" aria-label="${esc(title)}"`)
export const link=(r,t,c='link',attr='')=>`<a href="#${r}" class="${c}" ${attr}>${t}</a>`
export const tabs=(opts,idx,a)=>`<div class="tabs">${opts.map((t,i)=>act(a+':'+i,t,i===idx?'on':'',`aria-pressed="${i===idx}"`)).join('')}</div>`
export const select=(name,labels,value,props='')=>`<span class="select"><select name="${name}" ${props}>${Object.entries(labels).map(([v,t])=>`<option value="${esc(v)}" ${v==value?'selected':''}>${esc(t)}</option>`).join('')}</select>${icon('down',16)}</span>`
export const range=(label,name,v,min,max,step=.1)=>`<label class="range"><span><span class="range-name">${label}</span> <output>${num(v,4)}</output></span><input type="range" aria-label="${esc(label)}" min="${min}" max="${max}" step="${step}" name="${name}" value="${v}" style="--pct:${100*(v-min)/(max-min)}%"></label>`
document.addEventListener('input',e=>{
 const t=e.target
 if(t.matches('.range input')){
   t.style.setProperty('--pct',(t.value-t.min)/(t.max-t.min)*100+'%')
   $('output',t.parentNode).value=num(+t.value,4)
 }
},true)
let timer,teardown
export function toast(msg){
 const el=$('#toast')
 el.textContent=msg;el.className='show';clearTimeout(timer);timer=setTimeout(()=>{el.className='';el.textContent=''},2600)
}
export function modal(title,body,cls='',init){
 const el=$('dialog')
 teardown?.();el.className=cls
 el.innerHTML=`<div class="modal-head spread"><h2 id="modal-title">${title}</h2>${ib('close','close','Закрыть')}</div><div class="modal-body">${body}</div>`
 if(!el.open)el.showModal()
 el.onclick=e=>{if(e.target===el){const b=el.getBoundingClientRect();if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)el.close()}}
 el.onclose=()=>{if(!el.open){teardown?.();teardown=null;el.innerHTML=''}}
 teardown=init?.(el)
}
export const closeModal=()=>$('dialog').close()
export function download(name,text,type='text/plain'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
export const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)
export const go=r=>{closeModal();location.hash=r}
export const mount=html=>{$('main').innerHTML=html}
export const sections={desk:'Рабочий стол',academy:'Академия',lab:'Практикумы',atlas:'Атлас моделей',python:'Python Lab',experiments:'Эксперименты',data:'Наборы данных',models:'Мои модели',journal:'Научный журнал',settings:'Настройки'}
