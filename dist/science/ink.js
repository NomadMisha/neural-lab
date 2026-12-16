// SVG pen geometry. All widths are measured perpendicular to the given path.
// A change of pressure never moves the mathematical centre line.
import {tau, polar} from './math.js'
import {rep, dot} from './plates.js'

export const palette = {
  chalk: '#eae5d7', silver: '#c5c7df', violet: '#c0b2fc',
  copper: '#f2b388', jade: '#97d5c3', paper: '#10121b'
}
const {chalk, paper} = palette
export const round = x => Math.round(x * 1000) / 1000
export const xy = (x,y) => round(x)+' '+round(y)
export const path = (d, ink, opacity=1) => `<path d="${d}" fill="${ink}" opacity="${round(opacity)}"/>`
export const group = (x,y,content,angle=0) =>
  `<g transform="translate(${xy(x,y)}) rotate(${round(angle)})">${content}</g>`

// Two opposed cubic edges share the exact start and end of the ruling.
export function ruleD([x,y],[u,v],width=1){
  const dx=u-x, dy=v-y, len=Math.hypot(dx,dy)
  if(len<.001)return ''
  const nx=-dy*width/len, ny=dx*width/len
  function edge(t,h){return xy(x+t*dx+h*nx,y+t*dy+h*ny)}
  return 'M'+xy(x,y)+'C'+edge(.16,.54)+' '+edge(.73,.8)+' '+xy(u,v)+
    'C'+edge(.73,-.8)+' '+edge(.16,-.54)+' '+xy(x,y)+'Z'
}
export const rule=(a,b,c=chalk,w=1,o=1)=>path(ruleD(a,b,w),c,o)

// A broad nib deposits less ink when moving parallel to the slit.
// This draws an envelope about samples, leaving endpoints and tangents fixed.
export function ribbon(p,n,c=chalk,w=1,o=1,closed=false){
  const left=[],right=[]
  for(let i=0;i<=n;i++){
    const t=i/n, [x,y]=p(t)
    const [x0,y0]=p(closed?t-.0001:Math.max(0,t-.0001))
    const [x1,y1]=p(closed?t+.0001:Math.min(1,t+.0001))
    const length=Math.hypot(x1-x0,y1-y0)||1
    const dx=(x1-x0)/length,dy=(y1-y0)/length
    const flow=closed?1:.26+.74*Math.pow(Math.sin(Math.PI*t),.42)
    const nib=.53+.47*Math.abs(.47*dx+.883*dy)
    const thick=nib*w*.5*flow
    left.push(xy(x-dy*thick,y+dx*thick))
    right.push(xy(x+dy*thick,y-dx*thick))
  }
  return path('M'+left.join('L')+'L'+right.reverse().join('L')+'Z',c,o)
}
export function compass(x,y,rx,ry,c=chalk,w=1,o=.8,start=0,end=tau) {
  const p=t=>[x+rx*Math.cos(start+t*(end-start)),y+ry*Math.sin(start+t*(end-start))]
  // Use exact SVG conics for small marks and fine hairlines.
  if(end-start===tau && (w<.78 || Math.max(rx,ry)<20))
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="${c}" opacity="${o}" stroke-width="${w}" fill="none"/>`
  return ribbon(p,Math.max(24,Math.ceil((end-start)*Math.sqrt(Math.max(rx,ry))*2.55)),c,w,o,end-start===tau)
}
export function incision(x,y,r=4,c=chalk){
  return rule([x-r,y],[x+r,y],c,.95)+rule([x,y-r],[x,y+r],c,.95)
}
export function bearing(x,y,r,c=chalk){
  return dot(x,y,r,paper)+dot(x,y,r,c,1,true,1.15)+dot(x,y,r*.4,c)
}
export function arrow(a,b,c=chalk,w=1.4,l=9){
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  return rule(a,b,c,w)+group(...b,path('M0 0Q-'+l*.62+' -'+l*.105+' -'+l*1.25+' -'+l*.37+
    'L-'+l*.89+' 0L-'+l*1.25+' '+l*.37+'Q-'+l*.65+' '+l*.12+' 0 0Z',c),angle*180/Math.PI)
}
export const mathText=(x,y,t,c=chalk,size=16,anchor='middle')=>
  `<text x="${round(x)}" y="${round(y)}" text-anchor="${anchor}" font-size="${size}" fill="${c}" font-style="italic">${t}</text>`

// Draw the variables themselves as pen strokes. Numeric indices remain typeset.
const glyphs={
 x:'M-8 -8C-3 -15 -1 -10 .1 -5C1.3 .9 3 2 7 -2C3 4 -1 2 -2.5 -4.5C-4 -10 -4 -11 -8 -8ZM-8 1C-6 2 -5 0 -3 -3L3 -10C8 -16 10 -11 7 -11C5 -12 3 -9 2 -8L-3 -2C-5 2 -9 4 -9 1Z',
 y:'M-8 -9Q-5 -14 -3 -10C-2 -7 -7 1 -3 0C2 -2 4 -9 6 -11L8 -11C5 -3 3 5 -1 8C-5 12 -12 10 -10 6C-9 4 -7 5 -8 7C-6 11 1 7 3 -3Q-4 5 -6 0C-7 -3 -2 -14 -8 -9Z',
 a:'M4 -9Q0 -15 -6 -7C-12 2 -6 6 2 -3C0 1 2 5 8 -2Q3 2 4 -2L8 -12L6 -12ZM3 -8C4 -6 -3 2 -5 0Q-7 -3 -3 -8Q1 -13 3 -8Z',
 b:'M-9 -17Q-3 -17 -2 -20L1 -21L-5 -6C2 -14 9 -14 6 -5C4 3 -10 6 -8 -1L-2 -17ZM-5 -3Q-7 3 -1 0C5 -4 6 -12 2 -10Q-2 -8 -5 -3Z',
 h:'M-8 -17Q-4 -17 0 -20H1L-5 -4Q4 -16 6 -10C7 -7 0 4 8 -2Q-1 6 2 -3C8 -16 0 -10 -6 1H-9L-2 -17Z',
 f:'M-7 -10L-3 -10C1 -24 12 -22 10 -17Q9 -15 7 -17C6 -22 1 -17 0 -10L6 -10L5 -8.8H-.3C-2 0 -5 11 -11 9Q-14 7 -11 6Q-5 13 -3 -9L-8 -9Z'
}
export function script(k,x,y,c=chalk,scale=1,suffix=''){
  return group(x,y,`<g transform="scale(${scale})"><path fill-rule="evenodd" fill="${c}" d="${glyphs[k]}"/>${suffix?mathText(12,5,suffix,c,13):''}</g>`)
}
export function degrees(r,count,c=chalk,o=.74){
  return rep(count,i=>{
    const a=i*tau/count
    const major=i%10===0, mid=i%5===0
    return rule(polar(0,0,r,a),polar(0,0,r+(major?10:mid?6:3.6),a),c,major?1.7:mid?1.2:.92,o)
  })
}
export function shadeRing(rx,ry,start,end,count,depth,c,o=.6) {
  let d=''
  for(let j=0;j<count;j++){
    const t=j/count, a=start+(end-start)*t
    const s=Math.sin(a), v=Math.cos(a)
    const k=depth*(.25+.75*Math.sin(Math.PI*t))
    d+=ruleD([rx*v,ry*s],[(rx+k)*v-3.5*s,(ry+k)*s+3.5*v],.95)
  }
  return path(d,c,o)
}
