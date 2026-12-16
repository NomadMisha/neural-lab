import {toast} from './ui/kit.js'
export const demoMode=new URLSearchParams(location.search).get('demo')==='1'
const key=demoMode?'neural-lab.demo.v1':'neural-lab.v1'
const demoInitial={
 name:'Михаил',accent:'iris',annotations:true,motion:true,contrast:false,rail:true,seen:false,
 done:Array.from({length:15},(_,i)=>i),current:15,bookmarks:[],practiced:[0,1,2],solved:[],
 notes:[{id:'one',title:'Влияние скорости обучения',kind:'Гипотеза',body:'При большом шаге градиентного спуска ошибка может колебаться.\n\nПлан проверки\nСравнить две сети с одинаковой инициализацией. В первой взять шаг 0,03, во второй — 0,3. Сравнить кривые потерь после 100 эпох.',time:Date.now()-9600000,demo:true},
 {id:'two',title:'Геометрия скрытых слоёв',kind:'Наблюдение',body:'Прямой на плоскости недостаточно, чтобы разделить два вложенных кольца. После нелинейного преобразования можно искать границу в новом пространстве признаков.',time:Date.now()-2*86400000,demo:true}],
 models:[],runs:[],sets:[],code:{},seeded:false
}
const initial=demoMode?demoInitial:{...demoInitial,name:'Ученик',done:[],current:0,practiced:[],notes:[],seeded:true}
let cached=null
try{cached=JSON.parse(localStorage.getItem(key))}catch{}
export const state={...initial,...cached}
export function save(){
 try{localStorage.setItem(key,JSON.stringify(state));return true}
 catch{toast('Хранилище недоступно. Изменения останутся в этой вкладке.');return false}
}
export function prefs(){
 const root=document.documentElement
 root.dataset.accent=state.accent
 for(let [cls,v] of [['still',!state.motion],['contrast',state.contrast],['compact',!state.rail]])root.classList.toggle(cls,v)
}
