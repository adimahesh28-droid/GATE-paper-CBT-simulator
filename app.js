'use strict'
const $=id=>document.getElementById(id),app=$('app'),modal=$('modal'),calc=$('calc')
const names=['2019','2026 · Afternoon','2024 · Set 1','2024 · Set 2','2022','2023','2025 · Set 1','2025 · Set 2','2014 · Set 1','2014 · Set 2','2014 · Set 3','2015 · Set 1','2015 · Set 2','2015 · Set 3','2016 · Set 1','2016 · Set 2','2017 · Set 1','2018','2021 · Set 1','2021 · Set 2']
const order=[1,6,7,2,3,5,4,18,19,0,17,16,14,15,11,12,13,8,9,10]
const sections=['General Aptitude','Computer Science'],states=['Not visited','Not answered','Answered','Marked for review','Answered & marked for review']
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const read=(key,fallback)=>JSON.parse(localStorage.getItem('gate.cbt.'+key)||'null')??fallback
function write(key,v){try{localStorage.setItem('gate.cbt.'+key,JSON.stringify(v))}catch(e){alert('Storage unavailable. Export your results before closing.');throw e}}
let historyList=read('results',[]),running=null,draft='',timer,year='',candidate=read('candidate','Candidate')
const marks=i=>i<5||i>=10&&i<35?1:2
const status=(r,i)=>r.review[i]?r.answers[i]?4:3:r.answers[i]?2:r.visited[i]?1:0
const fmt=n=>Number(n.toFixed(2))
const time=s=>[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')
const pic=(id,i,lazy=false)=>`<img class="paper" loading="${lazy?'lazy':'eager'}" alt="Question ${i+1}" src="questions/${id}-${i+1}.jpg">`
function popup(html,wide=false){modal.className=wide?'wide':'';modal.innerHTML=`<button class="push" style="float:right" onclick="modal.close()">Close ×</button>`+html;modal.showModal();modal.scrollTop=0}
// Compare decimal input without rounding long strings onto a range boundary.
function decimalUnits(value){
 const [whole,fraction='']=value.split('.')
 return BigInt((whole||'0')+fraction.padEnd(22,'0'))
}
function matches(type,key,ans){
 if(!ans||key==='MTA')return false
 if(type==='NAT'){
  if(ans.length>22||!/^-?(?:\d+\.?\d*|\.\d+)$/.test(ans))return false
  const number=decimalUnits(ans)
  return key.split('or').some(interval=>{
   const [lo,hi=lo]=interval.split('to')
   return number>=decimalUnits(lo)&&number<=decimalUnits(hi)
  })
 }
 const choice=type==='MSQ'?[...ans].sort().join(''):ans
 return key.split('or').includes(choice)
}
function grade(r){
 let score=0,correct=0,wrong=0,attempted=0,ga=0
 let rows=keys[r.id].a.map(([type,key],i)=>{
  const ans=r.answers[i],m=marks(i),bonus=key==='MTA'
  if(ans)attempted++
  const ok=matches(type,key,ans)
  const thirds=bonus||ok?3*m:ans&&type==='MCQ'?-m:0
  const points=thirds/3
  if(ok)correct++
  else if(ans&&!bonus)wrong++
  score+=thirds;if(i<10)ga+=thirds
  return {type,key,ans,points,verdict:bonus?'Marks to all':ok?'Correct':ans?'Incorrect':'Skipped'}
 })
 return {score:fmt(score/3),ga:fmt(ga/3),cs:fmt((score-ga)/3),correct,wrong,attempted,rows}
}
const rules=`<h2>Exam instructions</h2><p>You have 180 minutes for 65 questions worth 100 marks. General Aptitude carries 15 marks and Computer Science carries 85. The timer continues if you leave. Expired attempts are finalized when you return.</p><p>Choose one option for MCQ, all correct options for MSQ, or enter a number for NAT. An incorrect MCQ costs one third of its marks. MSQ and NAT have no penalty or partial credit.</p><p>Use <b>Save & Next</b> or <b>Mark for Review & Next</b> to record a response. Jumping to another question discards unsaved changes. Clear Response removes the saved answer immediately. Saved answers marked for review count towards your score.</p><p>The palette uses section numbers. The printed question number may differ. Questions 1–5 in GA and 1–25 in CS carry one mark each. The rest carry two marks each.</p>`
function home(){
 clearInterval(timer);running=null;calc.hidden=true;modal.close()
 const open=order.filter(id=>read(id,null))
 for(let id of open){let r=read(id);if(Date.now()>=r.end){archive(r,r.end);return home()}}
 app.innerHTML=`<header><strong>GATE CSE</strong> Computer Based Test <button class="push" onclick="popup(rules)">ⓘ Instructions</button></header><main>
 <div class="row"><h2 style="margin:0">Practice centre</h2><button class="push" onclick="results()">Results (${historyList.length})</button></div>
 <div class="hero"><small>COMPUTER SCIENCE & INFORMATION TECHNOLOGY</small><h1>GATE CSE mock exams</h1><p>20 papers &nbsp; · &nbsp; 65 questions each &nbsp; · &nbsp; 3 hours &nbsp; · &nbsp; 100 marks</p></div>
 ${open.map(id=>`<div class="box row"><b>GATE ${names[id]} in progress</b> Ends ${new Date(read(id).end).toLocaleTimeString()}<button class="blue push" onclick="start(${id})">Resume test</button></div>`).join('')}
 <section><div class="row"><h3 style="margin:0">Previous year papers</h3><select class="push" aria-label="Filter year" onchange="year=this.value;home()"><option value="">All years</option>${[...new Set(order.map(i=>names[i].slice(0,4)))].map(y=>`<option ${year===y?'selected':''}>${y}</option>`).join('')}</select></div><br>
 <table><tr><th>Paper</th><th>Attempts</th><th>Best score</th><th></th></tr>${order.filter(id=>names[id].startsWith(year)).map(id=>{
 let past=historyList.filter(r=>r.id===id)
 return `<tr><td><b>GATE ${names[id]}</b></td><td>${past.length}</td><td>${past.length?fmt(Math.max(...past.map(r=>grade(r).score)))+' / 100':'—'}</td><td align="right"><button class="blue" onclick="prepare(${id})">${open.includes(id)?'Resume':past.length?'Retake':'Start test'} ›</button></td></tr>`
 }).join('')}</table></section><p class="muted">Independent practice simulator. Attempts and results are stored only in this browser profile. Export results before clearing browser data.</p></main>`
}
function prepare(id){
 if(read(id,null))return start(id)
 popup(`<h3>GATE ${names[id]}</h3>`+rules+`<label>Candidate name <input id="nameInput" maxlength="36" value="${esc(candidate)}"></label><br><br><button class="blue full" onclick="start(${id})">Begin 3-hour test</button>`)
}
function start(id){
 let r=read(id,null)
 if(!r){candidate=$('nameInput').value.trim()||'Candidate';write('candidate',candidate)
 let begin=Date.now();r={id,candidate,begin,end:begin+10800000,i:0,visited:{},review:{},answers:Array(65).fill('')}}
 running=r;modal.close()
 app.innerHTML=`<header><strong>GATE CSE ${names[id]}</strong><button class="push" onclick="popup(rules)">ⓘ Instructions</button><button onclick="paper()">▤ Question Paper</button><button onclick="leave()">Exit</button></header>
 <div class="exam"><div class="left">
 <div class="row bar"><b>Sections</b><button onclick="calculator()">▦ Calculator</button><b class="push">Time Left &nbsp;<span id="clock"></span></b></div>
 <nav id="tabs"></nav><div id="meta" class="row bar"></div>
 <div id="question" class="scroll"></div>
 <footer><button onclick="save(true)">Mark for Review & Next</button><button onclick="clearAnswer()">Clear Response</button><button class="push" id="prev" onclick="go(running.i-1)">Previous</button><button class="blue" onclick="save(false)">Save & Next</button><button class="mobile" onclick="confirmEnd()">Submit</button></footer></div>
 <aside id="side"><div class="row profile"><b class="avatar">${esc(r.candidate[0].toUpperCase())}</b><b>${esc(r.candidate)}</b><button class="mobile push" onclick="$('side').classList.remove('show')">×</button></div><div id="legend" class="legend"></div><div class="title" id="section"></div><div class="scroll"><p>Choose a Question</p><div class="grid" id="palette"></div></div><footer><button class="full blue" onclick="confirmEnd()">Submit</button></footer></aside></div>`
 go(r.i,true);timer=setInterval(tick,500);tick()
}
function tick(){if(!running)return;let left=Math.ceil((running.end-Date.now())/1000);if(left<=0)return finish();$('clock').textContent=time(left);if(left<600)$('clock').style.color='#bc341c'}
function go(i,resume=false){
 const r=running;if(i<0||i>64)return
 r.i=i;r.visited[i]=true
 draft=resume?r.draft??r.answers[i]:r.answers[i];r.draft=draft;write(r.id,r)
 const [type]=keys[r.id].a[i],s=+(i>=10),m=marks(i)
 $('side').classList.remove('show')
 $('tabs').innerHTML=sections.map((v,j)=>`<button class="tab ${j===s?'active':''}" onclick="go(${j*10})">${v}</button>`).join('')+`<button class="push mobile" onclick="$('side').classList.add('show')">Palette</button>`
 $('meta').innerHTML=`<b>Question Type: ${type}</b><span class="push">Marks: <b>${m}</b> &nbsp; Negative: <b class="bad">${type==='MCQ'?m===1?'⅓':'⅔':'0'}</b></span>`
 $('prev').disabled=!i
 $('question').innerHTML=`<div class="row"><h3>Question No. ${i+1-s*10}</h3><button class="push" onclick="popup(pic(running.id,running.i),true)">Enlarge</button></div>${pic(r.id,i)}<div id="controls"></div>`
 $('question').scrollTop=0;controls();palette()
}
function palette(){
 let r=running,s=+(r.i>=10),list=Array.from({length:s?55:10},(_,j)=>j+s*10)
 $('section').textContent=sections[s]
 $('legend').innerHTML=[2,1,0,3,4].map(n=>`<div><span class="badge s${n}">${list.filter(i=>status(r,i)===n).length}</span>${states[n]}</div>`).join('')
 $('palette').innerHTML=list.map((i,j)=>`<button title="${states[status(r,i)]}" class="badge s${status(r,i)} ${i===r.i?'current':''}" onclick="go(${i})">${j+1}</button>`).join('')
 $('palette').children[r.i-s*10].scrollIntoView({block:'nearest'})
}
function controls(){
 let r=running,[t]=keys[r.id].a[r.i]
 $('controls').innerHTML=(t==='NAT'?`<p>Enter a numerical answer</p><input id="nat" inputmode="decimal" maxlength="22" value="${esc(draft)}" oninput="change(this.value)" style="width:260px;margin-bottom:8px"><div class="pad">${'7 8 9 ⌫ 4 5 6 − 1 2 3 . 0 Clear'.split(' ').map(v=>`<button onclick="numberKey('${v}')">${v}</button>`).join('')}</div>`:`<b>${t==='MSQ'?'Select all correct options':'Select one option'}</b><div class="response">${[...'ABCD'].map(v=>`<label class="opt"><input name="option" type="${t==='MCQ'?'radio':'checkbox'}" ${draft.includes(v)?'checked':''} onchange="change('${v}',true)">${v}</label>`).join('')}</div>`)+ '<small id="hint"></small>';hint()
}
function hint(){$('hint').textContent=draft!==running.answers[running.i]?'Unsaved response':draft?'Response saved':''}
function change(v,choice=false){
 let r=running
 draft=choice&&keys[r.id].a[r.i][0]==='MSQ'?(draft.includes(v)?draft.replace(v,''):[...draft,v].sort().join('')):v
 r.draft=draft;write(r.id,r);hint()
}
function numberKey(k){let v=k==='Clear'?'':k==='⌫'?draft.slice(0,-1):k==='−'?draft.startsWith('-')?draft.slice(1):'-'+draft:draft+k;if(v.length<=22){change(v);$('nat').value=v}}
function clearAnswer(){let r=running;r.answers[r.i]='';change('');controls();palette()}
function save(review){
 let r=running,i=r.i;if(Date.now()>=r.end)return finish()
 if($('nat')&&draft&&!/^-?(?:\d+\.?\d*|\.\d+)$/.test(draft))return $('hint').textContent='Enter a valid number.'
 r.answers[i]=draft;r.review[i]=review;go(i===64?i:i+1)
}
function paper(){popup('<h2>Question paper</h2>'+running.answers.map((_,i)=>`<button onclick="modal.close();go(${i})">${i<10?'GA':'CS'} ${i<10?i+1:i-9} ›</button>${pic(running.id,i,true)}`).join(''),true)}
function leave(){popup('<h2>Leave this attempt?</h2><p>Your progress is saved. The timer keeps running.</p><button onclick="home()">Save & exit</button>')}
function confirmEnd(){
 let r=running,n=r.answers.filter(Boolean).length
 popup(`<h2>Submit test?</h2><p>${n} saved answers · ${65-n} unanswered</p><p>${Object.values(r.review).filter(Boolean).length} marked for review. Saved answers count even when marked.</p>${draft!==r.answers[r.i]?'<p class="bad">Your current change is unsaved and will be excluded.</p>':''}<button onclick="modal.close()">Continue test</button> <button class="blue" onclick="finish()">Confirm submission</button>`)
}
function archive(r,ended){r.ended=ended;delete r.draft;historyList=read('results',[]).filter(x=>x.begin!==r.begin);historyList.unshift(r);write('results',historyList);localStorage.removeItem('gate.cbt.'+r.id)}
function finish(){clearInterval(timer);modal.close();calc.hidden=true;archive(running,Math.min(Date.now(),running.end));running=null;report(0)}
function resultHeader(){return '<header><strong>GATE CSE</strong><button class="push" onclick="home()">All papers</button><button onclick="results()">Results</button></header>'}
function results(){
 app.innerHTML=resultHeader()+`<main><div class="row"><h1>Attempt history</h1><button class="push" onclick="download()" ${historyList.length?'':'disabled'}>Export results</button><button onclick="$('import').click()">Restore</button><input hidden id="import" type="file" accept=".json" onchange="restore(this.files[0])"></div><section>${historyList.length?`<table><tr><th>Paper</th><th>Candidate</th><th>Submitted</th><th>Score</th><th></th></tr>${historyList.map((r,j)=>`<tr><td>${names[r.id]}</td><td>${esc(r.candidate)}</td><td>${new Date(r.ended).toLocaleString()}</td><td><b>${grade(r).score} / 100</b></td><td><button onclick="report(${j})">Review</button></td></tr>`).join('')}</table>`:'Your submitted tests will appear here.'}</section></main>`
}
function report(j){
 let r=historyList[j],g=grade(r)
 app.innerHTML=resultHeader()+`<main><div class="row"><h2>GATE ${names[r.id]}</h2><button class="push" onclick="download(${j})">Export result</button><button onclick="prepare(${r.id})">Retake</button></div>
 <div class="hero"><small>${r.ended===r.end?'TIME EXPIRED':'TEST SUBMITTED'} · ${esc(r.candidate)}</small><h1>${g.score} / 100</h1><p>General Aptitude &nbsp; ${g.ga} / 15 &nbsp; · &nbsp; Computer Science &nbsp; ${g.cs} / 85 &nbsp; · &nbsp; Time used &nbsp; ${time(Math.floor((r.ended-r.begin)/1000))}</p></div>
 <section><h3>${g.correct} correct &nbsp; · &nbsp; ${g.wrong} incorrect &nbsp; · &nbsp; ${65-g.attempted} unanswered</h3>
 <p>Practice marks include MCQ penalties and any marks awarded to all. <a href="${keys[r.id].url}" target="_blank" rel="noopener">Answer key source ↗</a></p>
 ${keys[r.id].map?'<p>2015 questions appear in a different order. The number in parentheses is the published key number.</p>':''}
 <table><tr><th>Question</th><th>Type</th><th>Response</th><th>Key / range</th><th>Outcome</th><th>Marks</th></tr>
 ${g.rows.map((x,i)=>`<tr><td><button onclick="review(${j},${i})">${i<10?'GA '+(i+1):'CS '+(i-9)}${keys[r.id].map?' ('+keys[r.id].map[i]+')':''} ›</button></td><td>${x.type}</td><td>${esc(x.ans)||'—'}</td><td>${pretty(x.key)}${scoringNote(r.id,i)?' <small>See note</small>':''}</td><td class="${x.points>0?'good':x.ans?'bad':''}">${x.verdict}</td><td>${fmt(x.points)}</td></tr>`).join('')}</table></section></main>`
 window.scrollTo(0,0)
}
function pretty(key){let [a,b]=key.split('to');if(a===b)return a;return key.replaceAll('to',' to ').replaceAll('or',' or ')}
function scoringNote(id,i){
 if(id!==12)return ''
 if(i===48)return '2015 Set 2, published key 51. Option C uses the stored function value at the second estimate. Option D uses an undefined variable in the printed algorithm.'
 if(i===57)return '2015 Set 2, published key 65. This test uses 19.2 microseconds as published. Some worked solutions give 12 microseconds because intermediate gates operate in parallel.'
 return ''
}
function review(j,i){
 const r=historyList[j],x=grade(r).rows[i]
 popup(`<h3>${i<10?'GA '+(i+1):'CS '+(i-9)} · ${x.verdict}</h3><p>Response <b>${esc(x.ans)||'—'}</b> &nbsp; Answer <b>${pretty(x.key)}</b> &nbsp; Marks <b>${fmt(x.points)}</b></p>${scoringNote(r.id,i)?'<p class="box">'+scoringNote(r.id,i)+'</p>':''}<div class="row"><button onclick="review(${j},${i-1})" ${!i?'disabled':''}>Previous</button><button onclick="review(${j},${i+1})" ${i===64?'disabled':''}>Next</button></div><br>${pic(r.id,i)}`,true)
}
async function restore(file){
 if(!file)return
 try{
  let saved=JSON.parse(await file.text()),merged=[...historyList]
  if(!Array.isArray(saved))throw Error()
  for(let x of saved){
   if(!order.includes(x.id)||typeof x.candidate!=='string'||![x.begin,x.end,x.ended].every(Number.isSafeInteger)||!Array.isArray(x.answers)||x.answers.length!==65)throw Error()
   if(!x.answers.every((v,i)=>typeof v==='string'&&v.length<=22&&(!v||(keys[x.id].a[i][0]==='NAT'?/^-?(?:\d+\.?\d*|\.\d+)$/.test(v):/^[A-D]{1,4}$/.test(v)))))throw Error()
   if(!merged.some(r=>r.begin===x.begin))merged.push({id:x.id,begin:x.begin,end:x.end,ended:x.ended,candidate:x.candidate,answers:x.answers})
  }
  merged.sort((a,b)=>b.begin-a.begin)
  write('results',merged);historyList=merged;results()
 }catch{alert('Could not restore this file. Choose a JSON export from this simulator.')}
}
function download(j){
 let data=(j===undefined?historyList:[historyList[j]]).map(r=>({...r,paper:names[r.id],...grade(r)}))
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='GATE-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
let deg=true,mem=0
function calculator(){
 calc.hidden=!calc.hidden;if(calc.hidden)return
 calc.innerHTML=`<div class="row title">Scientific Calculator<button class="push" onclick="calc.hidden=true">×</button></div><input id="display" readonly class="full"><div class="pad">${'DEG MC MR M+ M- sin cos tan ln log asin acos atan √ x² π e ^ ( ) 7 8 9 ÷ ⌫ 4 5 6 × C 1 2 3 − 1/x 0 . ± + ='.split(' ').map(k=>`<button onclick="press(this)">${k}</button>`).join('')}</div>`;deg=true
}
function evaluate(s){
 const tokens=s.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|./g)||[]
 let i=0
 function parse(min){
  let t=tokens[i++],v
  if(t==='('){v=parse(0);if(tokens[i++]!==')')throw Error()}
  else if(t==='-'||t==='−')v=-parse(3)
  else v=Number(t)
  for(;;){
   let op=tokens[i],p={'+':1,'−':1,'×':2,'÷':2,'^':3}[op]
   if(!p||p<min)break
   i++;let b=parse(p+(op==='^'?0:1))
   v=op==='+'?v+b:op==='−'?v-b:op==='×'?v*b:op==='÷'?v/b:v**b
  }
  return v
 }
 const v=parse(0);if(i!==tokens.length||!Number.isFinite(v))throw Error();return v
}
function press(btn){
 let k=btn.textContent,d=$('display'),s=d.value==='Error'?'':d.value
 try{
 if(k==='DEG'||k==='RAD'){deg=!deg;btn.textContent=deg?'DEG':'RAD';return}
 if(k==='MC'){mem=0;return}
 if(k==='C'||k==='⌫'){d.value=k==='C'?'':s.slice(0,-1);return}
 if(k==='MR'||k==='π'||k==='e'){d.value=s+(k==='MR'?mem:k==='π'?Math.PI:Math.E);return}
 if('0123456789.+−×÷^()'.includes(k)){d.value=s+k;return}
 let v=evaluate(s||'0'),f=deg?Math.PI/180:1
 if(k==='M+'||k==='M-'){mem+=k==='M+'?v:-v;return}
 let z={'=':v,'±':-v,'√':Math.sqrt(v),'x²':v*v,'1/x':1/v,log:Math.log10(v),ln:Math.log(v),sin:Math.sin(v*f),cos:Math.cos(v*f),tan:Math.tan(v*f),asin:Math.asin(v)/f,acos:Math.acos(v)/f,atan:Math.atan(v)/f}[k]
 d.value=Number.isFinite(z)?Number(z.toPrecision(14)):'Error'
 }catch{d.value='Error'}
}
home()
