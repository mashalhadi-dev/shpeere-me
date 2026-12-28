import React,{useEffect,useMemo,useRef,useState} from 'react';
import {LayoutDashboard,BookOpen,Bookmark,BarChart3,CalendarCheck,FlaskConical,Lock,CheckCircle2,Play,Timer,Flame,Trophy,RotateCcw,Brain,Upload,ChevronRight,Clock,Target,Sparkles,Plus,ExternalLink,GraduationCap,ListChecks} from 'lucide-react';
import {STEPS,DSA,CUSTOM_STEPS,VIDEO_ID} from './data.js';
import {load,save,pullSupabase,supabaseOn} from './store.js';

const today=()=>new Date().toISOString().slice(0,10);
const fmt=s=>`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
function Character({size=110}){return(<svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="34" r="20" fill="#fbbf24"/><path d="M38 30a22 22 0 0 1 44 0l-6-14a26 26 0 0 0-32 0z" fill="#312e81"/><circle cx="53" cy="34" r="3" fill="#1e1b2e"/><circle cx="67" cy="34" r="3" fill="#1e1b2e"/><path d="M52 44q8 6 16 0" stroke="#1e1b2e" strokeWidth="3" fill="none" strokeLinecap="round"/><path d="M30 112c2-26 14-40 30-40s28 14 30 40z" fill="url(#g)"/><rect x="44" y="84" width="32" height="22" rx="4" fill="#1e1b2e"/><rect x="48" y="88" width="24" height="14" rx="2" fill="#38bdf8"/><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stopColor="#ec4899"/><stop offset=".55" stopColor="#8b5cf6"/><stop offset="1" stopColor="#3b82f6"/></linearGradient></defs></svg>)}

export default function App(){
 const [st,setSt]=useState(load); const [view,setView]=useState('dashboard'); const [openStep,setOpenStep]=useState(null);
 const [timer,setTimer]=useState(null); const [left,setLeft]=useState(0); const tick=useRef(null);
 useEffect(()=>{save(st)},[st]);
 useEffect(()=>{pullSupabase().then(r=>{if(r&&Object.keys(r).length)setSt(s=>({...s,...r}))})},[]);
 const upd=fn=>setSt(s=>{const n=JSON.parse(JSON.stringify(s));fn(n);return n});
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
 const nav=[['dashboard',LayoutDashboard,'Dashboard'],['course',BookOpen,'My Course'],['revision',RotateCcw,'Revision'],['scores',BarChart3,'Scores & Hazri'],['saved',Bookmark,'Saved Videos']];
 return(<div className="shell">
  <aside className="side"><div className="logo"><span className="coptic">ϣⲡⲏⲣⲉ</span> <span className="pink">Me</span></div>
   {nav.map(([v,I,l])=><button key={v} className={view===v?'nav on':'nav'} onClick={()=>{setView(v);setOpenStep(null)}}><I size={18}/>{l}</button>)}
   <div className="sidecard"><Character size={86}/><b>{streak} din streak</b><span>Roz hazri lagao, streak mat todo.</span>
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
 const maxG=Math.max(...p.grade,10),maxW=Math.max(...p.week.map(x=>x.min),10);
 const pts=p.grade.map((v,i)=>`${i*36},${90-v/maxG*80}`).join(' ');
 return(<div><header className="head"><div><h1>Hi, Muhammad</h1><p>Data Engineering Bootcamp · aaj ka sirf ek kaam</p></div>
  <div className="pill"><Flame size={16}/> {p.streak} din streak</div></header>
 <section className="hero"><div><span className="kicker">AAJ KA SIRF EK KAAM</span><h2>{p.current.title}</h2>
  <p>Step {p.current.n}/36 · video {fmt(p.current.start)} se · lab + sawal sahi = tick</p>
  <div className="row"><button className="btn white" onClick={()=>{p.setView('course');p.setOpenStep(p.current)}}><Play size={16}/> Shuru karo</button>
  <button className="btn ghost" onClick={p.checkin}><CalendarCheck size={16}/>{p.st.checkins[today()]?'Hazir ✓':'Hazri lagao'}</button></div></div>
  <Character size={150}/></section>
 <div className="grid3">
  <div className="card"><h3>Study Grade</h3><svg viewBox="0 0 400 100" className="chart"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ec4899" stopOpacity=".8"/><stop offset="1" stopColor="#8b5cf6" stopOpacity=".05"/></linearGradient></defs><polygon points={`0,100 ${pts} 396,100`} fill="url(#ag)"/><polyline points={pts} fill="none" stroke="#f472b6" strokeWidth="3"/></svg><span className="muted">Score {p.points} · accuracy {p.accuracy}%</span></div>
  <div className="card"><h3>Weekly Spent Hours</h3><div className="bars">{p.week.map((x,i)=><div key={i} className="barwrap"><div className="bar" style={{height:Math.max(6,x.min/maxW*90)}}/><span>{x.d}</span></div>)}</div><span className="muted">Is haftay {p.week.reduce((a,b)=>a+b.min,0)} minute</span></div>
  <div className="card center"><h3>Total Improvement</h3><div className="donut" style={{background:`conic-gradient(#ec4899 ${p.doneCount/36*360}deg,#3b2d4d 0)`}}><div>{Math.round(p.doneCount/36*100)}%</div></div><span className="muted">{p.doneCount}/36 steps complete</span></div>
 </div>
 <div className="grid2">
  <div className="card"><h3><Timer size={17}/> Focus Timer</h3>{p.timer?<div className="big">{Math.floor(p.left/60)}:{String(p.left%60).padStart(2,'0')}</div>:
   <div className="row">{[10,25,50].map(m=><button key={m} className="btn grad" onClick={()=>p.startTimer(m)}>{m} min</button>)}</div>}
   <h3 style={{marginTop:18}}><Brain size={17}/> Aaj ka DSA sawal</h3><p>{dsa.q}</p>
   {dsa.options.map((o,i)=><button key={i} className={'opt '+(sel===i?(i===dsa.answer?'right':'wrong'):'')} onClick={()=>{if(p.st.dsa[today()])return;setSel(i);p.upd(s=>{s.dsa[today()]=i===dsa.answer;if(i===dsa.answer)s.scores.push({date:today(),points:10,label:'DSA sahi'})})}}>{o}</button>)}
   {p.st.dsa[today()]!==undefined&&<p className="muted">{p.st.dsa[today()]?'Sahi jawab, +10 points':'Galat — sahi jawab seekh liya, kal phir'}</p>}</div>
  <div className="card"><h3>Schedule</h3>{[['Mon','Bootcamp step','pink'],['Tue','Lab practice','violet'],['Wed','Revision','blue'],['Thu','Project work','pink'],['Fri','DSA + quiz','violet'],['Sat','Weekly review','blue']].map(([d,t,c])=><div key={d} className="sched"><span>{d}</span><span className={'spill '+c}>{t}</span></div>)}
   <h3 style={{marginTop:16}}>Ongoing Courses</h3>
   <div className="prog"><span>Data Engineering Bootcamp</span><b>{Math.round(p.doneCount/36*100)}%</b></div><div className="track"><div style={{width:p.doneCount/36*100+'%'}}/></div>
   {p.st.customCourses.map(c=><div key={c.id}><div className="prog"><span>{c.title}</span><b>{Math.round(c.steps.filter(s=>p.st.done[c.id+s.id]).length/c.steps.length*100)}%</b></div><div className="track"><div style={{width:c.steps.filter(s=>p.st.done[c.id+s.id]).length/c.steps.length*100+'%'}}/></div></div>)}
   <div className="better"><Character size={70}/><div><b>Better results chahiye?</b><p>Roz ek step. Bas.</p></div></div></div>
 </div></div>)}

