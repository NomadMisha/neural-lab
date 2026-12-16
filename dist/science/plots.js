import {line,curve,rep,dot,svg,label,pearl} from './plates.js'
import {acts,softmax,sigmoid,polar,tau} from './math.js'
const A='#beafff',B='#ffbd91',M='#89e1ca',T='#a5a9c3',W='#eeeefa'
const n=x=>Math.abs(x)<.0005?'0':Number(x.toFixed(3)).toLocaleString('ru')
const form=(txt,body)=>({txt,body:svg(640,400,body,txt)})
const grid=(x,y,w,h,dx,dy)=>rep(dx+1,i=>line(x+i*w/dx,y,x+i*w/dx,y+h,T,.19,.8,'3 4'))+rep(dy+1,i=>line(x,y+i*h/dy,x+w,y+i*h/dy,T,.19,.8,'3 4'))
function arrow(x,y,u,v,c){
 if(Math.hypot(u-x,v-y)<1)return dot(x,y,3,c)
 return line(x,y,u,v,c,1,2.3)+`<path d="M0 0l-15 5 3-5-3-5Z" fill="${c}" transform="translate(${u} ${v}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})"/>`
}
export function activation({x,fn}){
 let F=acts[fn],top=fn==='ReLU'?6:1,bottom=-1
 const X=x=>320+x*44,Y=y=>352-(y-bottom)*305/(top-bottom)
 let path=t=>[X(t*12-6),Y(F(t*12-6))],u=X(x),v=Y(F(x))
 return form(fn+'('+n(x)+') = '+n(F(x)),grid(56,47,528,305,12,fn==='ReLU'?7:4)+line(46,Y(0),598,Y(0),T,.8)+line(320,30,320,362,T,.8)+
 rep(7,i=>label(X(2*i-6),380,2*i-6,T,14))+label(608,Y(0)+5,'x',T,16)+label(320,20,'f(x)',T,15)+rep(fn==='ReLU'?8:5,i=>{let a=fn==='ReLU'?i-1:(i-2)/2;return label(34,Y(a)+5,n(a),T,14)})+
 rep(109,i=>{const [a,b]=path(i/108);return line(a,b,a,Y(0),A,.23)})+
 curve(180,path,A,.15,9)+curve(180,path,A,1,2.4)+line(u,Y(0),u,v,B,1,1.4,'5 4')+line(u,v,320,v,B,1,1.4,'5 4')+pearl(u,v,5.2,B))
}
export function descent({lr,steps,start}){
 // L(x,y) = (x² + y²) / 2. Orthographic affine projection of the surface.
 const P=(x,y)=>[320+78*x-61*y,314-28*(x*x+y*y)+14*x+18*y]
 let r=start*(1-lr)**steps
 const pt=t=>P(t,t*.45)
 return form('x = '+n(r)+'    y = '+n(r*.45)+'    L = '+n((r*r+(r*.45)**2)/2),
 line(320,18,320,360,T,.7,1,'2 5')+label(340,26,'L',T,17)+
 rep(33,i=>{const a=i/8-2,w=i%4?.7:1.25;return curve(64,t=>P(t*4-2,a),B,i%4?.42:.86,w)+curve(64,t=>P(a,t*4-2),B,i%4?.42:.86,w)})+
 line(...P(2,0),514,272,W,.72,1,'3 3')+label(524,283,'x',W,17)+line(...P(0,2),154,277,W,.72,1,'3 3')+label(142,287,'y',W,17)+
 rep(steps,i=>{let t=start*(1-lr)**i;return line(...pt(t),...pt(t*(1-lr)),W,1,1.6,'4 3')+dot(...pt(t),3,W)})+
 pearl(...pt(r),6,M)+label(320,383,'L = (x² + y²) / 2',T,16))
}
function plane(scale){
 const step=160/scale,pt=(x,y)=>[320+step*x,197-step*y]
 const ticks=Math.max(1,Math.ceil(scale/4))
 const axis=grid(320-scale*step,37,2*scale*step,320,2*scale,2*scale)+
 line(...pt(-scale,0),...pt(scale,0),T,.87,1.2)+line(...pt(0,-scale),...pt(0,scale),T,.87,1.2)+
 rep(2*scale+1,i=>{let v=i-scale;return v%ticks?'':label(...[pt(v,0)[0],378],v,T,14)+label(137,pt(0,v)[1]+5,v,T,14)})+label(501,202,'x',T,17)+label(320,22,'y',T,17)
 return {pt,axis}
}
export function vectors({ax,ay,bx,by}){
 const x=ax+bx,y=ay+by,{pt,axis}=plane(6)
 return form('a + b = ('+x+', '+y+')     a · b = '+(ax*bx+ay*by),axis+
 line(...pt(ax,ay),...pt(x,y),B,.84,1.3,'4 5')+line(...pt(bx,by),...pt(x,y),A,.84,1.3,'4 5')+
 [[x,y,M,'a + b'],[ax,ay,A,'a'],[bx,by,B,'b']].map(([u,v,c,t],i)=>arrow(320,197,...pt(u,v),c)+label(551,156+i*38,t,c,18)).join('')+pearl(320,197,3,W))
}
export function matrix({a,b,c,d}){
 const {pt,axis}=plane(4),map=(x,y)=>pt(a*x+b*y,c*x+d*y)
 return form('A = [ ['+n(a)+'  '+n(b)+']  ['+n(c)+'  '+n(d)+'] ]     det A = '+n(a*d-b*c),axis+
 rep(9,i=>{let p=i/4-1;return line(...map(p,-1),...map(p,1),A,.59,1.15)+line(...map(-1,p),...map(1,p),M,.59,1.15)})+
 arrow(320,197,...map(1,0),A)+arrow(320,197,...map(0,1),M)+label(550,178,'A e₁',A,17)+label(550,218,'A e₂',M,17))
}
export function neuron({x1,x2,w1,w2,b}){
 let z=x1*w1+x2*w2+b
 return form('z = '+n(z)+'     σ(z) = '+n(sigmoid(z)),
 [[x1,w1,102],[x2,w2,298]].map(([x,w,y],i)=>line(100,y,313,200,A,.9,1+Math.abs(w)*2)+dot(100,y,28,'#26253e')+dot(100,y,28,A,1,true)+label(100,y+5,n(x),W,17)+label(100,y-43,'x'+'₁₂'[i],A,17)+label(200,i?286:122,'w'+'₁₂'[i]+' = '+n(w),A,15)).join('')+
 line(313,72,313,200,B,.95,1.4,'4 4')+label(313,56,'b = '+n(b),B,17)+line(313,200,540,200,M,.88,1.8)+
 rep(5,i=>dot(313,200,44+i*6,A,.95-.18*i,true))+dot(313,200,43,'#24243a')+label(313,210,'Σ',W,32)+
 dot(437,200,27,'#202b32')+dot(437,200,27,M,1,true)+label(437,207,'σ',M,22)+pearl(540,200,6,M)+label(540,239,n(sigmoid(z)),M,19)+label(320,375,'z = x₁w₁ + x₂w₂ + b',T,17))
}
export function attention({q,k1,k2,k3}){
 const keys=[k1,k2,k3],weights=softmax(keys.map(k=>q*k))
 return form('softmax(qKᵀ) = [ '+weights.map(n).join('   ')+' ]',label(320,42,'Запрос q = '+n(q),W,17)+
 rep(3,i=>{const x=135+185*i,w=weights[i];return line(320,101,x,282,A,.18+w*.82,1+w*12)+dot(x,282,33,'#29263f')+dot(x,282,33,A,.9,true,1.6)+label(x,288,n(keys[i]),W,19)+label(x,346,'Ключ '+(i+1),T,16)+label(x,376,n(w*100)+' %',B,18)})+
 dot(320,101,28,'#293c41')+dot(320,101,28,M,1,true)+label(320,108,'q',M,20))
}
export const plots=[activation,descent,vectors,neuron,matrix,attention]
