const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx={localStorage:{getItem:()=>null},document:{getElementById:()=>null}}
const read=file=>fs.readFileSync(file,'utf8')
vm.runInNewContext(read('keys.js')+'\n'+read('app.js').replace(/home\(\)\s*$/,'')+'\nthis.api={grade,keys,marks,names}',ctx)
const {grade,keys,marks,names}=ctx.api
const rows=read('tools/verified.csv').trim().split(/\r?\n/).slice(1).map(line=>line.split(','))
assert.equal(rows.length,1300)
let cases=0
for(let id=0;id<20;id++){
 const ref=rows.filter(r=>+r[0]===id),answers=Array(65).fill('')
 const run=()=>grade({id,answers})
 assert.equal(ref.length,65)
 assert.equal(keys[id].a.length,65)
 assert.equal(new Set(ref.map(r=>r[1])).size,65)
 if(keys[id].map)assert.equal(new Set(keys[id].map).size,65)
 const perfect=[],allWrong=[]
 let penalty=0,bonus=0
 for(let [paper,index,source,t,v,weight] of ref){
  let j=index-1,m=+weight
  assert.equal(m,marks(j))
  assert.equal(keys[id].a[j].join('|'),t+'|'+v)
  if(keys[id].map)assert.equal(keys[id].map[j],+source)
  assert.ok(fs.existsSync('questions/'+id+'-'+index+'.jpg'))
  const accepted=v.split('or')
  const check=(answer,expected)=>{
   answers[j]=answer
   const row=run().rows[j]
   assert.equal(row.points,expected,names[id]+' #'+index+' input '+answer)
   answers[j]='';cases++
  }
  check('',v==='MTA'?m:0)
  if(v==='MTA')bonus+=m
  perfect.push(accepted[0].split('to')[0])
  if(t==='NAT'){
   let ranges=accepted.map(r=>r.split('to').map(Number))
   for(let [a,b=a] of ranges){
    assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&a<=b)
    for(let value of [a,b,(a+b)/2,a-0.00001,b+0.00001]){
     let val=+value.toFixed(8)
     check(String(val),ranges.some(([x,y=x])=>x<=val&&val<=y)?m:0)
    }
   }
   allWrong.push('999999999');check('999999999',0)
  }else{
   let wrong=''
   for(let mask=1;mask<16;mask++){
    let choice=[...'ABCD'].filter((_,i)=>mask&(1<<i)).join('')
    if(t==='MCQ'&&choice.length>1)continue
    let valid=accepted.includes(choice)||v==='MTA'
    check(choice,valid?m:t==='MCQ'?-m/3:0)
    if(t==='MSQ')check([...choice].reverse().join(''),valid?m:0)
    if(!valid)wrong=choice
   }
   allWrong.push(wrong)
   if(t==='MCQ'&&wrong)penalty+=m
  }
 }
 assert.equal(run().score,bonus)
 answers.splice(0,65,...perfect)
 const g=run()
 assert.equal(g.score,100);assert.equal(g.ga,15);assert.equal(g.cs,85)
 answers.splice(0,65,...allWrong)
 assert.equal(run().score,Math.round((bonus*3-penalty)*100/3)/100)
 console.log(names[id], 'OK')
}
assert.equal(ctx.matches('NAT','3to3','3.00000000000000000001'),false)
assert.equal(ctx.matches('NAT','-1to0','-.5'),true)
assert.equal(ctx.matches('NAT','2to2or4to4','3'),false)
console.log(cases,'response checks passed')