function Course({st,open}){let unlocked=true;return(<div><h1>My Course</h1><p className="muted">Sakht rule: topic complete kiye baghair aage nahi. Project tabhi tick jab link approve ho.</p>
 <div className="steps">{STEPS.map(s=>{const done=st.done[s.id],can=unlocked;if(!done)unlocked=false;const sub=st.submissions[s.id];
  return(<button key={s.id} disabled={!can} className={'step '+(done?'done':can?'current':'locked')} onClick={()=>open(s)}>
   {done?<CheckCircle2 className="green"/>:can?<Play className="pinkicon"/>:<Lock className="muted"/>}
   <span className="grow"><b>Step {s.n}: {s.title}</b><small>{fmt(s.start)} · lab + 2 sawal{s.project?' · PROJECT':''}{sub?' · '+sub.status:''}</small></span>
   <ChevronRight/></button>)})}</div></div>)}

function StepView({step,st,upd,back,videoId}){const [sel,setSel]=useState({});const [link,setLink]=useState('');const [explain,setExplain]=useState('');
 const lab=st.lab[step.id];const sub=st.submissions[step.id];
 const allRight=step.questions.every((q,i)=>sel[i]===q.answer);
 function complete(){upd(s=>{s.done[step.id]=true;s.scores.push({date:today(),points:step.project?50:20,label:'Step '+step.n+' complete'})})}
 return(<div><button className="btn ghost" onClick={back}>← Wapas</button>
 <h1>Step {step.n}: {step.title}</h1>
 <div className="video"><iframe title="video" src={`https://www.youtube.com/embed/${videoId}?start=${step.start}&rel=0`} allowFullScreen/></div>
 <p className="muted">Video {fmt(step.start)} se shuru hoti hai. Poori video dekhni ho to YouTube par kholo. <a href={`https://youtu.be/${videoId}?t=${step.start}`} target="_blank" rel="noreferrer">YouTube <ExternalLink size={13}/></a></p>
 <div className="card"><h3><Sparkles size={17}/> Visual samjho</h3><div className="visual"><span>Source data</span><ChevronRight/><span>Pipeline</span><ChevronRight/><span>Table</span><ChevronRight/><span>Insight</span></div>
 <p className="muted">Is step ka khulasa: {step.title} — pehle dekho, phir haath se karo, phir sawal do.</p></div>
 <div className="card"><h3><FlaskConical size={17}/> Lab — haath se karo</h3><p>{step.lab}</p>
 <button className={'btn '+(lab?'grad':'ghost')} onClick={()=>upd(s=>{s.lab[step.id]=!s.lab[step.id]})}>{lab?'Lab ho gayi ✓':'Lab ho gayi, tick lagao'}</button></div>
 <div className="card"><h3><ListChecks size={17}/> Check sawal — sahi jawab lazmi</h3>
 {step.questions.map((q,qi)=><div key={qi}><p><b>{qi+1}. {q.q}</b></p>{q.options.map((o,i)=>
  <button key={i} className={'opt '+(sel[qi]===i?(i===q.answer?'right':'wrong'):'')} onClick={()=>{setSel({...sel,[qi]:i});upd(s=>{s.answers[step.id+'-'+qi]={correct:i===q.answer}})}}>{o}</button>)}</div>)}
 </div>
 {step.project&&<div className="card"><h3><Upload size={17}/> {step.project.name} — submit karo</h3>
  {sub?<p>Status: <b>{sub.status}</b>{sub.feedback?' — '+sub.feedback:''}<br/><a href={sub.link} target="_blank" rel="noreferrer">{sub.link}</a></p>:
  <><input className="in" placeholder="GitHub project link" value={link} onChange={e=>setLink(e.target.value)}/>
  <textarea className="in" placeholder="Explain-back: apne alfaaz mein batao kya banaya, kaise kaam karta hai" value={explain} onChange={e=>setExplain(e.target.value)}/>
  <button className="btn grad" disabled={!link.includes('github.com')||explain.length<20} onClick={()=>upd(s=>{s.submissions[step.id]={link,explain,status:'pending',date:today()}})}>Approval ke liye bhejo</button>
  <p className="muted">Link Buraq approve karega tabhi project tick hoga aur agla topic khulega. Chat mein bata dena ke submit kar diya.</p></>}
  {sub&&sub.status==='rejected'&&<button className="btn ghost" onClick={()=>upd(s=>{delete s.submissions[step.id]})}>Theek karke dobara bhejo</button>}
 </div>}
 {st.done[step.id]?<div className="card greenbox"><CheckCircle2/> Step complete — tick mil gaya</div>:
 <button className="btn grad bigbtn" disabled={!lab||!allRight||(step.project&&sub?.status!=='approved')} onClick={complete}>
  {!lab?'Pehle lab karo':!allRight?'Saaray sawal sahi karo':step.project&&sub?.status!=='approved'?'Project approval ka wait karo':'Step complete karo — tick lo'}</button>}
 </div>)}

