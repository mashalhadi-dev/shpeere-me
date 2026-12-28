import React,{useEffect,useMemo,useRef,useState} from 'react';
import {LayoutDashboard,BookOpen,Bookmark,BarChart3,CalendarCheck,FlaskConical,Lock,CheckCircle2,Play,Timer,Flame,Trophy,RotateCcw,Brain,Upload,ChevronRight,Clock,Target,Sparkles,Plus,ExternalLink,GraduationCap,ListChecks,Search,Bell,Settings,LogOut,Smartphone,ArrowRight} from 'lucide-react';
import {STEPS,DSA,CUSTOM_STEPS,VIDEO_ID} from './data.js';
import {load,save,syncNow,supabaseOn} from './store.js';
import {gateMode,currentSession,login,signup,setupPassword,logout} from './auth.js';
import {CHAR_WAVE,CHAR_CELEBRATE,CHAR_THINK,CHAR_POINT} from './characters.js';
import {LabPlayground,CodeQuestion,Sq3rCard,ensureExposure,dueReviews,upcomingReviews,fmtDue} from './playground.jsx';

const today=()=>new Date().toISOString().slice(0,10);
const fmt=s=>`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const CHAR_IMG={wave:CHAR_WAVE,study:CHAR_WAVE,celebrate:CHAR_CELEBRATE,think:CHAR_THINK,point:CHAR_POINT,save:CHAR_THINK};
function Character({size=110,variant='wave'}){return(<img className="character" src={CHAR_IMG[variant]||CHAR_IMG.wave} width={size} height={size} alt="Study dost character" loading="lazy"/>)}

function Login({onIn}){
 const mode=gateMode();
 const [email,setEmail]=useState(''); const [pw,setPw]=useState(''); const [pw2,setPw2]=useState('');
 const [err,setErr]=useState(''); const [busy,setBusy]=useState(false); const [isSignup,setIsSignup]=useState(false);
 async function go(e){e.preventDefault();setErr('');setBusy(true);
  try{
   if(mode==='setup'){ if(pw!==pw2) throw new Error('Dono password match nahi kar rahe'); await setupPassword(pw); }
   else if(mode==='supabase'&&isSignup){ const d=await signup({email,password:pw}); if(!d.session){setErr('Account ban gaya — email confirm karke phir login karo');setBusy(false);return;} }
   else await login({email,password:pw});
   onIn();
  }catch(x){setErr(x.message||'Kuch ghalat ho gaya')} setBusy(false);}
 return(<div className="loginwrap"><form className="logincard" onSubmit={go}>
  <Character size={170} variant="wave"/>
  <div className="logo" style={{justifyContent:'center'}}><span className="coptic">ϣⲡⲏⲣⲉ</span> <span className="pink">Me</span></div>
  <p className="muted">{mode==='setup'?'Pehli dafa hai — apna password set karo, phir yehi password lagega.':mode==='supabase'?(isSignup?'Apna account banao — phir har device par yehi login chalega.':'Wapas khush aamdeed, Muhammad.'):'Password daalo aur andar aao, Muhammad.'}</p>
  {mode==='supabase'&&<input className="in" type="email" required placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/>}
  <input className="in" type="password" required placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)} autoComplete={mode==='setup'||isSignup?'new-password':'current-password'}/>
  {mode==='setup'&&<input className="in" type="password" required placeholder="Password dobara" value={pw2} onChange={e=>setPw2(e.target.value)} autoComplete="new-password"/>}
  {err&&<p className="loginerr">{err}</p>}
  <button className="btn grad" disabled={busy} style={{width:'100%',justifyContent:'center'}}>{busy?'Ruko…':mode==='setup'?'Password set karo aur shuru karo':isSignup?'Account banao':'Login karo'}</button>
  {mode==='supabase'&&<button type="button" className="linkbtn" onClick={()=>setIsSignup(!isSignup)}>{isSignup?'Pehle se account hai? Login karo':'Pehli dafa? Account banao'}</button>}
  <p className="tiny">{supabaseOn?'Supabase connected — data har device par sync hoga.':'Abhi is device ka password hai. Supabase connect karte hi har device par yehi data milega.'}</p>
 </form></div>)}

export default function App(){
 const [st,setSt]=useState(load); const [view,setView]=useState('dashboard'); const [openStep,setOpenStep]=useState(null);
 const [authed,setAuthed]=useState(null);
 const [timer,setTimer]=useState(null); const [left,setLeft]=useState(0); const tick=useRef(null);
 useEffect(()=>{save(st)},[st]);
 useEffect(()=>{currentSession().then(s=>setAuthed(!!s))},[]);
 useEffect(()=>{if(!authed)return;let alive=true;
  const sync=()=>syncNow(load()).then(r=>{if(alive)setSt(r)}).catch(()=>{});
  sync();
  const onVis=()=>{if(document.visibilityState==='visible')sync()};
  window.addEventListener('focus',sync);document.addEventListener('visibilitychange',onVis);
  return()=>{alive=false;window.removeEventListener('focus',sync);document.removeEventListener('visibilitychange',onVis)}},[authed]);
 const upd=fn=>setSt(s=>{const n=JSON.parse(JSON.stringify(s));fn(n);return n});
 useEffect(()=>{if(!authed)return;upd(s=>{s.review=s.review||{};
   STEPS.forEach(step=>{if(s.done[step.id]&&!s.review[step.id+'-0'])ensureExposure(s,step)});
   (s.customCourses||[]).forEach(c=>c.steps.forEach(step=>{const full={...step,id:c.id+step.id};if(s.done[full.id]&&!s.review[full.id+'-0'])ensureExposure(s,full)}));
 })},[authed]);
 const addScore=(n,label)=>upd(s=>{s.scores.push({date:today(),points:n,label})});
 const points=st.scores.reduce((a,b)=>a+b.points,0);
 const doneCount=STEPS.filter(s=>st.done[s.id]).length;
 const current=STEPS.find(s=>!st.done[s.id])||STEPS[STEPS.length-1];
 const streak=useMemo(()=>{let c=0,d=new Date();while(st.checkins[d.toISOString().slice(0,10)]){c++;d.setDate(d.getDate()-1)}return c},[st.checkins]);
 const week=useMemo(()=>{const a=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=d.toISOString().slice(0,10);a.push({d:'SMTWTFS'[d.getDay()],min:st.sessions.filter(x=>x.date===k).reduce((x,y)=>x+y.minutes,0)})}return a},[st.sessions]);
 const grade=useMemo(()=>{const a=[];for(let i=11;i>=0;i--){const d=new Date();d.setMonth(d.getMonth()-i);const k=d.toISOString().slice(0,7);a.push(st.scores.filter(x=>x.date.startsWith(k)).reduce((x,y)=>x+y.points,0))}return a},[st.scores]);
 const accuracy=(()=>{const a=Object.values(st.answers);return a.length?Math.round(a.filter(x=>x.correct).length/a.length*100):0})();
 function checkin(){if(st.checkins[today()])return;upd(s=>{s.checkins[today()]=true;s.scores.push({date:today(),points:5,label:'Hazri'})})}
 function startTimer(min){clearInterval(tick.current);setTimer(min);setLeft(min*60);tick.current=setInterval(()=>setLeft(l=>{if(l<=1){clearInterval(tick.current);upd(s=>{s.sessions.push({date:today(),minutes:min});s.scores.push({date:today(),points:min,label:'Focus '+min+' min'})});setTimer(null);return 0}return l-1}),1000)}
 const nav=[['dashboard',LayoutDashboard,'Dashboard'],['course',BookOpen,'My classes'],['revision',RotateCcw,'Revision'],['scores',BarChart3,'Scores & Hazri'],['saved',Bookmark,'Saved Videos']];
 if(authed===null)return(<div className="loginwrap"><Character size={150} variant="wave"/></div>);
 if(!authed)return(<Login onIn={()=>setAuthed(true)}/>);
 return(<div className="shell">
  <aside className="side"><div className="logo"><span className="coptic">ϣⲡⲏⲣⲉ</span> <span className="pink">Me</span></div>
   {nav.map(([v,I,l])=><button key={v} className={view===v?'nav on':'nav'} onClick={()=>{setView(v);setOpenStep(null)}}><I size={18}/>{l}</button>)}
   <button className="nav" onClick={()=>setView('scores')}><Settings size={18}/>Settings</button>
   <button className="nav" onClick={async()=>{await logout();setAuthed(false)}}><LogOut size={18}/>Logout</button>
   <div className="sidecard"><Character size={118} variant="study"/><b>{streak} din streak</b><span>Roz sirf 25 minute. Bas itna hi, bhai.</span>
   <button className="btn grad" onClick={checkin}>{st.checkins[today()]?'Hazri lag gayi ✓':'Aaj ki hazri lagao'}</button></div>
   <div className="tiny">{supabaseOn?'Supabase connected':'Local mode — Supabase env lagte hi sync on'}</div></aside>
  <main>
   {view==='dashboard'&&<Dashboard {...{st,points,doneCount,current,week,grade,accuracy,streak,checkin,startTimer,timer,left,setView,setOpenStep,upd}}/>}
   {view==='course'&&!openStep&&<Course st={st} open={s=>setOpenStep(s)}/>}
   {view==='course'&&openStep&&<StepView step={openStep} st={st} upd={upd} back={()=>setOpenStep(null)} videoId={VIDEO_ID}/>}
   {view==='revision'&&<Revision st={st} upd={upd}/>}
   {view==='scores'&&<Scores st={st} points={points} accuracy={accuracy}/>}
   {view==='saved'&&<Saved st={st} upd={upd}/>}
  </main>
  <nav className="bottomnav">{nav.map(([v,I,l])=><button key={v} className={view===v?'on':''} onClick={()=>{setView(v);setOpenStep(null)}}><I size={20}/><span>{l.split(' ')[0]}</span></button>)}</nav>
 </div>)}

function Dashboard(p){const dsa=DSA[new Date().getDate()%DSA.length];const [sel,setSel]=useState(null);
 const maxG=Math.max(...p.grade,50),maxW=Math.max(...p.week.map(x=>x.min),25);
 const pts=p.grade.map((v,i)=>`${i*36},${88-Math.min(76,v/maxG*76)}`).join(' ');
 const ghost=p.grade.map((_,i)=>`${i*36},${78-i*4.6-Math.sin(i*1.1)*7}`).join(' ');
 const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const now=new Date();const mlabels=p.grade.map((_,i)=>months[(now.getMonth()-11+i+12)%12]);
 const pct=Math.round(p.doneCount/36*100);
 const legend=[['SQL','#ec4899',35],['Python','#8b5cf6',25],['Cloud','#38bdf8',20],['Git & Bash','#f59e0b',20]];
 const upcoming=STEPS.filter(s=>!p.st.done[s.id]).slice(1,4);
 let unlocked=true;const stepStates=STEPS.slice(Math.max(0,p.current.n-3),p.current.n+2);
 return(<div>
 <header className="topbar"><div className="avatar">M</div><div className="grow"><h1>Hi, Muhammad</h1><p className="muted">Data Engineering Bootcamp · Din {p.streak+1} · aaj ka sirf ek kaam</p></div>
  <div className="search"><Search size={16}/><input placeholder="Search step, topic…" aria-label="Search" onKeyDown={e=>{if(e.key==='Enter')p.setView('course')}}/></div>
  <button className="iconbtn" aria-label="Notifications" onClick={p.checkin}><Bell size={18}/></button>
  <div className="pill"><Flame size={16}/> {p.streak} din streak</div></header>
 <div className="dashgrid"><div className="dashmain">
 <section className="hero"><div><span className="kicker">AAJ KA SIRF EK KAAM · 25 MINUTE</span><h2>{p.current.title}</h2>
  <p>Step {p.current.n}/36 · video {fmt(p.current.start)} se · lab + sawal sahi = tick, pehle nahi</p>
  <div className="herotrack"><div style={{width:pct+'%'}}/></div>
  <div className="row"><button className="btn white" onClick={()=>{p.setView('course');p.setOpenStep(p.current)}}><Play size={16}/> Shuru karo</button>
  <button className="btn ghost" onClick={p.checkin}><CalendarCheck size={16}/>{p.st.checkins[today()]?'Hazir ✓':'Hazri lagao'}</button>
  <span className="btn ghost"><Timer size={16}/> Timer 25:00</span></div></div>
  <Character size={190} variant="wave"/></section>
 <div className="stat3">
  <div className="card stat"><div className="statnum">{pct}%</div><span className="muted">COURSE</span></div>
  <div className="card stat"><div className="statnum">{p.points.toLocaleString()}</div><span className="muted">SCORE</span></div>
  <div className="card stat"><div className="statnum green">{p.st.checkins[today()]?'Hazir ✓':'—'}</div><span className="muted">AAJ KI HAZRI</span></div>
 </div>
 <div className="card"><div className="cardhead"><h3>Monthly Grade</h3><span className="muted">Score {p.points} · accuracy {p.accuracy}%</span></div>
  <svg viewBox="0 0 400 118" className="chart" role="img" aria-label="Monthly grade chart"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ec4899" stopOpacity=".8"/><stop offset="1" stopColor="#8b5cf6" stopOpacity=".04"/></linearGradient><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stopColor="#8b5cf6"/><stop offset="1" stopColor="#38bdf8"/></linearGradient></defs>
  {[18,42,66,90].map(y=><line key={y} x1="0" x2="400" y1={y} y2={y} stroke="#38244d" strokeDasharray="3 4"/>)}
  <polygon points={`0,96 ${ghost} 396,96`} fill="url(#ag)" opacity=".55"/>
  <polyline points={ghost} fill="none" stroke="url(#gg)" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round"/>
  <polyline points={pts} fill="none" stroke="#f472b6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
  {p.grade.map((v,i)=><circle key={i} cx={i*36} cy={88-Math.min(76,v/maxG*76)} r={i===11?5:3} fill="#fff" stroke="#ec4899" strokeWidth="2.5"/>)}
  <text x="238" y="20" fill="#c4b5fd" fontSize="10" fontWeight="700">target curve</text>
  <text x="330" y="78" fill="#f9a8d4" fontSize="10" fontWeight="700">tum yahan ho</text>
  {mlabels.map((m,i)=><text key={i} x={Math.min(i*36,378)} y="114" fill="#b8a8cc" fontSize="9">{m}</text>)}</svg>
  <p className="muted chartnote">Dashed line tumhara target hai — roz ke points se pink line usay pakray gi.</p></div>
 <div className="grid2">
  <div className="card"><h3>Weekly Spent Hours</h3><div className="bars">{p.week.map((x,i)=><div key={i} className="barwrap"><div className="bar" style={{height:Math.max(6,x.min/maxW*90),background:`linear-gradient(180deg,${['#38bdf8','#8b5cf6','#ec4899','#f59e0b','#4ade80','#f472b6','#60a5fa'][i]},#8b5cf6)`}}/><span>{x.d}</span></div>)}</div><span className="muted">Is haftay {p.week.reduce((a,b)=>a+b.min,0)} minute focus</span></div>
  <div className="card"><h3>Total Improvement</h3><div className="donutrow"><div className="donut" style={{background:`conic-gradient(#ec4899 0 35%,#8b5cf6 35% 60%,#38bdf8 60% 80%,#f59e0b 80% 100%)`}}><div>{pct}%<small>Average</small></div></div>
   <div className="legend">{legend.map(([l,c,v])=><div key={l}><i style={{background:c}}/><span>{l}</span><b>{v}%</b></div>)}</div></div>
   <span className="muted">{p.doneCount}/36 steps complete</span></div>
 </div>
 <div className="card"><h3>Steps — tarteeb se</h3>
  {stepStates.map(s=>{const done=p.st.done[s.id],cur=s.id===p.current.id;
   return(<div key={s.id} className="steprow">{done?<CheckCircle2 className="green"/>:cur?<Play className="pinkicon"/>:<Lock className="muted"/>}
   <span className={done||cur?'':'muted'}>{done?'':' '}<b>Step {s.n}:</b> {s.title}</span>{cur&&<b className="pink">← aaj</b>}</div>)})}
  <button className="btn grad" style={{marginTop:10}} onClick={()=>p.setView('course')}>Saaray steps <ArrowRight size={15}/></button></div>
 <div className="grid2">
  <div className="card"><h3><Timer size={17}/> Focus Timer</h3>{p.timer?<div className="big">{Math.floor(p.left/60)}:{String(p.left%60).padStart(2,'0')}</div>:
   <div className="row">{[10,25,50].map(m=><button key={m} className="btn grad" onClick={()=>p.startTimer(m)}>{m} min</button>)}</div>}
   <h3 style={{marginTop:18}}><Brain size={17}/> Aaj ka DSA sawal</h3><p>{dsa.q}</p>
   {dsa.options.map((o,i)=><button key={i} className={'opt '+(sel===i?(i===dsa.answer?'right':'wrong'):'')} onClick={()=>{if(p.st.dsa[today()])return;setSel(i);p.upd(s=>{s.dsa[today()]=i===dsa.answer;if(i===dsa.answer)s.scores.push({date:today(),points:10,label:'DSA sahi'})})}}>{o}</button>)}
   {p.st.dsa[today()]!==undefined&&<p className="muted">{p.st.dsa[today()]?'Sahi jawab, +10 points':'Galat — sahi jawab seekh liya, kal phir'}</p>}</div>
  <div className="card"><h3>Important Feed</h3><div className="feed"><span className="spill pink">Aaj</span><div><b>{p.current.title}</b><p className="muted">Lab test pass + sawal + code sahi karo, tick lo. Project ho to link approval ke liye bhejo.</p></div></div>
   <div className="feed"><span className="spill violet">SQ3R</span><div><b>Review + Revision</b><p className="muted">{dueReviews(p.st).length?dueReviews(p.st).length+' sawal due hain — Revision screen mein karo.':'Abhi kuch due nahi. Review 24 ghante baad, Revision 1 week baad ayega.'}</p></div></div></div>
 </div>
 <h3 className="sectitle">Upcoming Courses</h3>
 <div className="grid3">{upcoming.map((s,i)=><div key={s.id} className={'card upcoming g'+i}>{i===1&&<Character size={72} variant="celebrate"/>}<b>Step {s.n}</b><p>{s.title}</p><span>Video {fmt(s.start)} se · lab + sawal</span></div>)}</div>
 <div className="feat4">
  {[['Lab + DSA','Har step ke neeche lab, chhota DSA sawal, visual diagram',FlaskConical],['Roz revision','Purane topics se sawal roz',RotateCcw],['Saved videos','Link save karo, decide ho to full course',Bookmark],['Scores & hazri','Roz ka log aur attendance',BarChart3]].map(([t,d,I])=>
  <div key={t} className="card feat"><I className="pinkicon"/><b>{t}</b><span className="muted">{d}</span></div>)}
 </div>
 </div>
 <aside className="dashside">
  <div className="card"><div className="cardhead"><h3>Schedule</h3><span className="muted">Week · Day</span></div>
   <div className="schedtimes"><span>9.00</span><span>10.00</span><span>11.00</span><span>12.00</span><span>1.00</span><span>2.00</span></div>
   {[['Mon','Bootcamp step','pink',8],['Tue','Lab practice','violet',30],['Wed','Revision','blue',18],['Thu','Project work','pink',42],['Fri','DSA + quiz','violet',24],['Sat','Weekly review','blue',36]].map(([d,t,c,off])=>
   <div key={d} className="schedrow"><span className="sday">{d}</span><span className={'spill '+c} style={{marginLeft:off+'%'}}>{t}</span></div>)}</div>
  <div className="card"><div className="cardhead"><h3>Ongoing Courses</h3><span className="muted">Status</span></div>
   <div className="prog"><span>Data Engineering Bootcamp</span><b>{pct}%</b></div><div className="track"><div style={{width:pct+'%'}}/></div>
   {p.st.customCourses.map(c=>{const cp=Math.round(c.steps.filter(s=>p.st.done[c.id+s.id]).length/c.steps.length*100);
   return(<div key={c.id}><div className="prog"><span>{c.title}</span><b>{cp}%</b></div><div className="track"><div style={{width:cp+'%'}}/></div></div>)})}
   {!p.st.customCourses.length&&<p className="muted">Saved video se full course launch karo, yahan nazar ayega.</p>}</div>
  <div className="card bettercard"><Character size={130} variant="point"/><b>Do you want to get better results?</b><p className="muted">Roz ek step, hazri, revision. Bas yehi formula hai.</p>
   <button className="btn grad" onClick={()=>{p.setView('course');p.setOpenStep(p.current)}}>Upgrade — aaj ka step</button></div>
 </aside>
 </div></div>)}


