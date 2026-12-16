// Deliberately small, isolated interpreter for beginner exercises.
// No eval, host bindings, dynamic property access, network or file system.
const fail=m=>{throw Error(m)}
const limit=x=>{
 if(typeof x==='string'&&x.length>16000||Array.isArray(x)&&x.length>2000)fail('Слишком длинное значение')
 if(typeof x==='number'&&!Number.isFinite(x))fail('Число вне диапазона')
 return x
}
function repr(x,quote=false,work={count:0}){
 if(++work.count>6000)fail('Слишком сложный вывод')
 if(Array.isArray(x))return limit('['+x.map(v=>repr(v,true,work)).join(', ')+']')
 if(typeof x==='boolean')return x?'True':'False'
 if(x==null)return 'None'
 return quote&&typeof x==='string'?"'"+x+"'":String(x)
}
const number=x=>typeof x==='number'?x:fail('Ожидалось число')
const truth=x=>Array.isArray(x)?x.length>0:!!x
const priority={'or':1,'and':2,'==':3,'!=':3,'>':3,'<':3,'>=':3,'<=':3,'+':4,'-':4,'*':5,'/':5,'//':5,'%':5,'**':7}
function binary(a,op,b){
 if(op==='and')return truth(a)?b:a
 if(op==='or')return truth(a)?a:b
 if(op==='==')return a===b
 if(op==='!=')return a!==b
 if(op==='>')return a>b
 if(op==='<')return a<b
 if(op==='>=')return a>=b
 if(op==='<=')return a<=b
 if(op==='+'&&typeof a==='string'&&typeof b==='string')return a+b
 if(op==='+'&&Array.isArray(a)&&Array.isArray(b))return a.concat(b)
 if(op==='*'&&typeof a==='string'&&Number.isInteger(b)&&Math.abs(b)<=16000&&a.length*b<=16000)return a.repeat(Math.max(0,b))
 number(a);number(b)
 if(['/','//','%'].includes(op)&&!b)fail('Деление на ноль')
 return {'+':()=>a+b,'-':()=>a-b,'*':()=>a*b,'/':()=>a/b,'**':()=>a**b,'//':()=>Math.floor(a/b),'%':()=>a-b*Math.floor(a/b)}[op]()
}
function range(...a){
 if(a.length<1||a.length>3||!a.every(Number.isInteger))fail('range принимает от 1 до 3 целых чисел')
 let [start,end,step=1]=a
 if(a.length===1){start=0;end=a[0]}
 if(!step)fail('Нулевой шаг range')
 const n=Math.max(0,Math.ceil((end-start)/step))
 if(n>2000)fail('Слишком длинный диапазон')
 return Array.from({length:n},(_,i)=>start+i*step)
}
const list=x=>Array.isArray(x)||typeof x==='string'?[...x]:fail('Нужна последовательность')
function tokenize(src){
 const tokens=[],re=/\s+|#[^\n]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+|[\p{L}_][\p{L}\d_]*|\*\*|\/\/|==|!=|<=|>=|[()+*/%,.\[\]\-<>]/uy
 for(let i=0;i<src.length;){
  re.lastIndex=i
  const m=re.exec(src)
  if(!m)fail('Неизвестный символ «'+src[i]+'»')
  if(m[0][0]==='#')break
  if(m[0].trim())tokens.push(m[0])
  i=re.lastIndex
 }
 return tokens
}
export function runPython(src){
 let line=1,cost=0,out='',count=0
 const tick=()=>{if(++cost>18000)fail('Слишком много шагов')}
 const fun=Object.assign(Object.create(null),{
  print:(...args)=>{out=limit(out+args.map(x=>repr(x)).join(' ')+'\n');count++;return null},
  abs:x=>Math.abs(number(x)),round:(x,k=0)=>{const u=x*10**k,f=Math.floor(u);return (u-f===.5?f+Math.abs(f%2):Math.round(u))/10**k},
  int:x=>Math.trunc(Number(x)),float:x=>Number(x),str:repr,len:x=>list(x).length,range,list,
  sum:x=>list(x).reduce((a,v)=>a+number(v),0),min:(...xs)=>Math.min(...(xs.length===1?list(xs[0]):xs)),max:(...xs)=>Math.max(...(xs.length===1?list(xs[0]):xs))
 })
 const env=Object.assign(Object.create(null),{True:true,False:false,None:null})
 function read(src,scope){
  const toks=tokenize(src)
  let pos=0
  const now=()=>toks[pos],eat=t=>toks[pos]===t?(pos++,true):false
  const need=t=>{if(!eat(t))fail('Ожидался символ '+t)}
  function many(end){
   let args=[]
   while(!eat(end)){
    args.push(expr())
    if(!eat(',')){need(end);break}
   }
   return args
  }
  function expr(min=1){
   tick()
   const t=toks[pos++]
   let v
   if(t===undefined)fail('Не хватает выражения')
   if(t==='('){v=expr();need(')')}
   else if(t==='[')v=many(']')
   else if(t==='-')v=-number(expr(6))
   else if(t==='+')v=number(expr(6))
   else if(t==='not')v=!truth(expr(3))
   else if(/^['"]/.test(t))v=t.slice(1,-1).replace(/\\(n|t|'|"|\\)/g,(_,x)=>x==='n'?'\n':x==='t'?'\t':x)
   else if(!Number.isNaN(Number(t)))v=limit(Number(t))
   else if(eat('(')){
    if(!Object.hasOwn(fun,t))fail('Функция «'+t+'» не определена в песочнице')
    v=limit(fun[t](...many(')')))
   }else if(t in scope)v=scope[t]
   else fail('Имя «'+t+'» не определено')
   while(eat('[')){
    let idx=expr();need(']')
    if(!Number.isInteger(idx)||!(Array.isArray(v)||typeof v==='string'))fail('Проверьте индекс')
    v=v.at(idx);if(v===undefined)fail('Индекс вне диапазона')
   }
   while(Object.hasOwn(priority,now())&&priority[now()]>=min){
    const op=toks[pos++]
    v=limit(binary(v,op,expr(priority[op]+(op==='**'?0:1))))
   }
   return limit(v)
  }
  const ans=expr()
  if(pos<toks.length)fail('Проверьте выражение рядом с «'+toks[pos]+'»')
  return ans
 }
 try{
  if(src.length>16000)fail('Допустимо до 16 000 символов')
  const block=[],parents=[{body:block,indent:0}]
  for(const [i,str] of src.replace(/\t/g,'    ').split('\n').entries()){
   line=i+1
   let text=str.trim(),indent=str.length-str.trimStart().length
   if(!text||text.startsWith('#'))continue
   while(parents.length>1&&indent<parents.at(-1).indent)parents.pop()
   if(parents.at(-1).indent<indent){
    const parent=parents.at(-1).body.at(-1)
    if(!parent?.text.endsWith(':')||parent.body.length)fail('Неожиданный отступ')
    parents.push({body:parent.body,indent})
   }
   parents.at(-1).body.push({line,text,body:[]})
  }
  function execute(nodes,vars,depth=0){
   if(depth>32)fail('Слишком много вложенных блоков')
   for(let i=0;i<nodes.length;i++){
    tick()
    const node=nodes[i],{body,text}=node
    line=node.line
    let m
    if(text.endsWith(':')&&!body.length)fail('Нужен блок с отступом')
    if(m=text.match(/^for\s+([\p{L}_]\w*)\s+in\s+(.+):$/u)){
     for(const v of list(read(m[2],vars))){vars[m[1]]=v;const r=execute(body,vars,depth+1);if(r)return r}
    }else if(m=text.match(/^if\s+(.+):$/)){
     const yes=truth(read(m[1],vars)),alt=nodes[i+1]?.text==='else:'?nodes[++i].body:[]
     const r=execute(yes?body:alt,vars,depth+1);if(r)return r
    }else if(m=text.match(/^def\s+(\w+)\(([^)]*)\)\s*:$/)){
     const args=m[2].split(',').map(t=>t.trim()).filter(Boolean)
     let level=depth
     fun[m[1]]=(...values)=>{
      if(values.length!==args.length)fail('Проверьте число аргументов')
      const local=Object.create(vars)
      args.forEach((k,j)=>local[k]=values[j])
      if(++level>32)fail('Слишком глубокая рекурсия')
      const ret=execute(body,local,level)?.value??null
      level--;return ret
     }
    }else if(m=text.match(/^return\s+(.+)/))return {value:read(m[1],vars)}
    else if(m=text.match(/^([\p{L}_][\p{L}\d_]*)\s*([+\-*/]?)=(?!=)(.+)/u)){
     const v=read(m[3],vars);vars[m[1]]=m[2]?limit(binary(vars[m[1]],m[2],v)):v
    }else read(text,vars)
   }
  }
  execute(block,env)
  return {out:out.trimEnd(),count}
 }catch(e){return {out:out.trimEnd(),error:'Строка '+line+' · '+e.message}}
}
