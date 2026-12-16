export const tau=2*Math.PI, polar=(x,y,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)],clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export function random(seed=42){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export const sigmoid=x=>1/(1+Math.exp(-x)),acts={sigmoid,ReLU:x=>Math.max(0,x),tanh:Math.tanh}
export const softmax=xs=>{const m=Math.max(...xs),e=xs.map(x=>Math.exp(x-m)),s=e.reduce((a,b)=>a+b);return e.map(x=>x/s)}