function Course({st,open}){let unlocked=true;return(<div><div className="pagehead"><div><h1>My Course</h1><p className="muted">Sakht rule: topic complete kiye baghair aage nahi. Project tabhi tick jab link approve ho.</p></div><Character size={104} variant="point"/></div>
 <div className="steps">{STEPS.map(s=>{const done=st.done[s.id],can=unlocked;if(!done)unlocked=false;const sub=st.submissions[s.id];
  return(<button key={s.id} disabled={!can} className={'step '+(done?'done':can?'current':'locked')} onClick={()=>open(s)}>
   {done?<CheckCircle2 className="green"/>:can?<Play className="pinkicon"/>:<Lock className="muted"/>}
   <span className="grow"><b>Step {s.n}: {s.title}</b><small>{fmt(s.start)} · lab playground + 2 sawal + code{s.project?' · PROJECT':''}{sub?' · '+sub.status:''}</small></span>
   <ChevronRight/></button>)})}</div></div>)}

function StepView({step,st,upd,back,videoId}){
 const [sel,setSel]=useState(()=>{const o={};step.questions.forEach((q,i)=>{const a=st.answers[step.id+'-'+i];if(a&&a.selected!==undefined)o[i]=a.selected});return o});
 const [link,setLink]=useState('');const [explain,setExplain]=useState('');
 const lab=st.lab[step.id];const sub=st.submissions[step.id];
 const allRight=step.questions.every((q,i)=>sel[i]===q.answer||st.answers[step.id+'-'+i]?.correct);
 const allCode=step.questions.every((q,i)=>st.codeAnswers?.[step.id+'-code'+i]?.correct);
 useEffect(()=>{upd(s=>ensureExposure(s,step))},[step.id]);
 function complete(){upd(s=>{ensureExposure(s,step);if(!s.done[step.id]){s.done[step.id]=true;s.scores.push({date:today(),points:step.project?50:20,label:'Step '+step.n+' complete'})}})}
 return(<div><button className="btn ghost" onClick={back}>← Wapas</button>
 <h1>Step {step.n}: {step.title}</h1>
 <div className="card"><h3><Sparkles size={17}/> Survey + Question pehle</h3>
 <p className="muted">Video se pehle ye sawal zehen mein rakho, jawab video + lab mein milega:</p>
 {step.questions.map((q,i)=><p key={i}><b>{i+1}.</b> {q.q}</p>)}</div>
 <div className="video"><iframe title="video" src={`https://www.youtube.com/embed/${videoId}?start=${step.start}&rel=0`} allowFullScreen/></div>
 <p className="muted">Read: video {fmt(step.start)} se shuru hoti hai. Poori video dekhni ho to YouTube par kholo. <a href={`https://youtu.be/${videoId}?t=${step.start}`} target="_blank" rel="noreferrer">YouTube <ExternalLink size={13}/></a></p>
 <Sq3rCard step={step} st={st}/>
 <LabPlayground step={step} st={st} upd={upd}/>
 <div className="card"><h3><ListChecks size={17}/> Check sawal + code sawal — dono sahi lazmi</h3>
 {step.questions.map((q,qi)=><div key={qi} className="qblock"><p><b>{qi+1}. {q.q}</b></p>{q.options.map((o,i)=>
  <button key={i} className={'opt '+(sel[qi]===i?(i===q.answer?'right':'wrong'):'')} onClick={()=>{setSel({...sel,[qi]:i});upd(s=>{ensureExposure(s,step);s.answers[step.id+'-'+qi]={correct:i===q.answer,selected:i}})}}>{o}</button>)}
  <CodeQuestion step={step} qi={qi} st={st} upd={upd}/></div>)}
 </div>
 {step.project&&<div className="card"><h3><Upload size={17}/> {step.project.name} — submit karo</h3>
  {sub?<p>Status: <b>{sub.status}</b>{sub.feedback?' — '+sub.feedback:''}<br/><a href={sub.link} target="_blank" rel="noreferrer">{sub.link}</a></p>:
  <><input className="in" placeholder="GitHub project link" value={link} onChange={e=>setLink(e.target.value)}/>
  <textarea className="in" placeholder="Explain-back: apne alfaaz mein batao kya banaya, kaise kaam karta hai" value={explain} onChange={e=>setExplain(e.target.value)}/>
  <button className="btn grad" disabled={!link.includes('github.com')||explain.length<20} onClick={()=>upd(s=>{s.submissions[step.id]={link,explain,status:'pending',date:today()}})}>Approval ke liye bhejo</button>
  <p className="muted">Link Buraq approve karega tabhi project tick hoga aur agla topic khulega. Chat mein bata dena ke submit kar diya.</p></>}
  {sub&&sub.status==='rejected'&&<button className="btn ghost" onClick={()=>upd(s=>{delete s.submissions[step.id]})}>Theek karke dobara bhejo</button>}
 </div>}
 {st.done[step.id]?<div className="card greenbox"><CheckCircle2/> Step complete — tick mil gaya. Review 24 ghante baad, Revision 1 week baad Revision screen mein ayega.</div>:
 <button className="btn grad bigbtn" disabled={!lab||!allRight||!allCode||(step.project&&sub?.status!=='approved')} onClick={complete}>
  {!lab?'Pehle lab test pass karo':!allRight?'Saaray sawal sahi karo':!allCode?'Har sawal ka code bhi sahi likho':step.project&&sub?.status!=='approved'?'Project approval ka wait karo':'Step complete karo — tick lo'}</button>}
 </div>)}

