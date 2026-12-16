import {shape,layers,X as centres,R as radius} from './orrery.js'
import {rep,svg,dot,line} from './plates.js'
import {tau,polar} from './math.js'
import {palette,round,xy,path,ruleD,rule,compass,script,incision,bearing,group,shadeRing,degrees} from './ink.js'

const {chalk,silver,violet,copper,jade,paper}=palette
const colours=[jade,violet,violet,violet,copper]
const pi=Math.PI

// The reference ring is fixed. The sight line and its five meridians rotate.
function limb(){
  const arcs=compass(0,0,188,188,silver,.68,.47)+
    compass(0,0,192,192,chalk,1.02,.72)+degrees(193,180,chalk,.72)+
    compass(0,0,204,204,chalk,.83,.7,-2.65,-.6)+
    compass(0,0,204,204,chalk,1,.52,.51,2.54)+
    shadeRing(188,188,pi*.96,pi*1.58,156,4,silver,.7)+
    shadeRing(188,188,-.16,1.6,146,4,silver,.71)
  const sights=rep(4,k=>group(0,0,
    rule([0,-178],[0,-221],chalk,1.25)+rule([-12,-206],[12,-206],chalk,1)+
    bearing(0,-192,3.4,chalk)+incision(0,-213,4.5,chalk),90*k))
  const radii=rep(12,i=>{
    const t=i*pi/6
    return line(...polar(0,0,149,t),...polar(0,0,205,t),silver,.42,.7,'3 4')+
      (i%3?dot(...polar(0,0,192,t),1.9,chalk,.9):'')
  })
  return line(-349,0,352,0,silver,.44,.86,'10 5 2 5')+
    line(0,-221,0,221,silver,.4,.8,'9 5 2 5')+arcs+sights+radii+
    group(0,0,compass(0,0,307,113,chalk,1.12,.68)+
      compass(0,0,312,117,silver,.65,.67,3.23,5.22)+
      compass(0,0,312,117,silver,.62,.65,.16,2.36)+
      shadeRing(307,113,.36,1.26,102,4.5,chalk,.63)+
      shadeRing(307,113,3.43,4.37,105,4.5,chalk,.63)+
      rep(2,j=>bearing(...polar(0,0,307,j*pi),3.5)),19)
}
function meridian(l){
  const r=radius[l], b=.39*r, c=colours[l]
  const marks=rep(shape[l]*6,i=>{
    const a=tau*i/shape[l]/6, co=Math.cos(a), si=Math.sin(a)
    const h=i%6===0?11:4
    return rule([(b+4)*co,(r+6)*si],[(b+4+h*.6)*co,(r+6+h)*si],c,1.27,.82)
  })
  const ends=[-1,1].map(s=>
    rule([-8,(r+12)*s],[8,(r+12)*s],c,1.05,.96)+
    bearing(0,(r+12)*s,2.7,c)+
    rule([0,(r+18)*s],[0,(r+25)*s],chalk,1.3,.82)
  ).join('')
  return group(centres[l],0,
    line(0,-r-25,0,r+25,c,.57,.78,'5 4 1.3 3.5')+
    compass(0,0,b+5,r+6,c,.85,.94)+
    compass(0,0,b,r,c,2.1,.96)+
    compass(0,0,b-4,r-7,c,.84,.68,.28,pi*1.24)+
    compass(0,0,b+9,r+15,c,.76,.73,-1.77,-.21)+
    shadeRing(b,r,1.45,3.48,Math.ceil(r*.98),4.4,c,.8)+
    shadeRing(b,r,-1.39,-.32,Math.ceil(r*.58),4.2,c,.77)+
    marks+ends+incision(0,0,6,c))
}
function frame(){
  return group(0,0,
    compass(0,0,339,135,silver,1.3,.72)+
    compass(0,0,344,141,chalk,.78,.48,-2.38,-.02)+
    compass(0,0,344,141,chalk,.86,.57,.68,pi-.13)+
    shadeRing(339,135,.08,.85,68,5,chalk,.59)+
    shadeRing(339,135,pi+.14,pi+1,91,5,chalk,.69)+
    rep(4,k=>{const t=(k+.5)*pi/2;return bearing(339*Math.cos(t),135*Math.sin(t),3.2,chalk)}),-7)+
    rule([-369,0],[369,0],chalk,1.45,.87)+
    [-1,1].map(s=>incision(364*s,0,10)+bearing(364*s,0,3.8)+
      [-1,1].map(v=>line(0,151*v,315*s,47*v,silver,.57,.79,'7 4 1 4')).join('')).join('')+
    rep(5,meridian)
}
// Small engraved hemispheres. Each hatch follows the section of a sphere.
export function sphere(c,r=8){
  const chords=rep(7,j=>{
    const y=-r*.24+j*r*.183,d=Math.sqrt(r*r-y*y)
    const h=(j/7)*2.3
    return path('M'+xy(-d,y)+'Q'+xy(.1*d,y+h+1)+' '+xy(d,y)+'Q'+xy(.2*d,y+h+3.6)+' '+xy(-d,y),paper,.83)
  })
  return dot(0,0,r+2.15,paper)+dot(0,0,r+1.65,c,.96,true,1)+
    dot(0,0,r,c)+group(0,0,chords,-34)+dot(-r*.28,-r*.47,1.25,'#fffef4')+
    compass(0,0,r+4.2,r+4.2,chalk,1,.92,-3.1,-1.15)
}

