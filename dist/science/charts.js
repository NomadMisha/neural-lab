import {line,dot,pearl,rep,label,svg,curve} from './plates.js'
import {predict,sizes} from './network.js'
import {random} from './math.js'
const A='#b7a8ff',B='#ffb47d',M='#8ee1c7',T='#9c9fbb'
const fmt=v=>Math.abs(v)>=1000||Math.abs(v)>0&&Math.abs(v)<.001?v.toExponential(1).replace('.',','):v.toLocaleString('ru',{maximumSignificantDigits:3})
export function scatter(rows,model,filter=-1){
 const min=k=>Math.min(...rows.map(r=>r[k])),max=k=>Math.max(...rows.map(r=>r[k]))
 const dx=max(0)-min(0),dy=max(1)-min(1),d=Math.max(dx,dy)||1
 const cx=min(0)+dx/2,cy=min(1)+dy/2,r=d*.59
 const X=x=>241+(x-cx)/r*180,Y=y=>208-(y-cy)/r*180
 let field=''
 if(model){
  // A raster of output probabilities in the same coordinates as the observations.
  const size=64,el=document.createElement('canvas')
  el.width=el.height=size
  const ctx=el.getContext('2d')
  for(let i=0;i<size;i++)for(let j=0;j<size;j++){
   let p=predict(model,[cx+((i+.5)/size*2-1)*r,cy-((j+.5)/size*2-1)*r])
   ctx.fillStyle=p<.5?A:B;ctx.globalAlpha=.1+Math.abs(p-.5)*.56;ctx.fillRect(i,j,1,1)
  }
  field=`<image x="61" y="28" width="360" height="360" href="${el.toDataURL()}"/>`
 }
 const ticks=rep(5,i=>{
  let u=61+i*90,v=28+i*90
  return line(u,28,u,388,T,.28,.85,'4 4')+line(61,v,421,v,T,.28,.85,'4 4')+label(u,412,fmt(cx+(i-2)*r/2),T,13)+label(52,v+5,fmt(cy-(i-2)*r/2),T,12,'end')
 })
 const dots=rows.filter(r=>filter<0||r[2]===filter).map(([x,y,c])=>`<g><title>x₁ = ${x} · x₂ = ${y} · класс ${c}</title>${dot(X(x),Y(y),rows.length>500?2.8:4.4,c?B:A,.93)}${dot(X(x),Y(y),rows.length>500?2.8:4.4,'#0b0e1c',.6,true)}</g>`).join('')
 return svg(488,437,'<g transform="translate(12 0)">'+field+ticks+dots+label(55,15,'x₂',T,15)+label(448,388,'x₁',T,15)+'</g>','Два класса на плоскости признаков','scatter')
}
export function lossChart(history,total,metric='loss'){
 const max=metric==='loss'?Math.max(.1,...history.map(h=>h.loss))*1.06:1
 const pt=i=>[68+i/total*444,222-history[i][metric]/max*193]
 const grid=rep(5,i=>line(68,222-i*193/4,512,222-i*193/4,T,.35,.7,'3 5')+label(54,227-i*193/4,fmt(i*max/4),T,14,'end')+label(68+Math.round(i*total/4)/total*444,246,Math.round(i*total/4),T,14))
 const c=metric==='loss'?B:M
 const path=history.length>1?curve(history.length-1,t=>pt(Math.round(t*(history.length-1))),c,1,2.3):''
 return svg(548,278,grid+path+pearl(...pt(history.length-1),4,c)+label(290,273,'Эпоха',T,13)+'<g class="probe"></g>','История обучения')
}
export function wiring(c,model=null,active=-1){
 const ns=sizes(c),rand=random(18)
 const point=(l,i)=>[65+l*510/(ns.length-1),160+(i-(ns[l]-1)/2)*Math.min(53,235/Math.max(1,ns[l]-1))]
 const edges=rep(ns.length-1,l=>rep(ns[l],i=>rep(ns[l+1],j=>{
  let w=model?model.weights[l][j][i]:rand()-.5
  return line(...point(l,i),...point(l+1,j),model&&w<0?B:A,.27+Math.min(.52,.35*Math.abs(w)),.6+Math.min(1.9,Math.abs(w)))
 })))
 const layers=ns.map((n,l)=>{
  const x=point(l,0)[0],col=l===0?M:l===ns.length-1?B:A
  let r=(point(l,n-1)[1]-160)+23
  return `<g ${!model&&l>0&&l<ns.length-1?'data-a="editLayer:'+(l-1)+'" style="cursor:pointer"':''}>
  <ellipse cx="${x}" cy="160" rx="32" ry="${r}" stroke="${col}" fill="${col}" fill-opacity="${active===l-1&&l?'.16':'.02'}" stroke-opacity=".5" stroke-dasharray="2 4"/>
  ${rep(n,i=>pearl(...point(l,i),5.2,col))}${label(x,325,l===0?'Вход · 2':l===ns.length-1?'Выход · 1':'H'+l+' · '+n,col,15)}</g>`
 }).join('')
 return svg(640,348,edges+layers,'Сеть '+ns.join(' – '),'wiring')
}