function Revision({st,upd}){
 const stepMap={};STEPS.forEach(s=>stepMap[s.id]=s);
 (st.customCourses||[]).forEach(c=>c.steps.forEach(s=>{stepMap[c.id+s.id]={...s,id:c.id+s.id}}));
 const due=dueReviews(st);const upcoming=upcomingReviews(st);
 const [session,setSession]=useState([]);
 useEffect(()=>{setSession(prev=>{const have=new Set(prev.map(x=>x.key+'-'+x.stage));
   const add=due.filter(d=>!have.has(d.key+'-'+d.stage)).map(d=>({key:d.key,stage:d.stage}));
   return add.length?[...prev,...add]:prev})},[due.length]);
 if(!Object.keys(st.review||{}).length)return(<div><h1>SQ3R Revision</h1><div className="card emptystate"><Character size={150} variant="think"/><b>Abhi revision khaali hai</b><p className="muted">Pehla step kholo — Survey, Question, Read ke baad Review 24 ghante baad aur Revision 1 week baad yahan ayega.</p></div></div>);
 return(<div><div className="pagehead"><div><h1>SQ3R Review + Revision</h1><p className="muted">Review = pehli dafa ke 24 ghante baad · Revision = 1 week baad. Sahi jawab + code = points aur hazri.</p></div><Character size={104} variant="think"/></div>
 {!session.length&&<div className="card emptystate"><Character size={130} variant="celebrate"/><b>Abhi kuch due nahi — shabash!</b>
 <p className="muted">{upcoming.length?'Agla due: '+fmtDue(upcoming[0].dueAt)+' ('+(upcoming[0].stage===1?'Review':'Revision')+')':'Saaray Review + Revision ho gaye.'}</p></div>}
 {session.map(item=>{const r=st.review[item.key];if(!r)return null;const step=stepMap[r.stepId];if(!step)return null;
   return(<ReviewItem key={item.key+'-'+item.stage} item={item} r={r} step={step} st={st} upd={upd}/>)})}
 {!!upcoming.length&&<div className="card"><h3>Aane walay due</h3>{upcoming.slice(0,6).map(u=>{const step=stepMap[u.stepId];return(<div key={u.key} className="sched"><span>{step?step.title:u.stepId} — {u.stage===1?'Review (24h)':'Revision (7 din)'}</span><b className="pink">{fmtDue(u.dueAt)}</b></div>)})}</div>}
 </div>)}

