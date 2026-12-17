import {tau,polar,sigmoid} from './math.js'
import {line,rep,svg,tools} from './plates.js'
import {palette,xy,path,ruleD,rule,arrow,script,group,compass,bearing,ribbon,incision,shadeRing} from './ink.js'
const {chalk,silver,violet,copper,jade,paper}=palette

// Parallel strokes end at the function and its abscissa.
// The clip uses the same sample positions as the visible ink.
export function hatch(id,trace,n,base,width,height,pitch,c,opacity){
  const boundary='M'+xy(trace(0)[0],base)+rep(n+1,i=>'L'+xy(...trace(i/n)))+'L'+xy(trace(1)[0],base)+'Z'
  const strokes=rep(Math.ceil((width+height*.6)/pitch),i=>
    ruleD([i*pitch,-8],[i*pitch-height*.6,height+8],1.24))
  return `<defs><clipPath id="${id}"><path d="${boundary}"/></clipPath></defs>
   <g clip-path="url(#${id})">${path(strokes,c,opacity)}</g>`
}
function reveal(markup){
  return '<g class="plot-reveal">'+markup+'</g>'
}

function transfer(){
  const at=t=>[18+t*166,110-84*sigmoid(12*t-6)]
  return reveal(hatch('sigmoid-section',at,120,110,210,140,4,violet,.56))+
    line(19,26,191,26,silver,.64,1,'6 4')+line(18,68,101,68,silver,.45,.85,'2 4')+
    arrow([6,110],[194,110],chalk,1.6,9)+arrow([101,127],[101,7],chalk,1.5,9)+
    rep(25,i=>rule([18+i*166/24,107],[18+i*166/24,i%2?113:116],chalk,i%2?1:1.55))+
    rep(10,i=>rule([97,26+i*8.4],[105,26+i*8.4],chalk,1))+
    rule([72,112],[130,24],silver,1.15,.8)+reveal(ribbon(at,120,violet,5))+
    bearing(101,68,5.2,chalk)+bearing(...at(.75),3.2,violet)+
    script('x',192,128,chalk,.91)+script('f',83,26,violet,1.02)
}
function descent(){
  // Project concentric level sets of z = (x² + y²)/2. At η=.28 the
  // next gradient step scales both coordinates by .72.
  const point=(x,y)=>[101+42*x,111-19.5*(x*x+y*y)+11*y]
  const level=r=>t=>point(r*Math.cos(t*tau),r*Math.sin(t*tau))
  const spoke=a=>t=>point(2*t*Math.cos(a),2*t*Math.sin(a))
  const track=t=>point(-1.84*t,.75*t)
  const trajectory=rep(61,i=>(i?'L':'M')+xy(...track(1-i/60)))
  const marker=`<circle class="descent-marker" r="5" fill="${copper}" stroke="${chalk}"
    stroke-width="1.6" opacity="0" style="offset-path:path('${trajectory}')"/>`
  return line(101,6,101,130,silver,.84,.95,'6 3')+
    line(8,111,191,111,silver,.6,.95,'3 3')+
    rep(12,i=>ribbon(level(Math.sqrt(i+1)/Math.sqrt(3)),112,copper,i===11?2.2:1.05,.8,true))+
    rep(23,i=>ribbon(spoke(tau*i/23),44,copper,1.4,.8))+
    rep(33,i=>{
      const p=spoke(.06+i*.044)
      return ribbon(t=>p(1-t*(.24+.31*i/33)),18,copper,1.26,.88)
    })+compass(101,33,85.8,23.6,chalk,.91,.72,3.14,6.25)+
    ribbon(track,60,paper,8)+ribbon(track,60,chalk,4.1)+
    rep(5,i=>bearing(...track(.72**i),4.8-.47*i,chalk))+
    bearing(...track(0),3.8,copper)+marker+script('f',16,31,copper,.88)
}
function sum(){
  const O=[38,115],A=[142,98],B=[74,38],D=[178,21]
  const theta=Math.atan2(-77,36),phi=Math.atan2(-17,104)
  return arrow([10,115],[197,115],silver,1.28,7)+arrow([38,134],[38,7],silver,1.25,7)+
    rep(11,i=>rule([38+i*13,112],[38+i*13,119],chalk,1.1))+
    rep(7,i=>rule([34,115-i*13],[42,115-i*13],chalk,1.05))+
    line(...A,...D,jade,.92,1.2,'5 3')+line(...B,...D,jade,.92,1.2,'5 3')+
    rep(28,i=>{const t=i/28
      return rule([38+t*104,115-t*17],[38+t*140,115-t*94],jade,1.28,.7)
    })+compass(...O,85,85,silver,1.1,.58,-1.78,.17)+
    group(...O,shadeRing(31,31,theta,phi,15,6,jade,.82))+
    compass(...O,31,31,chalk,1.65,.94,theta,phi)+
    arrow(O,A,jade,2.7,10)+arrow(O,B,jade,2.7,10)+
    `<g class="vector-copy" opacity="0" style="--dx:${A[0]-O[0]}px;--dy:${A[1]-O[1]}px">${arrow(O,B,jade,2.7,10)}</g>`+
    '<g class="vector-result">'+arrow(O,D,chalk,3.4,11)+'</g>'+
    bearing(...O,4,chalk)+incision(...D,4)+script('a',151,107,jade)+script('b',58,30,jade)+
    script('a',116,24,chalk,.92)+incision(129,19,5)+script('b',143,23,chalk,.9)
}
export const miniature=i=>svg(210,140,[transfer,descent,sum][i](),tools[i],'plate')

export function scaleDial(p){
  const start=-tau/4,end=start+tau*p
  const ink='var(--accent)'
  return svg(160,160,group(80,80,
    compass(0,0,68,68,silver,.7,.54)+compass(0,0,53,53,silver,.62,.48)+
    rep(100,i=>{
      const a=start+tau*i/100
      return rule(polar(0,0,i%10?55:51,a),polar(0,0,i%5?62:66,a),i/100<p?ink:silver,i%5?1.05:1.95,i/100<p?1:.61)
    })+(p?compass(0,0,69,69,ink,4.4,1,start,end)+
      shadeRing(70,70,start,end,Math.ceil(182*p),5,ink,.93):'')+
    rule([0,-78],[0,-49],chalk,1.45)+bearing(...polar(0,0,69,end),4.1,chalk)))
}
// Preserve time on the horizontal axis, even when the run has many epochs.
export function lossTrace(loss,c){
  if(!loss.length)return ''
  const min=Math.min(...loss),span=Math.max(...loss)-min
  const marks=loss.map((v,i)=>[4+82*i/(loss.length-1||1),span?25-20*(v-min)/span:15])
  const ink=path(marks.map(([x,y],i)=>(i?'L':'M')+xy(x,y)).join('')+'V27H4Z',c,.08)
  const d=marks.map(([x,y],i)=>(i?'L':'M')+xy(x,y)).join('')
  return svg(90,30,reveal(ink+`<path d="${d}" fill="none" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/>`+
    bearing(...marks.at(-1),2.6,c)),'Динамика потерь')
}
