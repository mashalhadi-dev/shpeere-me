import React,{useEffect,useRef,useState} from 'react';
import {Play,FlaskConical,Lightbulb,CheckCircle2,XCircle,Code2,RotateCcw} from 'lucide-react';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import {SAMPLE_SQL,labFor,codeQsFor,ensureExposure,DAY,fmtDue} from './labs.js';
export {ensureExposure,dueReviews,upcomingReviews,fmtDue,DAY} from './labs.js';

const today=()=>new Date().toISOString().slice(0,10);

// ---------- checkers ----------
const missingPatterns=(code,checks=[])=>checks.filter(([,re])=>{try{return !new RegExp(re,'is').test(code)}catch{return false}}).map(([label])=>label);

let sqlPromise=null;
function getSql(){if(!sqlPromise)sqlPromise=import('sql.js').then(m=>m.default({locateFile:()=>wasmUrl}));return sqlPromise}
async function runSql(code){
  const SQL=await getSql();const db=new SQL.Database();
  try{db.run(SAMPLE_SQL);const res=db.exec(code);const last=res[res.length-1];
    return last?{columns:last.columns,values:last.values}:{columns:[],values:[]};
  }finally{db.close()}
}
const normRows=rows=>rows.map(r=>r.map(v=>typeof v==='number'?Math.round(v*100)/100:v));
async function checkSql(code,spec){
  const miss=missingPatterns(code,spec.must);
  const got=await runSql(code);
  const exp=await runSql(spec.expected);
  const g=normRows(got.values),e=normRows(exp.values);
  const gs=spec.ordered?g:[...g].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
  const es=spec.ordered?e:[...e].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
  const same=JSON.stringify(gs)===JSON.stringify(es);
  let feedback='';
  if(miss.length)feedback='Ye concept missing hai: '+miss.join(', ')+'. ';
  if(!same)feedback+=`Result match nahi: expected ${e.length} rows, tumhari ${g.length} rows.`+(e[0]?` Expected pehli row: ${JSON.stringify(e[0])}`:'');
  return{pass:same&&!miss.length,feedback:feedback||'Result bilkul sahi hai!',table:got};
}

let pyPromise=null;
function getPyodide(){
  if(!pyPromise)pyPromise=new Promise((resolve,reject)=>{
    const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
    s.onload=()=>window.loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'}).then(resolve,reject);
    s.onerror=()=>reject(new Error('Python engine load nahi hua — internet check karke dobara try karo'));
    document.head.appendChild(s);
  });
  return pyPromise;
}
async function runPython(code,spec,test){
  const miss=missingPatterns(code,spec.must||spec.checks);
  const py=await getPyodide();
  if(spec.packages?.length)await py.loadPackage(spec.packages);
  let out='';py.setStdout({batched:t=>{out+=t+'\n'}});py.setStderr({batched:t=>{out+=t+'\n'}});
  const ns=py.toPy({});
  try{
    await py.runPythonAsync(code,{globals:ns});
    if(test&&spec.tests)await py.runPythonAsync(spec.tests,{globals:ns});
    const feedback=miss.length?'Ye concept missing hai: '+miss.join(', '):(test?'Saaray tests pass!':'Code chal gaya. Ab Test dabao.');
    return{pass:test&&!miss.length,feedback,output:out.trim()};
  }catch(err){
    const msg=String(err.message||err).split('\n').filter(Boolean).slice(-3).join('\n');
    return{pass:false,feedback:'Error: '+msg,output:out.trim()};
  }finally{try{ns.destroy()}catch{}}
}