function ReviewItem({item,r,step,st,upd}){
 const q=step.questions[r.qi];const [sel,setSel]=useState(null);const doneRef=useRef(false);
 const codeKey=item.key+'-stage'+item.stage;
 const codeDone=!!st.codeAnswers?.[codeKey]?.correct;
 const finished=(r.stage>item.stage)||(item.stage===2&&r.stage>=3);
 useEffect(()=>{
   if(finished||doneRef.current)return;
   if(sel===q.answer&&codeDone){doneRef.current=true;
     upd(s=>{const cur=s.review[item.key];if(!cur||cur.stage!==item.stage)return;
       if(item.stage===1){cur.stage=2;cur.reviewDoneAt=Date.now()}else{cur.stage=3;cur.revisionDoneAt=Date.now()}
       s.scores.push({date:today(),points:item.stage===1?5:10,label:(item.stage===1?'Review':'Revision')+' sahi Step '+step.n});
       if(!s.checkins[today()]){s.checkins[today()]=true;s.scores.push({date:today(),points:5,label:'Hazri'})}
     });}
 },[sel,codeDone]);
 if(finished)return(<div className="card greenbox"><CheckCircle2/> {item.stage===1?'Review':'Revision'} ho gaya — {step.title}. {item.stage===1?'Revision 1 week par ayega.':'Ye topic pakka ho gaya!'}</div>);
 return(<div className="card"><small className="muted">{item.stage===1?'REVIEW · 24 ghante baad':'REVISION · 1 week baad'} · {step.title}</small>
 <p><b>{q.q}</b></p>
 {q.options.map((o,i)=><button key={i} className={'opt '+(sel===i?(i===q.answer?'right':'wrong'):'')} onClick={()=>{setSel(i);if(i!==q.answer)upd(s=>{if(s.review[item.key])s.review[item.key].attempts=(s.review[item.key].attempts||0)+1})}}>{o}</button>)}
 {sel!==null&&sel!==q.answer&&<p className="muted">Galat — dobara socho, sahi jawab tak yahin rahega.</p>}
 <CodeQuestion step={step} qi={r.qi} st={st} upd={upd} stateKey={codeKey} scoreLabel={(item.stage===1?'Review':'Revision')+' code Step '+step.n}/>
 </div>)}

