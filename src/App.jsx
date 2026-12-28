import React,{useEffect,useId,useMemo,useRef,useState} from 'react';
import {LayoutDashboard,BookOpen,Bookmark,BarChart3,CalendarCheck,FlaskConical,Lock,CheckCircle2,Play,Timer,Flame,Trophy,RotateCcw,Brain,Upload,ChevronRight,Clock,Target,Sparkles,Plus,ExternalLink,GraduationCap,ListChecks,Search,Bell,Settings,LogOut,Smartphone,ArrowRight} from 'lucide-react';
import {STEPS,DSA,CUSTOM_STEPS,VIDEO_ID} from './data.js';
import {load,save,pullSupabase,supabaseOn} from './store.js';

const today=()=>new Date().toISOString().slice(0,10);
const fmt=s=>`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
function Character({size=110,variant='wave'}){const uid=useId().replace(/:/g,'');const g='g'+uid;
 const hood={wave:['#ec4899','#8b5cf6'],study:['#8b5cf6','#3b82f6'],celebrate:['#f59e0b','#ec4899'],think:['#3b82f6','#06b6d4'],point:['#06b6d4','#4ade80'],save:['#f472b6','#f59e0b']}[variant]||['#ec4899','#8b5cf6'];
 return(<svg className="character" width={size} height={size} viewBox="0 0 160 160" role="img" aria-label="Study dost character">
 <defs><linearGradient id={g} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={hood[0]}/><stop offset="1" stopColor={hood[1]}/></linearGradient></defs>
 <circle cx="80" cy="82" r="68" fill="#ffffff" opacity=".14"/><circle cx="80" cy="82" r="54" fill="#ffffff" opacity=".10"/>
 <path d="M22 132q58-16 116 0v10q-58 12-116 0z" fill="#1e1b2e" opacity=".28"/>
 {variant==='celebrate'&&<><path d="M24 34l4 10 10 1-8 7 2 10-9-6-9 6 2-10-8-7 10-1z" fill="#fbbf24"/><path d="M132 24l3 8 8 1-6 6 2 8-7-5-7 5 2-8-6-6 8-1z" fill="#4ade80"/><circle cx="140" cy="72" r="5" fill="#38bdf8"/><circle cx="18" cy="76" r="5" fill="#f472b6"/></>}
 {variant==='think'&&<><circle cx="128" cy="34" r="17" fill="#fff"/><circle cx="112" cy="52" r="8" fill="#fff"/><circle cx="102" cy="64" r="4" fill="#fff"/><text x="128" y="42" textAnchor="middle" fontSize="22" fontWeight="800" fill="#8b5cf6">?</text></>}
 {variant==='point'&&<><rect x="112" y="88" width="10" height="34" rx="3" fill="#38bdf8"/><rect x="126" y="74" width="10" height="48" rx="3" fill="#f59e0b"/><rect x="140" y="58" width="10" height="64" rx="3" fill="#ec4899"/><path d="M110 84l16-12 12 6 14-16" stroke="#4ade80" strokeWidth="4" fill="none" strokeLinecap="round"/></>}
 {/* arm wave/point */}
 {(variant==='wave'||variant==='celebrate')&&<path d="M112 92q26-18 24-44" stroke="#f2b183" strokeWidth="13" fill="none" strokeLinecap="round"/>}
 {variant==='point'&&<path d="M112 94q20-4 30-18" stroke="#f2b183" strokeWidth="13" fill="none" strokeLinecap="round"/>}
 {/* body hoodie */}
 <path d="M42 148c3-34 18-52 38-52s35 18 38 52z" fill={`url(#${g})`}/>
 <path d="M66 100h28l-4 48H70z" fill="#ffffff" opacity=".16"/>
 <path d="M42 148c3-34 18-52 38-52" stroke="#ffffff" strokeWidth="3" opacity=".25" fill="none"/>
 {/* head */}
 <circle cx="80" cy="62" r="27" fill="#f2b183"/>
 <path d="M52 58q-2-30 28-32 30 2 28 32-8-18-20-20-22-4-36 20z" fill="#241633"/>
 <circle cx="70" cy="63" r="3.4" fill="#1e1b2e"/><circle cx="90" cy="63" r="3.4" fill="#1e1b2e"/>
 <circle cx="61" cy="72" r="5" fill="#f9a8d4" opacity=".75"/><circle cx="99" cy="72" r="5" fill="#f9a8d4" opacity=".75"/>
 <path d="M71 74q9 8 18 0" stroke="#1e1b2e" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
 {/* props */}
 {(variant==='wave'||variant==='study')&&<><rect x="56" y="112" width="48" height="32" rx="6" fill="#1e1b2e"/><rect x="61" y="117" width="38" height="20" rx="3" fill="#38bdf8"/><path d="M66 132l8-7 6 4 10-9" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round"/></>}
 {variant==='celebrate'&&<><path d="M62 112h36v10a18 18 0 0 1-36 0z" fill="#fbbf24"/><path d="M62 116H48a14 14 0 0 0 16 12M98 116h14a14 14 0 0 1-16 12" stroke="#f59e0b" strokeWidth="6" fill="none"/><rect x="75" y="136" width="10" height="10" fill="#f59e0b"/><rect x="64" y="146" width="32" height="6" rx="3" fill="#f59e0b"/></>}
 {variant==='think'&&<><path d="M52 116q14-8 28 0v28q-14-8-28 0z" fill="#fff"/><path d="M108 116q-14-8-28 0v28q14-8 28 0z" fill="#e0e7ff"/><path d="M80 116v28" stroke="#8b5cf6" strokeWidth="3"/></>}
 {variant==='save'&&<><path d="M64 108h32v42l-16-11-16 11z" fill="#fbbf24"/><path d="M64 108h32v10H64z" fill="#f59e0b"/></>}
 {variant==='point'&&<><circle cx="58" cy="126" r="14" fill="#fff"/><path d="M52 126l5 5 9-10" stroke="#22c55e" strokeWidth="4" fill="none" strokeLinecap="round"/></>}
 </svg>)}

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
 const nav=[['dashboard',LayoutDashboard,'Dashboard'],['course',BookOpen,'My classes'],['revision',RotateCcw,'Revision'],['scores',BarChart3,'Scores & Hazri'],['saved',Bookmark,'Saved Videos']];
 return(<div className="shell">
  <aside className="side"><div className="logo"><span className="coptic">ϣⲡⲏⲣⲉ</span> <span className="pink">Me</span></div>
   {nav.map(([v,I,l])=><button key={v} className={view===v?'nav on':'nav'} onClick={()=>{setView(v);setOpenStep(null)}}><I size={18}/>{l}</button>)}
   <button className="nav" onClick={()=>setView('scores')}><Settings size={18}/>Settings</button>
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
  <div className="card"><h3>Important Feed</h3><div className="feed"><span className="spill pink">Aaj</span><div><b>{p.current.title}</b><p className="muted">Lab + 2 sawal sahi karo, tick lo. Project ho to link approval ke liye bhejo.</p></div></div>
   <div className="feed"><span className="spill violet">Roz</span><div><b>Revision + DSA</b><p className="muted">Purane topics se sawal roz — bhoolna mushkil.</p></div></div></div>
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
 <div className="visualrow"><Character size={92} variant="think"/><p className="muted">Is step ka khulasa: {step.title} — pehle dekho, phir haath se karo, phir sawal do.</p></div></div>
 <div className="card"><h3><FlaskConical size={17}/> Lab — haath se karo</h3><p>{step.lab}</p>
 <button className={'btn '+(lab?'grad':'ghost')} onClick={()=>{if(st.done[step.id])return;upd(s=>{s.lab[step.id]=!s.lab[step.id]})}}>{lab?'Lab ho gayi ✓':'Lab ho gayi, tick lagao'}</button></div>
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
 if(!qs.length)return(<div><h1>Daily Revision</h1><div className="card emptystate"><Character size={150} variant="think"/><b>Abhi revision khaali hai</b><p className="muted">Pehla step complete karo, phir roz yahan purane sawal ayenge — dost tumhara wait kar raha hai.</p></div></div>);
 return(<div><div className="pagehead"><div><h1>Daily Revision</h1><p className="muted">Seekhe hue topics se sawal — bhoolna mushkil.</p></div><Character size={104} variant="think"/></div>
 {qs.map((q,qi)=><div className="card" key={qi}><small className="muted">{q.step}</small><p><b>{q.q}</b></p>
 {q.options.map((o,i)=><button key={i} className={'opt '+(sel[qi]===i?(i===q.answer?'right':'wrong'):'')} onClick={()=>{if(sel[qi]!==undefined)return;setSel({...sel,[qi]:i});if(i===q.answer)upd(s=>{const k=today()+'-'+q.q;if(!s.revision[k]){s.revision[k]=true;s.scores.push({date:today(),points:5,label:'Revision sahi'})}})}}>{o}</button>)}</div>)}</div>)}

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
