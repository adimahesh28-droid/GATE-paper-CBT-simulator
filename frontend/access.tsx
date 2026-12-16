import {useState,useRef} from 'react'
export const settings={public:false,contact:'',count:20}
export function Brand(){return <div className="flex items-center gap-3"><b className="logo">G</b><strong>GATE<span className="text-cyan-300">Arena</span></strong></div>}
function Policies(){
 return <details className="my-4"><summary className="cursor-pointer font-semibold">Privacy & terms</summary>
 <div className="space-y-3 text-sm py-4"><p>GATEArena is an independent practice tool unaffiliated with GATE organizers. Scores are estimates. Use the papers for personal study, respect the authors’ rights and do not redistribute materials or disrupt the service.</p>
 <p>Choose a username that does not identify you. We store your username, password hash, session identifier, responses, timings and scores to run exams and show progress. A cookie keeps you signed in for up to seven days. Signing in again ends the previous session.</p>
 {settings.public&&<p>We store your verified email for account recovery. Our mail provider sends verification codes. We use IP addresses to limit excessive requests.</p>}
 <p>Export completed tests under Results. Deleting your account removes your data from the live database. Copies in backups may remain until those backups expire.</p>
 {settings.contact&&<p>For privacy, corrections or content removal, contact <a className="underline" href={'mailto:'+settings.contact}>{settings.contact}</a>.</p>}</div></details>
}
function PasswordField({label, ...props}){
 const [visible,setVisible]=useState(false)
 const action=visible?'Hide password':'Show password'
 return <div className="password-field">
  <label htmlFor="account-password">{label}</label>
  <div className="relative">
   <input {...props} id="account-password" type={visible?'text':'password'} name="password" required/>
   <button type="button" aria-label={action} title={action}
    className="absolute inset-y-0 right-0 w-12 grid place-items-center text-slate-600 hover:text-blue-700 rounded"
    onMouseDown={e=>e.preventDefault()} onClick={()=>setVisible(v=>!v)}>
    <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
     {visible?<path d="M3 3l18 18M9.5 5.3Q17 3 22 12q-1 2-3 4M6 6.5Q3 9 2 12q6 10 15 6M10 10a3 3 0 0 0 4 4"/>:<><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></>}
    </svg>
   </button>
  </div>
 </div>
}
export function Login({login,busy,api}){
 const [mode,toggle]=useState('login'),[notice,note]=useState(''),[pending,wait]=useState(false)
 const create=mode==='signup',reset=mode==='reset',mail=settings.public&&mode!=='login'
 const email=useRef<HTMLInputElement>(null)
 function switchTo(v:string){toggle(v);note('')}
 async function request(path:string,data:any){
  wait(true);note('')
  try{
   const result=await api(path,data)
   if(path==='reset'){toggle('login');note('Password changed. Sign in as '+result.name+'.')}
   else note('Check your inbox for an eight-digit code. It expires in 10 minutes.')
  }catch(e){note(e.message)}finally{wait(false)}
 }
 return <div className="login"><section><Brand/><div className="my-auto py-12"><small>COMPUTER SCIENCE & INFORMATION TECHNOLOGY</small><h1>Practice for GATE<br/>on your terms.</h1><p>Take timed CSE papers, review your responses and track your progress.</p></div><div className="flex gap-8"><strong>{settings.count} papers</strong><strong>{settings.count*65} questions</strong></div></section>
 <form key={mode} onSubmit={e=>{e.preventDefault();const fields=Object.fromEntries(new FormData(e.currentTarget));if(reset)request('reset',fields);else login({...fields,agreed:fields.agreed==='on',signup:create})}}>
 <small>STUDENT ACCESS</small><h2>{reset?'Reset password':create?'Create account':'Welcome back'}</h2>
 {!reset&&<label>Username<input name="name" required autoComplete="username" pattern="[A-Za-z0-9_.\-]{3,32}" title="3–32 letters, digits, dots, underscores or hyphens"/></label>}
 {mail&&<><label>Email<input ref={email} name="email" type="email" autoComplete="email" required/></label>
 <button type="button" className="btn" disabled={pending} onClick={()=>{if(email.current?.reportValidity())request('code',{purpose:mode,email:email.current.value})}}>Send verification code</button>
 <label>Verification code<input name="code" required inputMode="numeric" pattern="[0-9]{8}" autoComplete="one-time-code"/></label></>}
 {notice&&<p role="status">{notice}</p>}
 <PasswordField label={reset?'New password':'Password'} minLength={mail?12:8} maxLength={128} placeholder={'At least '+(mail?12:8)+' characters'} autoComplete={create||reset?'new-password':'current-password'}/>
 <Policies/>
 {create&&<label><input type="checkbox" name="agreed" required/> I agree to the terms and have read the privacy notice.</label>}
 <button className="primary w-full" disabled={busy||pending}>{reset?'Reset password':create?'Create account':'Sign in'} →</button>
 <button className="w-full mt-3 text-blue-700" type="button" onClick={()=>switchTo(mode==='login'?'signup':'login')}>{mode==='login'?'Create a new account':'Already registered? Sign in'}</button>
 {settings.public&&mode==='login'&&<button type="button" onClick={()=>switchTo('reset')}>Forgot password?</button>}</form></div>
}
export function Account({remove}){
 return <><h2>My account</h2><Policies/>
 <details className="my-5"><summary className="text-red-700 cursor-pointer">Delete account</summary>
 <form onSubmit={e=>{e.preventDefault();const password=new FormData(e.currentTarget).get('password');if(confirm('Permanently delete your account and all attempts?'))remove(password)}}>
 <p>This permanently removes your account and history. Export results first.</p><PasswordField label="Confirm password" autoComplete="current-password"/><button className="btn text-red-700">Delete permanently</button></form></details></>
}
