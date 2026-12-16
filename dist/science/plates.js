import {tau,polar,random,sigmoid} from './math.js'
const f=n=>Math.round(n*10)/10,C='currentColor'
export const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
export const line=(x,y,u,v,c=C,o=.5,w=.8,d='')=>`<path d="M${f(x)} ${f(y)}L${f(u)} ${f(v)}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" ${d?'stroke-dasharray="'+d+'"':''}/>`
export const curve=(n,fn,c=C,o=1,w=1,d='')=>`<path d="${rep(n+1,i=>(i?'L':'M')+fn(i/n).map(f).join(' '))}" stroke="${c}" stroke-linejoin="round" fill="none" opacity="${o}" stroke-width="${w}" stroke-dasharray="${d||'none'}"/>`
export const dot=(x,y,r,c=C,o=1,st=false,w=.75)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${st?'fill="none" stroke="'+c+'" stroke-width="'+w+'"':'fill="'+c+'"'} opacity="${o}"/>`
export const label=(x,y,t,c=C,size=13,align='middle')=>`<text x="${f(x)}" y="${f(y)}" text-anchor="${align}" fill="${c}" font-size="${size}">${t}</text>`
export const svg=(w,h,inner,desc='',cls='')=>`<svg viewBox="0 0 ${w} ${h}" class="${cls}" xmlns="http://www.w3.org/2000/svg" ${desc?'role="img" aria-label="'+desc+'"':'aria-hidden="true"'}>${inner}</svg>`
export const spark=(x,y,r=6,c=C)=>`<path fill="${c}" transform="translate(${x} ${y}) scale(${r/6})" d="M0-8Q.4-.5 6 0 .4.5 0 8-.4.5-6 0-.4-.5 0-8"/>`
export const pearl=(x,y,r=3,c=C)=>dot(x,y,r*3.5,c,.1)+dot(x,y,r*2,c,.23)+dot(x,y,r,c)+dot(x-r*.16,y-r*.2,r*.61,'white')
export const palettes=['#b5a4ff','#ffb686','#82d9c6','#c1acf9','#95bffb','#ebb0d2']
export const tools=['Функции активации','Градиентный спуск','Векторы','Нейрон','Матрицы','Механизм внимания']
function functions(){
 const sig=x=>[24+x*158,104-79*sigmoid((x-.5)*12)]
 return rep(11,i=>line(23+16*i,14,23+i*16,116,C,.23,.6,'1 3'))+rep(7,i=>line(17,17+i*16,189,17+i*16,C,.35,.6,'1 3'))+
 line(16,65,191,65,C,.68)+line(103,117,103,10,C,.68)+
 '<path d="m99 15 4-6 4 6M186 61l6 4-6 4" stroke="currentColor" fill="none"/>'+
 rep(19,i=>line(31+8*i,62.5,31+8*i,67.5,C,.7))+rep(11,i=>line(100.5,25+i*8,105.5,25+i*8,C,.7))+
 rep(60,i=>{let [x,y]=sig((i+.5)/60);return line(x,y,x,65,C,.46,.9)})+
 curve(90,sig,C,.14,7)+curve(90,sig,C,1,1.9)+[0,.5,1].map(t=>pearl(...sig(t),3)).join('')+spark(56,34,4)+spark(152,92,3)
}
function descent(){
 const bowl=(x,z)=>[104+50*x-39*z,101-32*(x*x+z*z)+11*x+17*z]
 return line(104,9,104,113,C,.65,.7,'3 3')+line(26,79,182,113,C,.5,.75,'2 4')+
 rep(25,i=>{let a=i/12-1;return curve(40,t=>bowl(t*2-1,a),C,i%6?.48:.93,i%6?.65:1)+curve(40,t=>bowl(a,t*2-1),C,i%6?.48:.93,i%6?.65:1)})+
 curve(60,t=>bowl((t-1)*.96,(t-1)*.49),'#ffe3bd',1,1.6)+rep(6,i=>pearl(...bowl(-.96*.6**i,-.49*.6**i),2.5,'#ffe9d5'))+spark(177,29,4)+spark(34,93,3)
}
function vectors(){
 const grid=(x,y)=>[101+x*13.7-y*11,84+x*4+y*5.7]
 return rep(7,i=>line(...grid(i-3,-3),...grid(i-3,3),C,.5)+line(...grid(-3,i-3),...grid(3,i-3),C,.5))+
 line(101,84,101,12,C,.6,.7,'2 3')+line(...grid(-3.8,0),...grid(4,0),C,.85)+line(...grid(0,-3.8),...grid(0,4),C,.85)+
 [[62,26,'a'],[157,32,'b']].map(([x,y,t],i)=>line(101,84,x,y,C,1,1.9)+`<path d="M0 0l-11 3 2-3-2-3Z" fill="currentColor" transform="translate(${x},${y}) rotate(${Math.atan2(y-84,x-101)*180/Math.PI})"/>`+
 line(x,y,x,i?100:72,C,.76,.9,'3 3')+line(101,84,x,i?100:72,C,.76,.9,'3 3')+dot(x,i?100:72,2)+label(x+(i?10:-10),y-2,t,C,14)).join('')+
 pearl(101,84,3.8)+curve(50,t=>[101+22*Math.cos(t*1.41+4.12),84+22*Math.sin(t*1.41+4.12)],C,.83,1)+spark(163,69,4)+spark(40,47,3)
}
export function plate(i){
 const rng=random(132+i)
 return svg(208,130,rep(80,()=>dot(10+rng()*188,8+rng()*112,.25+rng()*.65,C,.15+rng()*.5))+
 [functions,descent,vectors,()=>rep(4,i=>line(36,21+27*i,102,62)+pearl(36,21+27*i))+line(102,62,171,62)+pearl(171,62,4)+rep(5,i=>dot(102,62,24+i*4,C,1-i*.18,true))+dot(102,62,23,'#141623')+label(102,69,'Σ',C,22),
 ()=>rep(9,i=>line(33+i*14,24,61+i*14,101,C,.78)+line(33+i*3.5,24+i*9.625,145+i*3.5,24+i*9.625,C,.73))+pearl(33,24)+pearl(173,101)+pearl(103,62.5),
 ()=>rep(5,i=>rep(5,j=>line(31+i*36,29,31+j*36,98,C,.15+.7*Math.abs(Math.sin(i*12+j)),.5+(i+j)%3*.5)))+rep(5,i=>pearl(31+i*36,29,5)+pearl(31+i*36,98,5))][i](),tools[i],'plate')
}
export function dial(p){
 const a=-Math.PI/2
 return svg(160,160,dot(80,80,74,C,.32,true)+dot(80,80,59,C,.3,true)+
 rep(100,i=>{let angle=a+i*tau/100;return line(...polar(80,80,i%5?63:60,angle),...polar(80,80,70,angle),i<p*100?C:'#85859f',i<p*100?1:.53,i%5?1.12:1.55)})+
 dot(80,80,52,C,.2,true,4)+curve(150,t=>polar(80,80,52,a+t*tau*p),C,1,4)+pearl(...polar(80,80,52,a+p*tau),3.3,'#e1dbff')+
 rep(4,i=>spark(...polar(80,80,74,i*tau/4),4)),'','dial')
}
