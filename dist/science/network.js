import {tau,random,sigmoid,acts} from './math.js'
// Two-dimensional data, binary target in the last column. Unmodified coordinates for export.
export function examples(){
 return ['Два полумесяца','Вложенные кольца','Исключающее ИЛИ'].map((name,k)=>{
  const rand=random(243+k)
  const rows=Array.from({length:200},(_,i)=>{
   const j=i%2,t=rand()*Math.PI,noise=()=>.21*(rand()-.5)
   let x,y
   if(k===0){x=j?1-Math.cos(t):Math.cos(t);y=j?.5-Math.sin(t):Math.sin(t)}
   if(k===1){const r=j?1:.44;x=r*Math.cos(t*2);y=r*Math.sin(t*2)}
   if(k===2){const sign=rand()>.5?1:-1;x=sign*(.16+.82*rand());y=(j?-1:1)*sign*(.16+.82*rand())}
   return [+((x+noise()).toFixed(5)),+((y+noise()).toFixed(5)),j]
  })
  return {id:['moons','rings','xor'][k],name,rows,demo:true}
 })
}
export function parseCSV(raw){
 const lines=raw.replace(/^\uFEFF/,'').trim().split(/\r?\n/).filter(s=>s.trim())
 if(!lines.length)throw Error('Файл пуст.')
 const sep=lines[0].includes(';')?';':','
 const rows=lines.map(l=>l.split(sep).map(w=>w.trim().replace(/^"|"$/g,'').trim()))
 if(rows[0].length===3&&rows[0].every(w=>/[a-zа-яё]/i.test(w)&&!Number.isFinite(+w)))rows.shift()
 if(rows.length<10||rows.length>1000)throw Error('Нужно от 10 до 1000 строк с данными.')
 const values=rows.map((row,i)=>{
  let nums=row.map(v=>Number(v.replace(',','.')))
  if(row.length!==3||row.some(w=>!w)||nums.some(x=>!Number.isFinite(x)||Math.abs(x)>1e6)||![0,1].includes(nums[2]))
   throw Error('Проверьте строку данных '+(i+1)+'. Нужны два числа до 10⁶ по модулю и класс 0 или 1.')
  return nums
 })
 if([0,1].some(k=>values.filter(r=>r[2]===k).length<2))throw Error('Нужно хотя бы два объекта каждого класса.')
 return values
}
export function split(rows){
 const rand=random(713),train=[],test=[]
 for(let k=0;k<2;k++){
  const group=rows.filter(r=>r[2]===k)
  for(let i=group.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[group[i],group[j]]=[group[j],group[i]]}
  const size=Math.max(1,Math.round(group.length*.2))
  train.push(...group.slice(size));test.push(...group.slice(0,size))
 }
 const avg=[0,1].map(k=>train.reduce((s,r)=>s+r[k],0)/train.length)
 const sd=avg.map((a,i)=>Math.sqrt(train.reduce((s,r)=>s+(r[i]-a)**2,0)/train.length)||1)
 return {train,test,avg,sd}
}
export const normalize=(r,m)=>[(r[0]-m.avg[0])/m.sd[0],(r[1]-m.avg[1])/m.sd[1]]
export const sizes=c=>[2,...c.hidden,1]
export const parameters=c=>sizes(c).slice(1).reduce((s,k,i)=>s+k*(sizes(c)[i]+1),0)
export function network(c,stats){
 const rand=random(272),a=sizes(c)
 const weights=a.slice(1).map((k,i)=>Array.from({length:k},()=>Array.from({length:a[i]+1},(_,j)=>j===a[i]?0:(2*rand()-1)*Math.sqrt(6/(a[i]+k)))))
 return {fn:c.fn,weights,avg:stats.avg,sd:stats.sd}
}
function forward(m,x){
 const layers=[x]
 for(let i=0;i<m.weights.length;i++){
  const f=i===m.weights.length-1?sigmoid:acts[m.fn],prev=layers[i]
  layers.push(m.weights[i].map(row=>{
   let z=row[prev.length]
   for(let j=0;j<prev.length;j++)z+=prev[j]*row[j]
   return f(z)
  }))
 }
 return layers
}
export const predict=(m,r)=>forward(m,normalize(r,m)).at(-1)[0]
// Batch backpropagation with binary cross-entropy. Last value of each weight row is its bias.
export function epoch(m,train,lr){
 const W=m.weights,G=W.map(layer=>layer.map(row=>row.map(()=>0)))
 for(const r of train){
  const h=forward(m,normalize(r,m))
  let delta=[h.at(-1)[0]-r[2]]
  for(let i=W.length-1;i>=0;i--){
   const prev=h[i],next=Array(prev.length).fill(0)
   for(let j=0;j<delta.length;j++){
    let d=delta[j],row=G[i][j]
    for(let k=0;k<prev.length;k++){row[k]+=d*prev[k];next[k]+=W[i][j][k]*d}
    row[prev.length]+=d
   }
   if(i>0)delta=next.map((v,k)=>v*(m.fn==='tanh'?1-prev[k]**2:Number(prev[k]>0)))
  }
 }
 W.forEach((layer,i)=>layer.forEach((row,j)=>row.forEach((w,k)=>row[k]-=lr*G[i][j][k]/train.length)))
}
export function measure(m,{train,test}){
 const loss=train.reduce((s,r)=>{const y=predict(m,r);return s-Math.log(Math.max(1e-14,r[2]?y:1-y))},0)/train.length
 const acc=test.reduce((s,r)=>s+Number((predict(m,r)>=.5)===!!r[2]),0)/test.length
 return {loss,acc}
}
export function startRun(config,data){
 const dataSplit=split(data.rows),model=network(config,dataSplit)
 let history=[measure(model,dataSplit)]
 return {dataSplit,model,history,step(){epoch(model,dataSplit.train,config.lr);const item=measure(model,dataSplit);history.push(item);return item}}
}
export function seedRuns(datasets){
 return datasets.map((set,i)=>{
  const config={hidden:i?[6,6]:[8,6],fn:'tanh',lr:[.22,.15,.1][i],epochs:[120,100,80][i],set:set.id}
  const job=startRun(config,set)
  for(let j=0;j<config.epochs;j++)job.step()
  return {id:set.id,name:set.name,config,model:job.model,history:job.history,...job.history.at(-1),time:Date.now()-86400000*i-12400000,demo:true}
 })
}
