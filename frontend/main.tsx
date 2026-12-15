import {useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
declare function calculator():void
type RecordRow={id:number,paper:number,started:number,ended:number,score:number,ga:number,cs:number,correct:number,wrong:number,attempted:number,imported:boolean}
type Home={name:string,papers:string[],history:RecordRow[]}
type Question={kind:string,marks:number,source:number,key:string,points:number,verdict:string}
type Attempt=RecordRow & {questions:Question[],answers:string[],review:boolean[],visited:boolean[],i:number,version:number,remaining:number,times:number[]}
const clock=(ms:number)=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')
const label=(i:number)=>i<10?'GA '+(i+1):'CS '+(i-9)
const picture=(a:Attempt,i:number)=>'/questions/'+a.paper+'-'+(i+1)+'.jpg'
async function api(url:string,body?:unknown){
 const res=await fetch('/api/'+url,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json','X-Gate':'1'},body:JSON.stringify(body)})
 const data=await res.json()
 if(!res.ok)throw Error(typeof data.detail==='string'?data.detail:'Check your input and try again.')
 return data
}
function Brand(){return <div className="flex items-center gap-3"><b className="logo">G</b><strong>GATE <span className="text-cyan-300">CSE</span></strong></div>}
function App(){
 const [home,setHome]=useState<Home|null>(null),[attempt,setAttempt]=useState<Attempt|null>(null)
 const [error,err]=useState(''),[busy,lock]=useState(false),[tab,page]=useState('Papers'),[ready,loaded]=useState(false)
 async function run(fn:()=>Promise<void>){
  if(busy)return
  lock(true);err('')
  try{await fn()}catch(e){err(e.message);if(e.message==='Sign in to continue.'){setHome(null);setAttempt(null)}}finally{lock(false)}
 }
 async function refresh(){setHome(await api('home'));setAttempt(null);document.getElementById('calc')!.hidden=true}
 useEffect(()=>{refresh().catch(e=>{if(e.message!=='Sign in to continue.')err(e.message)}).finally(()=>loaded(true))},[])
 if(!ready)return <p className="p-8">Loading your desk…</p>
 return <>{error&&<button className="error" onClick={()=>err('')}>{error} ×</button>}
 {!home?<Login login={form=>run(async()=>{await api('auth',form);await refresh()})} busy={busy}/>:
 attempt&&!attempt.ended?<Exam a={attempt} name={home.name} title={home.papers[attempt.paper]} busy={busy} close={()=>run(refresh)}
 send={body=>run(async()=>{const next=await api('attempt/'+attempt.id,{version:attempt.version,...body});setAttempt(next);if(next.ended){document.getElementById('calc')!.hidden=true;page('Results')}})}/>:
 <><header><Brand/><nav>{['Papers','Results','Progress'].map(t=><button key={t} className={t===tab?'selected':''} onClick={()=>run(async()=>{page(t);await refresh()})}>{t}</button>)}</nav>
 <span className="ml-auto">{home.name}</span><button onClick={()=>run(async()=>{await api('logout',{});setHome(null);setAttempt(null);page('Papers')})}>Sign out</button></header>
 <main>{attempt?<Report a={attempt} title={home.papers[attempt.paper]} close={()=>run(refresh)}/>:<Desk h={home} tab={tab} busy={busy}
 open={(url,post)=>run(async()=>{setAttempt(await api(url,post?{}:undefined));window.scrollTo(0,0)})}
 restore={f=>run(async()=>{const data=JSON.parse(await f.text());const info=await api('import',data);await refresh();alert(info.count+' attempts imported.')})}
 backup={()=>run(async()=>{const data=await Promise.all(home.history.filter(r=>r.ended).map(async r=>({id:r.paper,begin:r.started,ended:r.ended,answers:(await api('attempt/'+r.id)).answers,score:r.score})));const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));link.download='GATE-results.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),500)})}/>}</main></>}
 </>
}
function Login({login,busy}){
 const [create,toggle]=useState(false)
 return <div className="login"><section><Brand/><div className="my-auto py-12"><small>COMPUTER SCIENCE & INFORMATION TECHNOLOGY</small><h1>Practice for GATE<br/>on your terms.</h1><p>20 previous papers, timed attempts and a complete record of your progress.</p></div><div className="flex gap-8"><strong>1,300 questions</strong><strong>2014 – 2026</strong></div></section>
 <form onSubmit={e=>{e.preventDefault();login({...Object.fromEntries(new FormData(e.currentTarget)),signup:create})}}>
 <small>STUDENT ACCESS</small><h2>{create?'Create account':'Welcome back'}</h2><p>{create?'Choose a username for this server.':'Sign in to your practice desk.'}</p>
 <label>Username<input name="name" required autoComplete="username" pattern="[A-Za-z0-9_.\-]{3,32}" title="3–32 letters, digits, dots, underscores or hyphens"/></label>
 <label>Password<input type="password" name="password" required minLength={8} maxLength={128} placeholder="At least 8 characters" autoComplete={create?'new-password':'current-password'}/></label>
 <button className="primary w-full" disabled={busy}>{create?'Create account':'Sign in'} →</button>
 <button className="w-full mt-3 text-blue-700" type="button" onClick={()=>toggle(!create)}>{create?'Already registered? Sign in':'Create a new account'}</button></form></div>
}
function Desk({h,tab,open,restore,backup,busy}:{h:Home,tab:string,open:Function,restore:Function,backup:Function,busy:boolean}){
 const [year,filter]=useState(''),[paper,pick]=useState<number|null>(null)
 const done=h.history.filter(x=>x.ended),active=h.history.filter(x=>!x.ended)
 const years=Array.from(new Set(h.papers.map(n=>n.slice(0,4)))).sort().reverse()
 const avg=(field:string)=>done.length?+(done.reduce((s,r)=>s+r[field],0)/done.length).toFixed(2):0
 const best=done.length?Math.max(...done.map(r=>r.score)):'—'
 return <><small>GATE CSE / {tab.toUpperCase()}</small><h2>{tab==='Papers'?'Practice desk':tab==='Results'?'Attempt history':'Performance overview'}</h2>
 <div className="stats">{[['Completed',done.length],['Best score',best],['Average',done.length?avg('score'):'—'],['In progress',active.length]].map(([k,v])=><article key={k}>{k}<strong>{v}</strong></article>)}</div>
 {tab==='Papers'?<>
 {active.map(r=><article className="banner" key={r.id}><div><b>GATE {h.papers[r.paper]}</b><p>{r.attempted} saved · Ends {new Date(r.started+10800000).toLocaleTimeString()}</p></div><button onClick={()=>open('attempt/'+r.id)}>Resume test →</button></article>)}
 <section className="panel"><div className="row mb-5"><h3>Previous year papers</h3><select className="ml-auto" value={year} onChange={e=>filter(e.target.value)}><option value="">All years</option>{years.map(y=><option key={y}>{y}</option>)}</select></div>
 <table><thead><tr><th>Paper</th><th>Attempts</th><th>Best / 100</th><th/></tr></thead><tbody>
 {h.papers.map((name,id)=>({name,id})).filter(x=>x.name.startsWith(year)).sort((a,b)=>b.name.slice(0,4).localeCompare(a.name.slice(0,4))).map(({name,id})=>{
 const past=done.filter(x=>x.paper===id),current=active.find(x=>x.paper===id)
 return <tr key={id}><td><b>GATE {name}</b></td><td>{past.length}</td><td>{past.length?Math.max(...past.map(x=>x.score)):'—'}</td><td className="text-right"><button disabled={busy} className="primary" onClick={()=>current?open('attempt/'+current.id):pick(id)}>{current?'Resume':past.length?'Retake':'Start test'}</button></td></tr>})}</tbody></table></section>
 {paper!==null&&<Overlay close={()=>pick(null)}><h2>GATE {h.papers[paper]}</h2><Rules/><button disabled={busy} className="primary" onClick={()=>open('start/'+paper,true)}>Begin 3-hour test</button></Overlay>}</>:
 tab==='Results'?<section className="panel"><div className="row mb-4"><label className="btn cursor-pointer">Import JSON<input hidden type="file" accept=".json" onChange={e=>{if(e.target.files?.[0])restore(e.target.files[0]);e.target.value=''}}/></label><button disabled={!done.length} className="primary" onClick={()=>backup()}>Export all</button></div>
 {!done.length?<p>Submit a test or import results from the offline simulator.</p>:<table><tbody>{done.map(r=><tr key={r.id}><td><b>{h.papers[r.paper]}</b> {r.imported?'· Imported':''}</td><td>{new Date(r.ended).toLocaleString()}</td><td>{r.score} / 100</td><td><button className="btn" onClick={()=>open('attempt/'+r.id)}>Review</button></td></tr>)}</tbody></table>}</section>:
 <section className="panel"><h3>Section averages</h3>{!done.length?<p>Complete your first test to see your progress.</p>:<>
 {['ga','cs'].map((k,i)=><div key={k} className="my-5">{i?'Computer Science':'General Aptitude'} · {avg(k)} / {i?85:15}<progress value={Math.max(0,avg(k))} max={i?85:15}/></div>)}
 <h3>Last 10 scores</h3>{done.slice(0,10).reverse().map(r=><button key={r.id} className="trend" onClick={()=>open('attempt/'+r.id)}><span>{h.papers[r.paper]} · {new Date(r.ended).toLocaleDateString()}</span><progress max="100" value={Math.max(0,r.score)}/><b>{r.score}</b></button>)}</>}</section>}</>
}
function Rules(){return <div className="space-y-3 my-5"><p>65 questions · 180 minutes · 100 marks. General Aptitude carries 15 marks and Computer Science carries 85.</p><p>MCQ accepts one answer and deducts one third of the marks for an error. MSQ requires the complete set. MSQ and numerical questions have no penalty.</p><p>Save & Next and Mark for Review & Next record your response. Jumping between questions discards unsaved edits. Clear Response removes the saved answer. Saved review answers count.</p><p>The clock keeps running after exit. Only answers received by the server before expiry count. Palette numbers follow the section and may differ from printed numbers.</p></div>}
function Overlay({children,close}){return <div className="overlay"><section className="panel"><button className="btn float-right sticky top-0" onClick={close}>Close ×</button>{children}</section></div>}

function Exam({a,name,title,busy,close,send}:{a:Attempt,name:string,title:string,busy:boolean,close:()=>void,send:Function}){
 const i=a.i,q=a.questions[i],cs=i>=10
 const [draft,set]=useState(a.answers[i]),[dialog,show]=useState(''),[side,toggle]=useState(false)
 const [left,tick]=useState(a.remaining),area=useRef<HTMLDivElement>(null)
 useEffect(()=>{set(a.answers[i]);area.current?.scrollTo(0,0);toggle(false)},[a.version])
 useEffect(()=>{
  const end=Date.now()+a.remaining
  const timer=setInterval(()=>tick(Math.max(0,end-Date.now())),400)
  return ()=>clearInterval(timer)
 },[a.version])
 useEffect(()=>{if(!left&&!busy){const timer=setTimeout(()=>send({target:i,submit:true}),1000);return ()=>clearTimeout(timer)}},[left,busy])
 const go=(target:number)=>send({target})
 const next=(review:boolean)=>send({target:Math.min(64,i+1),answer:draft,review})
 const status=(j:number)=>a.review[j]?a.answers[j]?4:3:a.answers[j]?2:a.visited[j]?1:0
 const list=a.questions.map((_,j)=>j).filter(j=>(j>=10)===cs)
 const labels=['Not visited','Not answered','Answered','Marked for review','Answered & marked for review']
 return <div className="exam"><header><strong className="text-yellow-300">GATE CSE {title}</strong><button className="ml-auto" onClick={()=>show('Rules')}>Instructions</button><button onClick={()=>show('Paper')}>Question paper</button><button onClick={()=>show('Exit')}>Exit</button></header>
 <div className="desk"><section className="flex flex-col min-h-0 min-w-0">
 <div className="strip"><button className="btn" onClick={calculator}>▦ Calculator</button><b className={'ml-auto '+(left<600000?'text-red-700':'')}>Time left &nbsp; {clock(Math.ceil(left/1000)*1000)}</b></div>
 <div className="strip bg-white">{['General Aptitude','Computer Science'].map((v,j)=><button disabled={busy} key={v} className={+cs===j?'primary':'btn'} onClick={()=>go(j*10)}>{v}</button>)}<button className="md:hidden" onClick={()=>toggle(true)}>Palette</button></div>
 <div className="strip text-sm"><b>Question type · {q.kind}</b><span className="ml-auto">Marks {q.marks} &nbsp; Penalty {q.kind==='MCQ'?q.marks===1?'⅓':'⅔':'0'}</span></div>
 <div className="overflow-auto p-5 flex-1" ref={area}><div className="row mb-5"><b>Question No. {cs?i-9:i+1}</b><button className="btn ml-auto" onClick={()=>show('Zoom')}>Enlarge</button></div>
 <img key={i} src={picture(a,i)} className="w-full max-w-[820px]" alt={label(i)}/>
 <fieldset disabled={busy||!left} className="my-5"><legend>{q.kind==='NAT'?'Numerical answer':q.kind==='MSQ'?'Select all correct options':'Select one option'}</legend>
 {q.kind==='NAT'?<><input aria-label="Numerical answer" inputMode="decimal" className="max-w-[260px]" value={draft} maxLength={22} onChange={e=>set(e.target.value)}/><div className="pad">{'7 8 9 ⌫ 4 5 6 ± 1 2 3 . 0 Clear'.split(' ').map(k=><button key={k} className="btn" onClick={()=>set((k==='Clear'?'':k==='⌫'?draft.slice(0,-1):k==='±'?draft.startsWith('-')?draft.slice(1):'-'+draft:draft+k).slice(0,22))}>{k}</button>)}</div></>:<div className="row mt-3">{[...'ABCD'].map(v=><label key={v} className="option"><input type={q.kind==='MSQ'?'checkbox':'radio'} checked={draft.includes(v)} onChange={()=>set(q.kind==='MCQ'?v:draft.includes(v)?draft.replace(v,''):[...draft,v].sort().join(''))}/>{v}</label>)}</div>}
 <p className="mt-3 text-sm">{busy?'Saving…':draft!==a.answers[i]?'Unsaved response':draft?'Response saved':''}</p></fieldset></div>
 <fieldset disabled={busy||!left} className="strip"><button className="btn" onClick={()=>next(true)}>Mark for Review & Next</button><button className="btn" onClick={()=>send({target:i,answer:''})}>Clear Response</button><button className="btn ml-auto" disabled={!i} onClick={()=>go(i-1)}>Previous</button><button className="primary" onClick={()=>next(false)}>Save & Next</button><button className="md:hidden" onClick={()=>show('Submit')}>Submit</button></fieldset>
 </section>
 <aside className={side?'visibleSide':''}><div className="strip bg-white"><b>{name}</b><button className="md:hidden ml-auto" onClick={()=>toggle(false)}>Close</button></div>
 <div className="legend">{[2,1,0,3,4].map(n=><div key={n}><span className={'badge s'+n}>{list.filter(j=>status(j)===n).length}</span>{labels[n]}</div>)}</div>
 <div className="title">{cs?'Computer Science':'General Aptitude'}</div><div className="overflow-auto p-4 flex-1">Choose a question<div className="grid grid-cols-5 gap-3 mt-4">{list.map(j=><button disabled={busy} key={j} title={labels[status(j)]} className={'badge s'+status(j)+(i===j?' current':'')} onClick={()=>go(j)}>{cs?j-9:j+1}</button>)}</div></div>
 <button className="primary m-3" disabled={busy} onClick={()=>show('Submit')}>Submit</button></aside></div>
 {dialog&&<Overlay close={()=>show('')}>{dialog==='Rules'?<Rules/>:dialog==='Paper'?a.questions.map((_,j)=><div key={j}><button className="btn my-3" onClick={()=>{show('');go(j)}}>{label(j)}</button><img loading="lazy" src={picture(a,j)}/></div>):dialog==='Zoom'?<img src={picture(a,i)}/>:<><h2>{dialog} test?</h2><p>{a.attempted} saved · {65-a.attempted} unanswered · {a.review.filter(Boolean).length} marked for review</p><p className="my-4">{dialog==='Exit'?'The timer will continue.':'Submission is final.'} {draft!==a.answers[i]?'Your unsaved edit will be lost.':''}</p><button disabled={busy} className="primary" onClick={()=>dialog==='Exit'?close():send({target:i,submit:true})}>Confirm {dialog.toLowerCase()}</button></>}</Overlay>}</div>
}
function Report({a,title,close}:{a:Attempt,title:string,close:()=>void}){
 const [index,select]=useState(-1),q=a.questions[index]
 return <><button onClick={close}>← Back to desk</button><article className="banner my-5"><div><small>{a.imported?'IMPORTED':a.ended===a.started+10800000?'TIME EXPIRED':'SUBMITTED'}</small><h2>GATE {title}</h2><p>GA {a.ga} / 15 · CS {a.cs} / 85 · {clock(a.ended-a.started)}</p></div><h2>{a.score} / 100</h2></article>
 <section className="panel"><h3>{a.correct} correct · {a.wrong} incorrect · {65-a.attempted} unanswered</h3><p className="my-3">Select a question to review it. Times include breaks while a question was open.</p>
 <table><thead><tr>{['Question','Type','Response','Key','Verdict','Marks','Time'].map(v=><th key={v}>{v}</th>)}</tr></thead><tbody>
 {a.questions.map((r,i)=><tr key={i}><td><button className="btn" onClick={()=>select(i)}>{label(i)} ›</button></td><td>{r.kind}</td><td>{a.answers[i]||'—'}</td><td>{pretty(r.key)}</td><td className={r.points>0?'text-emerald-700':a.answers[i]?'text-red-700':''}>{r.verdict}</td><td>{r.points}</td><td>{a.imported?'—':clock(a.times[i])}</td></tr>)}</tbody></table></section>
 {q&&<Overlay close={()=>select(-1)}><h3>{label(index)} · {q.verdict}</h3><p>Your answer {a.answers[index]||'—'} · Key {pretty(q.key)} · Published number {q.source}</p>
 {a.paper===12&&[48,57].includes(index)&&<p>This disputed question follows the published 2015 Set 2 key.</p>}
 <div className="row my-4"><button className="btn" disabled={!index} onClick={()=>select(index-1)}>Previous</button><button className="primary" disabled={index===64} onClick={()=>select(index+1)}>Next</button></div><img src={picture(a,index)}/></Overlay>}</>
}
function pretty(key:string){return key.split('or').map(v=>{let [x,y]=v.split('to');return !y||x===y?x:x+' to '+y}).join(' or ')}
createRoot(document.getElementById('root')!).render(<App/>)
