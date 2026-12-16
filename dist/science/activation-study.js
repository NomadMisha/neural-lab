import {acts} from './math.js'
import {svg,line,label,rep,dot} from './plates.js'
import {palette,arrow,rule,incision,bearing,script,ribbon,compass} from './ink.js'
import {hatch} from './studies.js'

const {chalk,silver,copper,violet,paper}=palette
const number=x=>Number(x.toFixed(4)).toLocaleString('ru',{maximumFractionDigits:4}).replace('-','−')
const cache=new Map()
const X=x=>320+x*44
export function sampleActivation({fn,x}){
  const y=acts[fn](x)
  const slope=fn==='sigmoid'?y*(1-y):fn==='tanh'?1-y*y:x===0?null:Number(x>0)
  const low=fn==='tanh'?-1:0,high=fn==='ReLU'?6:1
  const Y=y=>341-288*(y-low)/(high-low)
  return {x,y,slope,low,high,Y,u:X(x),v:Y(y)}
}

function plate(fn,{low,high,Y}){
  if(cache.has(fn))return cache.get(fn)
  const at=t=>[X(12*t-6),Y(acts[fn](12*t-6))]
  const base=Y(0),count=fn==='ReLU'?6:4
  const lines=rep(count+1,i=>{
    const b=low+(high-low)*i/count,y=Y(b)
    return (b?line(56,y,584,y,silver,Math.abs(b)===1&&fn!=='ReLU'?.68:.37,1,'6 6'):'')+
      rule([313,y],[327,y],chalk,2)+label(39,y+5,number(b),silver,16,'end')
  })+rep(13,i=>{
    const x=X(i-6)
    return (i!==6?line(x,53,x,341,silver,.28,.88,'2 5'):'')+
      (i%2?'':label(x,372,number(i-6),silver,16))+
      incision(x,53,3.5,silver)+incision(x,341,3.5,silver)
  })
  const ticks=rep(61,i=>{
    const x=56+i*8.8,w=i%5?3:6
    return rule([x,base-w],[x,base+w],chalk,i%5?1.2:1.86)
  })+rep(count*5,i=>{
    const y=341-288*i/(count*5)
    return rule([317,y],[323,y],chalk,1.22)
  })
  const img=lines+hatch('activation-area',at,480,base,640,400,6,violet,.4)+
    arrow([47,base],[608,base],chalk,1.83,10)+arrow([320,350],[320,20],chalk,1.82,10)+
    script('x',621,base+5,chalk,1.02)+script('f',299,30,chalk,1.06)+ticks+
    ribbon(at,480,violet,5.2)+
    [0,1].map(t=>bearing(...at(t),3.4,violet)).join('')
  cache.set(fn,img)
  return img
}
export function activationStudy(values,tangent=true){
  const {fn}=values
  const data=sampleActivation(values)
  const {x,y,slope,low,high,Y,u,v}=data
  const output=fn+'('+number(x)+') = '+number(y)
  const derivative=slope===null?'В точке 0 производная не существует':'f′('+number(x)+') = '+number(slope)
  let overlay=''
  const guides=line(u,341,u,v,copper,.94,1.38,'6 4')+
    line(56,v,u,v,copper,.94,1.32,'6 4')+rule([u,334],[u,350],copper,2.9)+rule([49,v],[63,v],copper,2.9)
  if(tangent&&slope!==null){
    // Intersect the tangent with the data window before mapping to pixels.
    const a=Math.max(-6,x-3.9,slope?x+(low-y)/slope:-6)
    const b=Math.min(6,x+3.9,slope?x+(high-y)/slope:6)
    const on=t=>[X(t),Y(y+(t-x)*slope)]
    overlay+=rule(on(a),on(b),paper,5,.82)+rule(on(a),on(b),copper,2.8)+
      incision(...on(a),4.5,copper)+incision(...on(b),4.5,copper)
  }
  overlay+=guides+compass(u,v,11.6,11.6,copper,.91,.95)+bearing(u,v,6.65,copper)+dot(u,v,2.6,chalk)
  const txt=output+(tangent?'    '+derivative:'')
  const body=plate(fn,data)+'<g class="probe">'+overlay+'</g>'
  return {body:svg(640,400,body,txt),txt,output,derivative,overlay}
}
