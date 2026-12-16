// Miniatures in the same coordinate system as the worked examples.
const stroke=(d,color='currentColor',width=1)=>`<path d="${d}" stroke="${color}" stroke-width="${width}"/>`
const text=(x,y,v,color='currentColor')=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle">${v}</text>`
const dot=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="3" stroke="${c}" fill="var(--raised)"/>`
const a='var(--accent)',b='var(--copper)',grid='var(--edge)'
function triangle(){
 const ticks=Array.from({length:5},(_,i)=>`M${112+i*24} 112v7 M108 ${114-i*24}h7`).join('')
 return stroke('M95 114H240M112 125V10'+ticks)+
  stroke('M184 18V114H112M176 114v-8h8',a,1.35)+
  stroke('M112 114L184 18M177 22l7 -4 -2 8',b,1.8)+
  stroke('M136 114A24 24 0 0 0 126.4 94.8',grid)+
  dot(112,114,a)+text(147,131,'3')+text(197,70,'4')+text(135,62,'5',b)+text(216,22,'(3, 4)')
}
function graph(id){
 const square=['parabola','derivative','tangent','descent','slope','square'].includes(id)
 const fn=id==='relu'?x=>Math.max(0,x):id==='sigmoid'?x=>1/(1+Math.exp(-x)):Math.tanh
 const sx=square?50:34,sy=square?24:id==='relu'?24:46,base=square?112:76
 const X=x=>160+x*sx,Y=y=>base-y*sy
 const p=(x,y)=>X(x)+' '+Y(y)
 const ticks=Array.from({length:9},(_,i)=>i-4).filter(n=>Math.abs(n)<=(square?2:4)).map(n=>'M'+X(n)+' '+(base-3)+'v6').join('')
 let s=stroke('M12 '+base+'H308M160 10V130'+ticks)+text(307,base-8,'x')+text(150,base+16,0)
 const limit=square?2:id==='relu'?2.5:4
 const curve=square?'M60 16 Q160 208 260 16':Array.from({length:261},(_,i)=>{const x=-4+(limit+4)*i/260;return (i?'L':'M')+p(x,fn(x))}).join('')
 s+=text(X(1),base+16,1)+text(148,Y(1)+4,1)+stroke('M155 '+Y(1)+'h10')
 if(square){
  if(id!=='parabola'&&id!=='square')s+=stroke('M'+p(-.35,-1.7)+'L'+p(2.4,3.8),b,1.25)
  s+=stroke('M'+p(0,1)+'H210V112',grid)+text(250,91,'(1, 1)')
 }else if(id!=='relu')s+=`<g stroke-dasharray="3 5">${stroke('M20 30H300'+(id==='tanh'?'M20 122H300':''),grid)}</g>`
 return s+stroke(curve,a,2)+(square?dot(210,88,b):dot(160,Y(fn(0)),b))
}
function matrix(){
 let s=stroke('M84 23H74V97H84M236 23H246V97H236')
 for(let i=0;i<6;i++)s+=text(108+i%3*52,46+Math.floor(i/3)*40,i+1,i<3?a:b)
 return s+text(160,124,'2 строки × 3 столбца')
}
const images={
 norm:['Вектор (3, 4) имеет длину 5',triangle],leg:['Катеты 3 и 4',triangle],hypotenuse:['Гипотенуза равна 5',triangle],triangle:['Прямоугольный треугольник со сторонами 3, 4, 5',triangle],
 matrix:['Матрица из двух строк по три элемента',matrix],
 tangent:['Касательная к параболе в точке (1, 1)',graph],derivative:['Производная квадрата в точке 1 равна 2',graph],
 parabola:['График квадрата числа',graph],relu:['График ReLU',graph],sigmoid:['Сигмоида проходит через точку (0, 0.5)',graph],tanh:['График гиперболического тангенса',graph]
}
export function illustration(id){
 const image=images[id]
 if(!image)return ''
 return `<svg class="gl-fig" role="img" aria-label="${image[0]}" viewBox="0 0 320 140" fill="none" stroke-linecap="round" stroke-linejoin="round">${image[1](id)}</svg>`
}