// Bash/Git simulator: chhota filesystem + git state, asal commands check hotay hain
export function runCommands(code,goals){
  const root={type:'dir',children:{}};let cwd=[];const git={init:false,staged:false,commits:0,pushed:false};
  const out=[];const errors=[];
  const dirAt=path=>path.reduce((d,p)=>d?.children?.[p],root);
  for(const raw of code.split('\n')){
    const line=raw.trim();if(!line||line.startsWith('#'))continue;
    out.push('$ '+line);
    const echoM=line.match(/^echo\s+(.+?)\s*>\s*(\S+)$/);
    if(echoM){const d=dirAt(cwd);d.children[echoM[2]]={type:'file',content:echoM[1].replace(/^["']|["']$/g,'')};continue}
    const parts=line.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)||[];const cmd=parts[0];const arg=(parts[1]||'').replace(/^["']|["']$/g,'');
    const d=dirAt(cwd);
    if(cmd==='mkdir'){if(!arg)errors.push('mkdir ko folder ka naam chahiye');else d.children[arg]={type:'dir',children:{}}}
    else if(cmd==='cd'){if(arg==='..')cwd.pop();else if(d.children[arg]?.type==='dir')cwd.push(arg);else errors.push(`cd: ${arg} folder nahi mila`)}
    else if(cmd==='touch'){if(arg&&!d.children[arg])d.children[arg]={type:'file',content:''}}
    else if(cmd==='cat'){const f=d.children[arg];if(f?.type==='file')out.push(f.content||'(khaali file)');else errors.push(`cat: ${arg} file nahi mili`)}
    else if(cmd==='ls'){out.push(Object.keys(d.children).join('  ')||'(khaali)')}
    else if(cmd==='pwd'){out.push('/'+cwd.join('/'))}
    else if(cmd==='cp'){const f=d.children[arg];const dest=(parts[2]||'');if(f&&dest)d.children[dest]={...f};else errors.push('cp: source file ya destination missing')}
    else if(cmd==='mv'){const f=d.children[arg];const dest=(parts[2]||'');if(f&&dest){d.children[dest]=f;delete d.children[arg]}else errors.push('mv: source ya destination missing')}
    else if(cmd==='rm'){delete d.children[arg]}
    else if(cmd==='git'){
      const sub=parts[1];
      if(sub==='init'){git.init=true;out.push('Initialized empty Git repository')}
      else if(!git.init)errors.push('git: pehle git init karo');
      else if(sub==='add'){git.staged=true;out.push('changes staged')}
      else if(sub==='commit'){if(!git.staged)errors.push('git commit: pehle git add karo');else{git.commits++;git.staged=false;out.push('[main] commit ho gaya')}}
      else if(sub==='push'){if(!git.commits)errors.push('git push: pehle commit karo');else{git.pushed=true;out.push('pushed to GitHub ✓')}}
      else if(sub==='status')out.push(git.staged?'changes staged hain':'working tree saaf hai');
      else out.push('git '+sub+' (simulator mein note ho gaya)');
    }
    else if(cmd==='aws'||cmd==='COPY'||cmd==='copy'){out.push('(cloud command note ho gaya)')}
    else errors.push(cmd+': ye command simulator nahi pehchanta');
  }
  const miss=(goals||[]).filter(([,res])=>!res.some(re=>new RegExp(re,'im').test(code))).map(([label])=>label);
  const pass=!miss.length&&!errors.length;
  const feedback=errors.length?'Error: '+errors.join(' · '):miss.length?'Abhi baaki hai: '+miss.join(', '):'Saaray goals poore!';
  return{pass,feedback,output:out.join('\n')};
}

function checkText(code,spec){
  const miss=missingPatterns(code,spec.checks);
  return{pass:!miss.length,feedback:miss.length?'Abhi missing hai: '+miss.join(', '):'Sahi likha hai!',output:code};
}

export async function runSpec(code,spec,test=true){
  if(spec.kind==='sql')return checkSql(code,spec);
  if(spec.kind==='python')return runPython(code,spec,test);
  if(spec.kind==='command')return runCommands(code,spec.goals);
  return checkText(code,spec);
}

// ---------- components ----------
function ResultTable({table}){
  if(!table||!table.columns?.length)return null;
  return(<div className="tablewrap"><table className="resulttable"><thead><tr>{table.columns.map((c,i)=><th key={i}>{c}</th>)}</tr></thead>
  <tbody>{table.values.slice(0,20).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v===null?'NULL':String(v)}</td>)}</tr>)}</tbody></table>
  {table.values.length>20&&<p className="muted">…aur {table.values.length-20} rows</p>}</div>);
}

export function LabPlayground({step,st,upd}){
  const spec=labFor(step);
  const [code,setCode]=useState(spec.starter||'');
  const [res,setRes]=useState(null);const [busy,setBusy]=useState(false);const [hint,setHint]=useState(false);
  const attempts=st.labAttempts?.[step.id]||0;const passed=!!st.lab[step.id];
  useEffect(()=>{setCode(spec.starter||'');setRes(null);setHint(false)},[step.id]);
  async function go(test){
    setBusy(true);
    try{
      const r=await runSpec(code,spec,test);setRes(r);
      if(test)upd(s=>{
        s.labAttempts=s.labAttempts||{};s.labAttempts[step.id]=(s.labAttempts[step.id]||0)+1;
        ensureExposure(s,step);
        if(r.pass&&!s.lab[step.id]){s.lab[step.id]=true;s.scores.push({date:today(),points:10,label:'Lab pass Step '+step.n})}
      });
    }catch(err){setRes({pass:false,feedback:String(err.message||err)})}
    setBusy(false);
  }
  return(<div className="card labcard">
    <h3><FlaskConical size={17}/> Lab Playground — yahin test karo {passed&&<span className="passpill">PASS ✓</span>}</h3>
    <p>{spec.task}</p>
    <p className="muted">{spec.kind==='sql'?'Asal SQL engine chal raha hai, sample tables: job_postings_fact, skills_dim, skills_job_dim.':spec.kind==='python'?'Asal Python (Pyodide) browser mein chalega — pehli dafa load mein thora waqt lagega.':spec.kind==='command'?'Terminal simulator hai — ek line mein ek command, order sahi rakho.':'Editor mein likho, checker har zaroori cheez verify karega.'} Jab tak test pass nahi, step aage nahi jayega.</p>
    <textarea className="codeeditor" value={code} onChange={e=>setCode(e.target.value)} spellCheck={false} rows={Math.min(14,Math.max(6,code.split('\n').length+2))} aria-label="Lab code editor"/>
    <div className="row">
      <button className="btn ghost" disabled={busy} onClick={()=>go(false)}><Play size={15}/> Run</button>
      <button className="btn grad" disabled={busy} onClick={()=>go(true)}>{busy?'Chal raha hai…':'Test karo'}</button>
      <button className="btn ghost" onClick={()=>setHint(!hint)}><Lightbulb size={15}/> Hint</button>
      <span className="muted">Attempts: {attempts}{attempts>=3?' · solution neeche khul gaya hai':''}</span>
    </div>
    {hint&&<p className="hintbox">💡 {spec.hint}</p>}
    {res&&<div className={'labresult '+(res.pass?'pass':'fail')}>{res.pass?<CheckCircle2 size={17}/>:<XCircle size={17}/>}<span>{res.feedback}</span></div>}
    {res?.output&&<pre className="labout">{res.output}</pre>}
    <ResultTable table={res?.table}/>
    {(attempts>=3||passed)&&<details className="solution"><summary>Solution dekho</summary><pre className="labout">{spec.solution}</pre></details>}
  </div>);
}

export function CodeQuestion({step,qi,st,upd,stateKey,scoreLabel}){
  const q=codeQsFor(step)[qi];if(!q)return null;
  const key=stateKey||(step.id+'-code'+qi);
  const done=!!st.codeAnswers?.[key]?.correct;
  const [code,setCode]=useState(done?(st.codeAnswers[key].code||''):'');
  const [res,setRes]=useState(null);const [busy,setBusy]=useState(false);
  const attempts=st.codeAttempts?.[key]||0;
  useEffect(()=>{setCode(st.codeAnswers?.[key]?.correct?(st.codeAnswers[key].code||''):'');setRes(null)},[key]);
  async function check(){
    setBusy(true);
    try{
      const spec=q.kind==='sql'?q:q.kind==='command'?q:{...q,checks:q.checks};
      const r=q.kind==='python'||q.kind==='text'?checkText(code,spec):await runSpec(code,spec,true);
      setRes(r);
      upd(s=>{
        s.codeAttempts=s.codeAttempts||{};s.codeAttempts[key]=(s.codeAttempts[key]||0)+1;
        ensureExposure(s,step);
        if(r.pass&&!s.codeAnswers?.[key]?.correct){
          s.codeAnswers=s.codeAnswers||{};s.codeAnswers[key]={correct:true,code,at:Date.now()};
          s.scores.push({date:today(),points:5,label:scoreLabel||('Code sahi Step '+step.n)});
        }
      });
    }catch(err){setRes({pass:false,feedback:String(err.message||err)})}
    setBusy(false);
  }
  return(<div className="codeq">
    <p><Code2 size={15}/> <b>Code sawal:</b> {q.prompt} {done&&<span className="passpill">SAHI ✓</span>}</p>
    <textarea className="codeeditor small" value={code} onChange={e=>setCode(e.target.value)} spellCheck={false} rows={Math.min(8,Math.max(2,code.split('\n').length+1))} placeholder="yahan code likho…" aria-label="Code sawal editor"/>
    <div className="row"><button className="btn grad" disabled={busy||!code.trim()} onClick={check}>{busy?'Check ho raha…':'Code check karo'}</button>
    <span className="muted">Attempts: {attempts}</span></div>
    {res&&<div className={'labresult '+(res.pass?'pass':'fail')}>{res.pass?<CheckCircle2 size={16}/>:<XCircle size={16}/>}<span>{res.feedback}</span></div>}
    <ResultTable table={res?.table}/>
    {attempts>=2&&!done&&<details className="solution"><summary>Solution dekho</summary><pre className="labout">{q.solution}</pre></details>}
  </div>);
}

export function Sq3rCard({step,st}){
  const r=st.review?.[step.id+'-0'];
  const first=r?r.firstAt:Date.now();
  const stage=r?r.stage:1;
  return(<div className="card sq3r">
    <h3><RotateCcw size={17}/> SQ3R — yaad pakka karne ka system</h3>
    <div className="sq3rrow">
      <span><b>S</b>urvey — title dekho</span><span><b>Q</b>uestion — sawal parho</span>
      <span className={stage>=1?'on':''}><b>R</b>ead — video + lab {r?'✓':''}</span>
      <span className={stage>=2?'on':''}><b>R</b>eview — {fmtDue(first+DAY)} {stage>=2?'✓':''}</span>
      <span className={stage>=3?'on':''}><b>R</b>evision — {fmtDue(first+7*DAY)} {stage>=3?'✓':''}</span>
    </div>
    <p className="muted">Pehli dafa aaj count ho gaya. 24 ghante baad Review aur 1 week baad Revision mein yehi sawal dobara ayenge — Revision screen mein.</p>
  </div>);
}
