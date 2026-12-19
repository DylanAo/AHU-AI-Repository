const chapters=['','凸集','凸函数','三维上图集','下水平集','凸集性质','仿射矩阵','梯度与海森矩阵','范数与对偶范数','共轭函数','可行域与投影','拉格朗日对偶','KKT条件','软间隔SVM']
const number=i=>String(i).padStart(2,'0')
const chapter=i=>chapters[i]?number(i)+'-'+chapters[i]+'.html':'复习导航.html'
const $=id=>document.getElementById(id)
const blue='#2058cf',teal='#008578',orange='#e6651c',red='#cb4021',gray='#627994',ink='#172f4c',purple='#8253c6'
const fmt=(v,d=2)=>Number(v.toFixed(d)).toFixed(d)
const short=v=>typeof v==='number'?String(+v.toFixed(2)):v
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
function matrix(rows){
 return '<span class="matrix" style="--cols:'+rows[0].length+'">'+rows.flat().map(n=>'<i>'+short(n)+'</i>').join('')+'</span>'
}
function graph(canvas){
 const c=canvas.getContext('2d')
 let W,H,x0,y0,sx,sy,box
 const X=x=>x0+x*sx,Y=y=>y0-y*sy
 function resize(){
  W=canvas.clientWidth;H=canvas.clientHeight
  if(!W||!H)return false
  const d=window.devicePixelRatio||1,w=Math.round(W*d),h=Math.round(H*d)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);c.lineJoin='round';c.lineCap='round'
  return true
 }
 function line(ps,color=blue,width=2,dash=[],fill=''){
  c.save();c.beginPath();c.rect(...box);c.clip()
  c.beginPath();for(const [x,y] of ps)c.lineTo(X(x),Y(y))
  if(fill){c.fillStyle=fill;c.fill()}
  if(width){c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke()}
  c.restore()
 }
 function text([x,y],str,color=ink,size=13,dx=0,dy=0){
  c.font=(size<=11?'400 ':'600 ')+size+'px "Microsoft YaHei",sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  const half=c.measureText(str).width/2+3
  const a=clamp(X(x)+dx,half,W-half),b=clamp(Y(y)+dy,size/2+3,H-size/2-3)
  c.strokeStyle='#f8fbff';c.lineWidth=4;c.strokeText(str,a,b)
  c.fillStyle=color;c.fillText(str,a,b)
 }
 function dot(p,color,label='',radius=6,dx=0,dy=-17){
  c.beginPath();c.arc(X(p[0]),Y(p[1]),radius,0,2*Math.PI);c.fillStyle=color;c.fill()
  c.lineWidth=2;c.strokeStyle='#fff';c.stroke()
  if(label)text(p,label,color,13,dx,dy)
 }
 let held=null,limits
 function axes(l,r,b,t,{equal=false,x='x',y='y'}={}){
  if(held){
   if(equal)[l,r,b,t]=held
   else [l,r]=held
  }
  limits=[l,r,b,t]
  sx=(W-62)/(r-l);sy=(H-54)/(t-b)
  if(equal)sx=sy=Math.min(sx,sy)
  x0=W/2-(l+r)*sx/2;y0=H/2+(t+b)*sy/2
  box=[X(l),Y(t),(r-l)*sx,(t-b)*sy]
  const ox=clamp(0,l,r),oy=clamp(0,b,t)
  function ticks(lo,hi,scale,plot){
   const rough=43/scale,pow=10**Math.floor(Math.log10(rough))
   const step=[1,2,2.5,5,10].find(v=>v*pow>=rough)*pow
   for(let n=Math.ceil(lo/step);n<=hi/step;n++)if(n)plot(+(n*step).toPrecision(6))
  }
  ticks(l,r,sx,u=>{line([[u,b],[u,t]],'#dbe6f3',1);text([u,oy],u,gray,11,0,14)})
  ticks(b,t,sy,v=>{line([[l,v],[r,v]],'#dbe6f3',1);text([ox,v],v,gray,11,-16,0)})
  line([[l,oy],[r,oy]],'#879db9',1.25);line([[ox,b],[ox,t]],'#879db9',1.25)
  text([r,oy],x,gray,13,15,0);text([ox,t],y,gray,13,0,-14)
 }
 return {resize,axes,line,text,dot,hold:on=>held=on?limits:null,point:e=>[(e.offsetX-x0)/sx,(y0-e.offsetY)/sy]}
}
function lab(spec){
 const {id,title,intro,hint,params,presets,quiz}=spec
 document.title=chapters[id]+' · 凸优化实验室'
 document.body.insertAdjacentHTML('afterbegin',`<main>
 <header><a class="brand" href="复习导航.html">凸优化实验室</a>
 <nav><a href="复习导航.html">全部实验</a><select id="jump" aria-label="切换实验"></select><a href="${chapter(id+1)}">${id===13?'回目录':'下一页 →'}</a></nav></header>
 <h1><span>${number(id)}</span>${title}</h1><p>${intro}</p>
 <div id="challenge"><button class="primary" id="start">开始挑战</button><div><b>动手挑战　</b><span id="goal"></span><div id="progress" aria-live="polite"></div></div></div>
 <article><section>
 <div class="figure"><div class="bar" id="presets"></div><canvas id="plot" aria-label="${chapters[id]}交互图"></canvas><div id="hint">${hint}</div></div>
 <div id="stats"></div></section>
 <aside><div class="row"><h2>调整参数</h2><button id="reset">↺ 恢复初始值</button></div>
 <div id="formula"></div><div class="controls" id="fields"></div>
 <div class="bar" id="tools"><select id="sweep" aria-label="自动扫描的参数"></select><button id="play">▶ 扫描参数</button></div>
 <div id="note"></div></aside></article>
 <div class="review"><h2><span>随堂自测</span>${quiz[0]}</h2><div class="bar" id="answers"></div><p id="feedback" aria-live="polite"></p>
 <details><summary>展开推导与解题步骤</summary><div id="work"></div></details></div>
 <footer><a href="${chapter(id-1)}">← ${chapters[id-1]}</a><span>${spec.source||'拖动滑块或输入数字，观察图形与计算结果。'}</span><a href="${chapter(id+1)}">${chapters[id+1]||'复习导航'} →</a></footer></main>`)
 chapters.forEach((n,i)=>{if(i)$('jump').add(new Option(number(i)+'  '+n,i,false,id===i))})
 $('jump').onchange=e=>location.href=chapter(+e.target.value)
 const canvas=$('plot'),g=graph(canvas),p={},fields={}
 let raf=0
 function stop(){cancelAnimationFrame(raf);raf=0;$('play').textContent='▶ 扫描参数'}
 function apply(obj){
  for(const [key,v] of Object.entries(obj)){
   const {range}=fields[key]
   range.value=v;p[key]=+range.value
  }
  paint()
 }
 function paint(){
  if(!g.resize())return
  const state=spec.draw(p,g)
  for(const key in fields){
   const {label,out,range,opt,format}=fields[key]
   const hide=state.hidden?.includes(key)||false
   label.hidden=opt.hidden=opt.disabled=hide
   range.value=p[key]
   if(format)out.textContent=format(p[key])
   else if(document.activeElement!==out)out.value=p[key]
  }
  if($('sweep').selectedOptions[0]?.disabled)$('sweep').value=Object.keys(fields).find(key=>!fields[key].label.hidden)
  $('formula').innerHTML=state.formula
  $('stats').innerHTML=state.stats.map(([key,value])=>'<div><span>'+key+'</span><b>'+value+'</b></div>').join('')
  $('note').innerHTML=state.note;$('note').classList.toggle('warn',!!state.warn)
  $('work').innerHTML=state.work
  $('hint').textContent=state.hint||hint
  if(challenge){
   const feedback=check(p)
   $('challenge').classList.toggle('passed',!feedback)
   $('progress').textContent=feedback||'挑战通过！再改一个参数，看看哪条条件先失效。'
  }
  let active=-1,count=0
  presets.forEach(([,v],i)=>{
   const keys=Object.keys(v)
   if(keys.length>count&&keys.every(key=>p[key]===v[key])){active=i;count=keys.length}
  })
  Array.from($('presets').children).forEach((btn,i)=>btn.setAttribute('aria-pressed',active===i))
 }
 for(const [key,name,min,max,step,initial,format] of params){
  const label=document.createElement('label')
  label.innerHTML='<span>'+name+'</span><input type="range">'+(format?'<output></output>':'<input type="number">')
  const range=label.children[1],out=label.children[2]
  for(const el of label.querySelectorAll('input')){
   Object.assign(el,{min,max,step,value:initial})
   el.setAttribute('aria-label',name+(el===out?'数值':''))
   el.oninput=()=>{stop();if(el.value!=='')apply({[key]:+el.value})}
  }
  out.onblur=()=>{if(!format)out.value=p[key]}
  out.onkeydown=e=>{if(e.key==='Enter')out.blur()}
  const opt=new Option(name,key);$('sweep').add(opt);$('fields').append(label)
  fields[key]={label,out,range,opt,format};p[key]=initial
 }
 const defaults={...p}
 const [goal,setup,check]=spec.challenge
 $('goal').textContent=goal
 let challenge=false
 function toggle(active){
  challenge=active
  $('start').textContent=active?'结束挑战':'开始挑战'
  $('challenge').classList.remove('passed')
  $('progress').textContent=''
 }
 $('start').onclick=()=>{
  stop();toggle(!challenge)
  if(challenge)apply({...defaults,...setup})
 }
 $('reset').onclick=()=>{stop();toggle(false);apply(defaults)}
 for(const [name,v] of presets){
  const btn=document.createElement('button');btn.textContent=name
  btn.onclick=()=>{stop();if(Object.keys(v).length!==1||!('mode' in v))toggle(false);apply(v)};$('presets').append(btn)
 }
 $('sweep').onchange=stop
 $('play').onclick=()=>{
  if(raf){stop();return}
  const key=$('sweep').value,{range}=fields[key],start=performance.now()
  $('play').textContent='暂停扫描'
  function tick(now){
   const u=clamp((now-start)/7200,0,1)
   apply({[key]:+range.min+u*(range.max-range.min)})
   if(u<1)raf=requestAnimationFrame(tick);else stop()
  }
  raf=requestAnimationFrame(tick)
 }
 if(spec.drag){
  canvas.classList.add('interactive')
  canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);g.hold(true);apply(spec.drag(p,g.point(e)))}
  canvas.onlostpointercapture=()=>{g.hold(false);paint()}
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))apply(spec.drag(p,g.point(e)))}
 }
 quiz[1].forEach((answer,i)=>{
  const btn=document.createElement('button');btn.textContent=answer
  btn.onclick=()=>{
   for(const b of $('answers').children)b.className=''
   const ok=i===quiz[2];btn.className=ok?'right':'wrong'
   $('feedback').style.color=ok?teal:red
   $('feedback').innerHTML=(ok?'正确。':'再想一想。')+quiz[3]
  }
  $('answers').append(btn)
 })
 new ResizeObserver(paint).observe(canvas)
 window.addEventListener('pageshow',paint);window.addEventListener('resize',paint)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else paint()})
 paint()
}
