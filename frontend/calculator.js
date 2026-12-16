const calc=document.getElementById('calc'), $=id=>document.getElementById(id);let deg=true,mem=0
function calculator(){
 calc.hidden=!calc.hidden;if(calc.hidden)return
 calc.innerHTML=`<div class="row title">Scientific Calculator<button class="push">×</button></div><input id="display" readonly class="full"><div class="pad">${'DEG MC MR M+ M- sin cos tan ln log asin acos atan √ x² π e ^ ( ) 7 8 9 ÷ ⌫ 4 5 6 × C 1 2 3 − 1/x 0 . ± + ='.split(' ').map(k=>`<button>${k}</button>`).join('')}</div>`;deg=true
 calc.querySelector('.title button').onclick=()=>{calc.hidden=true}
 calc.querySelectorAll('.pad button').forEach(b=>b.onclick=()=>press(b))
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