function Scores({st,points,accuracy}){const days=[];for(let i=27;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(d.toISOString().slice(0,10))}
 return(<div><div className="pagehead"><div><h1>Scores & Hazri Log</h1><p className="muted">Tumhari mehnat ka record — har point kamaaya hua hai.</p></div><Character size={112} variant="celebrate"/></div><div className="grid3">
 <div className="card center"><Trophy className="pinkicon"/><div className="big">{points}</div><span className="muted">Total points</span></div>
 <div className="card center"><Target className="pinkicon"/><div className="big">{accuracy}%</div><span className="muted">Sawal accuracy</span></div>
 <div className="card center"><Clock className="pinkicon"/><div className="big">{st.sessions.reduce((a,b)=>a+b.minutes,0)}</div><span className="muted">Focus minutes</span></div></div>
 <div className="card"><h3>28 din hazri calendar</h3><div className="cal">{days.map(d=><div key={d} className={'day '+(st.checkins[d]?'on':'')} title={d}>{d.slice(8)}</div>)}</div></div>
 <div className="card"><h3>Score entries</h3>{[...st.scores].reverse().slice(0,30).map((s,i)=><div key={i} className="sched"><span>{s.date} · {s.label}</span><b className="pink">+{s.points}</b></div>)}
 {!st.scores.length&&<div className="emptystate"><Character size={110} variant="celebrate"/><p className="muted">Abhi koi entry nahi — hazri se shuru karo, trophy tumhari hai.</p></div>}</div></div>)}