function Revision({st,upd}){const learned=STEPS.filter(s=>st.done[s.id]);const qs=learned.flatMap(s=>s.questions.map(q=>({...q,step:s.title}))).slice(-6);
 const [sel,setSel]=useState({});
 if(!qs.length)return(<div><h1>Daily Revision</h1><div className="card">Abhi koi step complete nahi. Pehla step complete karo, phir roz yahan purane sawal ayenge.</div></div>);
 return(<div><h1>Daily Revision</h1><p className="muted">Seekhe hue topics se sawal — bhoolna mushkil.</p>
 {qs.map((q,qi)=><div className="card" key={qi}><small className="muted">{q.step}</small><p><b>{q.q}</b></p>
 {q.options.map((o,i)=><button key={i} className={'opt '+(sel[qi]===i?(i===q.answer?'right':'wrong'):'')} onClick={()=>{if(sel[qi]!==undefined)return;setSel({...sel,[qi]:i});if(i===q.answer)upd(s=>s.scores.push({date:today(),points:5,label:'Revision sahi'}))}}>{o}</button>)}</div>)}</div>)}

function Scores({st,points,accuracy}){const days=[];for(let i=27;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(d.toISOString().slice(0,10))}
 return(<div><h1>Scores & Hazri Log</h1><div className="grid3">
 <div className="card center"><Trophy className="pinkicon"/><div className="big">{points}</div><span className="muted">Total points</span></div>
 <div className="card center"><Target className="pinkicon"/><div className="big">{accuracy}%</div><span className="muted">Sawal accuracy</span></div>
 <div className="card center"><Clock className="pinkicon"/><div className="big">{st.sessions.reduce((a,b)=>a+b.minutes,0)}</div><span className="muted">Focus minutes</span></div></div>
 <div className="card"><h3>28 din hazri calendar</h3><div className="cal">{days.map(d=><div key={d} className={'day '+(st.checkins[d]?'on':'')} title={d}>{d.slice(8)}</div>)}</div></div>
 <div className="card"><h3>Score entries</h3>{[...st.scores].reverse().slice(0,30).map((s,i)=><div key={i} className="sched"><span>{s.date} · {s.label}</span><b className="pink">+{s.points}</b></div>)}
 {!st.scores.length&&<p className="muted">Abhi koi entry nahi — hazri se shuru karo.</p>}</div></div>)}