let fixed, moving
export function studyInstrument(id='orrery'){
  fixed??=limb()
  moving??=frame()
  const defs=colours.map((c,i)=>`<g id="${id}-globe${i}">${sphere(c)}</g>`).join('')
  const inside=`<defs>${defs}</defs><g transform="translate(380 226)">
    ${fixed}
    <g class="tilt" transform="rotate(-12)">${moving}
      <g class="fibres"></g><g class="annotations"></g><g class="beads"></g>
    </g></g>`
  return `<div class="orrery study-orbit" id="${id}" tabindex="0" aria-label="Вращайте сеть перетаскиванием или стрелками. Выберите нейрон или нажмите Enter для разбора.">${svg(760,452,inside,'Многослойный перцептрон. Четыре входа, три скрытых слоя, три выхода.')}</div>`
}

function leaders(points,angle,nodeId){
  let legends=''
  for(const l of [0,4]){
    const s=l===0?-1:1,pts=points[l],col=colours[l]
    const order=pts.slice().sort((a,b)=>a[1]-b[1])
    legends+=pts.map((pt,i)=>{
      const index=order.indexOf(pt)
      const y=(index-(pts.length-1)/2)*(l?62:44),x=s*316
      const A=[s*286,y],B=[x-4*s,y]
      const lettering=script(l?'y':'x',x+12*s,5+y,col,1.19,nodeId(l,i))
      return rule(pt,A,col,1.32,.86)+rule(A,B,col,1.18,.91)+dot(...A,1.64,col)+
        `<g transform="rotate(${-angle} ${x+12*s} ${y})" class="ink-tag">${lettering}</g>`
    }).join('')
  }
  // These pointers land on the tips of the actual layer axes.
  for(let i=1;i<=3;i++){
    const x=centres[i],s=i===1?-1:1,y=s*(radius[i]+16)
    const dx=i===2?62:27,dy=s*(i===2?12:10)
    const ex=x+dx,ey=y+dy
    legends+=rule([x,y],[ex,ey],chalk,1.04,.92)+
      rule([ex,ey],[ex+12,ey],chalk,1.17)+
      group(ex+27,ey,`<g class="ink-tag">${script('h',0,6,chalk,1.1,i)}</g>`,-angle)
  }
  return legends
}
export function drawStudy(el){
  const fibres=el.querySelector('.fibres')
  const annotations=el.querySelector('.annotations')
  const beads=el.querySelector('.beads')
  let marks
  // Batch edges by depth. All 248 connections retain their exact endpoints.
  return ({angle,points,selected,hover,nodeId})=>{
    let visible=''
    for(let l=0;l<4;l++){
      const planes=['','','','']
      const c=l===3?copper:l===0?jade:'#bcb2fa'
      points[l].forEach((a,i)=>points[l+1].forEach((b,j)=>{
        const hot=hover&&(hover===l+':'+i||hover===(l+1)+':'+j)
        const depth=(a[2]+b[2]+2)*.25
        const plane=hot?3:depth<.28?0:depth<.7?1:2
        const weight=hot?2.1:.64+.82*depth
        planes[plane]+=ruleD(a,b,weight)
      }))
      const strength=hover?.14:selected<0||selected===l||selected===l+1?1:.22
      const values=l===1||l===2?[.22,.44,.78]:[.45,.73,.96]
      visible+=planes.map((d,i)=>d?path(d,i===3?chalk:c,i===3?1:values[i]*strength):'').join('')
    }
    fibres.innerHTML=visible
    annotations.innerHTML=leaders(points,angle,nodeId)
    if(!marks){
      beads.innerHTML=points.map((pts,l)=>pts.map((_,i)=>`<g>
        <circle class="pick" cx="0" cy="0" r="15.8" stroke="${colours[l]}" fill="none" stroke-width="1.15"/>
        <use href="#${el.id}-globe${l}" pointer-events="none"/>
        <circle data-point="${l}:${i}" r="15" pointer-events="all" fill="transparent"><title>${layers[l]} · ${nodeId(l,i)}</title></circle></g>`).join('')).join('')
      marks=Array.from(beads.children)
    }
    let k=0
    points.forEach((pts,l)=>pts.forEach(([x,y,z],i)=>{
      const mark=marks[k++],focus=hover===l+':'+i
      const scale=(l===0||l===4?1.09:.84)+z*.14
      mark.setAttribute('transform','translate('+xy(x,y)+') scale('+round(scale)+')')
      mark.firstElementChild.setAttribute('opacity',focus?1:selected===l?.82:0)
    }))
  }
}
