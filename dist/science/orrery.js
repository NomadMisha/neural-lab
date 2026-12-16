import {tau,polar,clamp,random} from './math.js'
import {rep,svg,dot,line,spark,label} from './plates.js'
export const shape=[4,8,12,8,3], layers=['Входной слой','Скрытый слой 1','Скрытый слой 2','Скрытый слой 3','Выходной слой']
const colors=['#c5bcff','#ad9ffe','#c6bdff','#a99dff','#ffcd99']
const ellipse=(x,a,b,angle,c,w=.75,dash='none')=>`<ellipse transform="translate(${x},0) rotate(${angle})" rx="${a}" ry="${b}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" fill="none"/>`
function sky(){
 const r=random(427)
 return rep(1200,()=>{let x=r()*760-380,y=r()*452-226;return dot(x,y,.15+r()**3*1.06,'#d8d5ff',r()*.64*Math.min(1,(380-Math.abs(x))/80,(226-Math.abs(y))/54))})+
 dot(0,0,187,'#8a85bc66',1,true)+ellipse(0,182,182,0,'#a69bdf77',.65,'1 5')+ellipse(0,207,207,0,'#a8a0cf42',.65,'110 31 1 4 1 4 20 60')+
 rep(240,i=>{let a=tau*i/240,d=i%20===0?10:i%5===0?6:2.8;return line(...polar(0,0,191,a),...polar(0,0,191+d,a),'#cbc1f8',i%5===0?.7:.4,i%5===0?.85:.6)})+
 rep(8,i=>{let [x,y]=polar(0,0,187,tau*i/8);return dot(x,y,4,'#c6befea0',1,true)+dot(x,y,1.3,'#ccc6ff')})+
 ellipse(0,349,112,-22,'#abb0e675')+ellipse(0,315,132,19,'#ada3d474')+ellipse(0,311,127,19,'#aca6ef55',.7,'1.5 4')+ellipse(0,338,87,-21,'#c7c6f14b',.8,'3 5')+
 line(-364,0,364,0,'#c1bce3',.35,.65,'8 5 1 5')+line(0,-222,0,222,'#c1bce3',.36,.65,'5 5')+
 [[-291,-96,4],[-213,-137,7],[274,105,6],[-129,181,4],[214,-168,5],[0,-187,6],[0,187,5],[-347,19,3],[340,-63,3]].map(([x,y,r])=>spark(x,y,r,'#e0daff')).join('')+
 [[349,112,-22,4.14],[315,132,19,1.07],[349,112,-22,2.69],[315,132,19,5.39]].map(([a,b,t,o])=>`<g transform="rotate(${t})">${dot(a*Math.cos(o),b*Math.sin(o),6,'#c1b4efaa',1,true)+dot(a*Math.cos(o),b*Math.sin(o),2,'#efe5ff')}</g>`).join('')
}
function meridians(){
 return line(-359,0,359,0,'#b3a5e3',.56,.85,'9 4 1 4')+[-1,1].map(s=>line(338*s,-10,338*s,10)+dot(338*s,0,4,'#bfb0ec',1,true)+
 [-1,1].map(v=>line(0,151*v,318*s,42*v,'#beb6ff',.46,.7,'5 4')).join('')).join('')+
 rep(5,l=>{
  let x=X[l],r=R[l],b=r*.39,c=colors[l],n=l===2?156:84
  return `<g data-meridian="${l}">${ellipse(x,b,r,0,c+'dc',1)+ellipse(x,b+4,r+9,0,c+'85')+ellipse(x,b-4,r-9,0,c+'88',.8,'1 4')+
  ellipse(x,b+8,r+15,0,c+'44',.58)+line(x,-r-24,x,r+24,c,.5,.65,'1 3')+[-1,1].map(s=>line(x-4,(r+17)*s,x+4,(r+17)*s,c,.65)+dot(x,(r+17)*s,1.55,c)).join('')+
  rep(n,j=>{const a=tau*j/n,s=Math.sin(a),v=Math.cos(a),d=j%7===0?5:1.9;return line(x+v*(b+5),s*(r+10),x+v*(b+5+d),s*(r+10+d),c,.74,.74)})}</g>`
 })
}
const nodeId=(l,i)=>l===0?[1,3,4,2][i]:l===4?[1,3,2][i]:i+1
export const X=[-246,-132,0,132,246],R=[70,119,151,119,70]
const chart=sky()
export function instrument(id='orrery'){
 const defs=rep(2,j=>`<radialGradient id="${id}gl${j}"><stop stop-color="${j?'#ffbb76':'#c1b3ff'}"/><stop offset=".24" stop-color="${j?'#ffa760':'#7e5bff'}" stop-opacity=".49"/><stop offset="1" stop-color="${j?'#ff9c62':'#6946ff'}" stop-opacity="0"/></radialGradient><radialGradient id="${id}node${j}" cx=".35" cy=".28" r=".8"><stop stop-color="white"/><stop offset=".6" stop-color="${j?'#ffe8c1':'#e5e0ff'}"/><stop offset="1" stop-color="${j?'#ff9557':'#8568ff'}"/></radialGradient>`)
 return `<div class="orrery" id="${id}" tabindex="0" aria-label="Интерактивная сеть. Перетащите или поверните клавишами влево и вправо. Enter для разбора.">${svg(760,452,`<defs>${defs}</defs><g transform="translate(380 226)">${chart}<g class="tilt" transform="rotate(-12)">${meridians()}<g class="fibres"></g><g class="beads"></g></g></g>`,'Полносвязная сеть из пяти слоёв')}</div>`
}
// Orthographic projection, one visible edge per trainable weight.
export function orrery(el,choose,selected=-1,illustrate=null){
 let angle=-12,rotation=0,start,raf,spin=false,prev=0,hover=''
 const draw=illustrate?.(el)
 const tilt=el.querySelector('.tilt'),beads=el.querySelector('.beads'),fibres=el.querySelector('.fibres')
 function render(){
  const rng=random(82)
  tilt.setAttribute('transform','rotate('+angle+')')
  const points=shape.map((n,l)=>Array.from({length:n},(_,i)=>{
   const t=tau*i/n-tau/4+rotation+[.16,.22,.115,-.14,.28][l]
   return [X[l]+R[l]*.39*Math.cos(t),Math.sin(t)*R[l],Math.cos(t)]
  }))
  if(draw) return draw({angle,rotation,points,selected,hover,nodeId})
  fibres.innerHTML=rep(4,l=>points[l].map(([x,y,z],i)=>points[l+1].map(([u,v,w],j)=>{
   const lit=hover&&(hover===l+':'+i||hover===(l+1)+':'+j)
   let factor=hover?(lit?1:.18):selected>=0?(l===selected||l+1===selected?1:.21):1
   return line(x,y,u,v,l===3?'#f8c69f':rng()<.37?'#cac7ff':'#9885ff',factor*(lit?1:.16+.52*rng()**2+.07*(z+w+2)),lit?1.55:.5+.48*rng())
  }).join('')).join(''))
  beads.innerHTML=points.map((pts,l)=>pts.map(([x,y,z],i)=>{
   let n=l===4?1:0,c=colors[l],rad=(l===0||n?6.6:5.35)+z*1.35
   let text=''
   if(!l||n){
    let j=pts.slice().sort((a,b)=>a[1]-b[1]).indexOf(pts[i]),yy=(j-(pts.length-1)/2)*(n?62:44),s=n?1:-1,xx=X[l]+s*69
    text=line(x,y,xx-16*s,yy,c,.74,.78,'2 3')+`<g transform="translate(${xx} ${yy}) rotate(${-angle})">${label(0,5,(n?'y':'x')+(n?'₁₃₂':'₁₃₄₂')[i],c,17)}</g>`
   }
   return text+`<g transform="translate(${x} ${y})" pointer-events="none">${dot(0,0,rad*4.32,'url(#'+el.id+'gl'+n+')')+dot(0,0,rad,'url(#'+el.id+'node'+n+')')+dot(0,0,rad+.4,'#fffaff',.8,true)+(z>.68||l===selected?dot(0,0,rad+4,c,.8,true)+spark(-1,-1,rad*2,'#ffffffb0'):'')}<circle data-point="${l}:${i}" r="14" pointer-events="all" fill="transparent"><title>${layers[l]} · ${nodeId(l,i)}</title></circle></g>`
  }).join('')).join('')
 }
 function frame(t){if(t-prev>42){rotation+=.014;render();prev=t}raf=requestAnimationFrame(frame)}
 const api={select(i){selected=i;hover='';render()},reset(){angle=-12;rotation=0;render()},spin(){spin=!spin;if(spin)frame(0);else cancelAnimationFrame(raf);return spin},destroy(){cancelAnimationFrame(raf)}}
 el.onpointerdown=e=>{start={x:e.clientX,y:e.clientY,p:e.target.dataset.point,angle,rotation};el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{
  if(start){rotation=start.rotation+(e.clientX-start.x)*.012;angle=clamp(start.angle+(e.clientY-start.y)*.15,-21,21);hover='';render()}
  else if(hover!==(e.target.dataset.point||'')){hover=e.target.dataset.point||'';render()}
 }
 el.onpointerup=e=>{if(start?.p&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<6){const [l,i]=start.p.split(':').map(Number);choose(l,nodeId(l,i)-1)};start=null}
 el.onpointercancel=()=>{start=null}
 el.onpointerleave=()=>{hover='';render()}
 el.onkeydown=e=>{if(e.key==='Enter')choose(selected<0?2:selected);if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();rotation+=e.key==='ArrowRight'?.13:-.13;render()}}
 render();return api
}