function Saved({st,upd}){const [url,setUrl]=useState('');const [title,setTitle]=useState('');
 const vid=u=>{const m=u.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{6,})/);return m?m[1]:null};
 return(<div><h1>Saved Videos</h1><p className="muted">Jo video/course pasand aaye, link save karo. Decide ho jaye to full course launch karo — labs, sawal, DSA, project ke saath.</p>
 <div className="card"><input className="in" placeholder="YouTube link" value={url} onChange={e=>setUrl(e.target.value)}/>
 <input className="in" placeholder="Naam (optional)" value={title} onChange={e=>setTitle(e.target.value)}/>
 <button className="btn grad" disabled={!vid(url)} onClick={()=>{upd(s=>s.saved.push({id:Date.now()+'',url,vid:vid(url),title:title||'Saved video'}));setUrl('');setTitle('')}}><Plus size={16}/> Save karo</button></div>
 {st.saved.map(v=><div className="card savedrow" key={v.id}><img src={`https://img.youtube.com/vi/${v.vid}/mqdefault.jpg`} alt=""/><div className="grow"><b>{v.title}</b><p className="muted">{v.url}</p></div>
 <button className="btn grad" onClick={()=>upd(s=>{s.customCourses.push({id:'cc'+v.id,title:v.title,vid:v.vid,steps:CUSTOM_STEPS(v.title)});s.saved=s.saved.filter(x=>x.id!==v.id)})}><GraduationCap size={16}/> Full course launch</button></div>)}
 {st.customCourses.map(c=><CustomCourse key={c.id} c={c} st={st} upd={upd}/>)}</div>)}

function CustomCourse({c,st,upd}){const [open,setOpen]=useState(null);let unlocked=true;
 if(open)return <StepView step={{...open,id:c.id+open.id}} st={st} upd={upd} back={()=>setOpen(null)} videoId={c.vid}/>;
 return(<div className="card"><h3>{c.title}</h3>{c.steps.map(s=>{const id=c.id+s.id,done=st.done[id],can=unlocked;if(!done)unlocked=false;
 return(<button key={s.id} disabled={!can} className={'step '+(done?'done':can?'current':'locked')} onClick={()=>setOpen(s)}>
 {done?<CheckCircle2 className="green"/>:can?<Play className="pinkicon"/>:<Lock className="muted"/>}<span className="grow"><b>{s.title}</b></span><ChevronRight/></button>)})}</div>)}
