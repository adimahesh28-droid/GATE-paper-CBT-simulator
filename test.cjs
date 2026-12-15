const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const assert=require('assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 let p=await b.newPage({viewport:{width:1360,height:780}})
 p.setDefaultTimeout(4000)
 p.on('pageerror',console.error)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
 let click=t=>p.getByRole('button',{name:t,exact:true}).first().click()
 await click('Start test ›');await click('Begin 3-hour test')
 await p.locator('.opt').first().click();await click('Save & Next')
 await p.locator('.opt').last().click();await click('Mark for Review & Next')
 await p.reload();await click('Resume test')
 await p.locator(".paper").evaluate(im=>im.decode());await p.screenshot({path:'exam.png'})
 await click('Computer Science')
 await p.evaluate(()=>go(24))
 await p.locator('.opt').first().click();await click('Save & Next')
 await p.evaluate(()=>go(29));await p.fill('#nat','3');await click('Save & Next')
 await click('Submit');await click('Confirm submission')
 await p.reload();await click('Results (1)');await click('Review')
 console.log(await p.locator('.hero').innerText())
 assert.equal(await p.locator('.hero h1').innerText(),'1.67 / 100')
 const [download]=await Promise.all([p.waitForEvent('download'),click('Export result')])
 const backup=await download.path()
 await p.evaluate(()=>localStorage.clear());await p.reload();await click('Results (0)')
 await p.setInputFiles('#import',backup);await click('Review')
 assert.equal(await p.locator('.hero h1').innerText(),'1.67 / 100')
 await p.evaluate(async()=>{
  for(let id of order){
   await Promise.all(keys[id].a.map(async(_,i)=>{
    const im=new Image();im.src='questions/'+id+'-'+(i+1)+'.jpg';await im.decode()
   }))
  }
 })
 console.log(await p.evaluate(()=>{
 const score=(id,i,v)=>grade({id,answers:Array.from({length:65},(_,j)=>i===j?v:'')}).rows[i].points
 if(score(5,26,'CD')!==1||score(5,26,'AC')!==0||score(5,29,'4')!==1||score(5,29,'3')!==0||score(5,1,'')!==1||score(0,51,'4.1')!==2||score(0,51,'3.9')!==0||score(1,5,'B')!==-2/3)throw Error('grading')
 
 for(let id of order){
 const a=keys[id].a;if(a.length!==65)throw Error(id)
 const answers=a.map(([t,v])=>v.split(/or|to/)[0])
 const g=grade({id,answers})
 if(g.score!==100)throw Error(id+' '+g.score)
 }
 if(evaluate('2×(3+4)^2')!==98)throw Error('calc')
 home();prepare(6);start(6);running.end=Date.now()-1;tick()
 return document.querySelector('.hero').innerText
 }))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