function Saved({st,upd}){const [url,setUrl]=useState('');const [title,setTitle]=useState('');
 const vid=u=>{const m=u.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{6,})/);return m?m[1]:null};
 return(<div><div className="pagehead"><div><h1>Saved Videos</h1><p className="muted">Jo video/course pasand aaye, link save karo. Decide ho jaye to full course launch karo — labs, sawal, DSA, project ke saath.</p></div><Character size={112} variant="save"/></div>
 <div className="card"><input className="in" placeholder="YouTube link" value={url} onChange={e=>setUrl(e.target.value)}/>
 <input className="in" placeholder="Naam (optional)" value={title} onChange={e=>setTitle(e.target.value)}/>
 <button className="btn grad" disabled={!vid(url)} onClick={()=>{upd(s=>s.saved.push({id:Date.now()+'',url,vid:vid(url),title:title||'Saved video'}));setUrl('');setTitle('')}}><Plus size={16}/> Save karo</button></div>
 {st.saved.map(v=><div className="card savedrow" key={v.id}><img src={`https://img.youtube.com/vi/${v.vid}/mqdefault.jpg`} alt=""/><div className="grow"><b>{v.title}</b><p className="muted">{v.url}</p></div>
 <button className="btn grad" onClick={()=>upd(s=>{s.customCourses.push({id:'cc'+v.id,title:v.title,vid:v.vid,steps:CUSTOM_STEPS(v.title)});s.saved=s.saved.filter(x=>x.id!==v.id)})}><GraduationCap size={16}/> Full course launch</button></div>)}
 {!st.saved.length&&!st.customCourses.length&&<div className="card emptystate"><Character size={140} variant="save"/><b>Koi video save nahi abhi</b><p className="muted">Pasandeeda course ka link upar daalo, bookmark dost sambhaal lega.</p></div>}
 {st.customCourses.map(c=><CustomCourse key={c.id} c={c} st={st} upd={upd}/>)}</div>)}

function CustomCourse({c,st,upd}){const [open,setOpen]=useState(null);let unlocked=true;
 if(open)return <StepView step={{...open,id:c.id+open.id}} st={st} upd={upd} back={()=>setOpen(null)} videoId={c.vid}/>;
 return(<div className="card"><h3>{c.title}</h3>{c.steps.map(s=>{const id=c.id+s.id,done=st.done[id],can=unlocked;if(!done)unlocked=false;
 return(<button key={s.id} disabled={!can} className={'step '+(done?'done':can?'current':'locked')} onClick={()=>setOpen(s)}>
 {done?<CheckCircle2 className="green"/>:can?<Play className="pinkicon"/>:<Lock className="muted"/>}<span className="grow"><b>{s.title}</b></span><ChevronRight/></button>)})}</div>)}
