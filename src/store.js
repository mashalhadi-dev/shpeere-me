import { createClient } from '@supabase/supabase-js';
const KEY='shpeere-me-v1';
export const empty={done:{},lab:{},answers:{},checkins:{},scores:[],sessions:[],saved:[],customCourses:[],submissions:{},dsa:{},revision:{},_updatedAt:0};
export function load(){try{return {...empty,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return {...empty}}}
const strip=s=>{const{ _updatedAt,...rest}=s||{};return JSON.stringify(rest)};
// Sirf tab stamp+push karo jab asal content badla ho.
// (Pehle app khulte hi mount-save naya timestamp laga deta tha, is liye
//  doosre device ki khaali copy hamesha "nayi" lagti thi aur cloud
//  wali progress kabhi nahi aati thi — ulta khaali copy cloud par chadh jati thi.)
export function save(s){
  const prev=load();
  if(strip(prev)===strip(s)) return prev;
  const stamped={...s,_updatedAt:Date.now()};
  localStorage.setItem(KEY,JSON.stringify(stamped));
  queuePush(stamped);
  return stamped;
}
function persistLocal(s){localStorage.setItem(KEY,JSON.stringify(s));return s}
let sb=null;
// Public Supabase defaults for Muhammad's Personal LMS project.
// The publishable/anon key is safe to ship in browser code; RLS on
// public.lms_state restricts rows to the authenticated single user.
// Vercel env vars, when present, override these defaults.
const DEFAULT_SUPABASE_URL='https://ucxxspmfhjsmhyembwgb.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY='sb_publishable_z_j2cE1PDjiatF8R3aicNQ__0UJy1Wm';
const url=import.meta.env.VITE_SUPABASE_URL||DEFAULT_SUPABASE_URL;
const anon=import.meta.env.VITE_SUPABASE_ANON_KEY||DEFAULT_SUPABASE_ANON_KEY;
if(url&&anon){try{sb=createClient(url,anon)}catch{sb=null}}
export {sb};
export const supabaseOn=!!sb;

async function hasSession(){if(!sb)return false;try{const{data}=await sb.auth.getSession();return !!data.session}catch{return false}}
let t=null;
function queuePush(s){if(!sb)return;clearTimeout(t);t=setTimeout(()=>pushState(s),800)}
export async function pushState(s){
  if(!sb||!(await hasSession()))return false;
  try{const{error}=await sb.from('lms_state').upsert({id:'muhammad',state:s,updated_at:new Date().toISOString()});return !error}catch{return false}
}
export async function pullSupabase(){
  if(!sb||!(await hasSession()))return null;
  try{const{data,error}=await sb.from('lms_state').select('state').eq('id','muhammad').maybeSingle();if(error)return null;return data?.state||null}catch{return null}
}

// ---- Merge: dono devices ki progress jod do, kuch khoye nahi ----
const unionTrue=(a={},b={})=>{const o={...a};for(const k in b)if(b[k])o[k]=true;else if(!(k in o))o[k]=b[k];return o};
function unionList(a=[],b=[],keyFn){
  const counts=new Map(),out=[];
  const add=(list,cap)=>{const seen=new Map();for(const item of list){const k=keyFn(item);const n=(seen.get(k)||0)+1;seen.set(k,n);if(n>(counts.get(k)||0)){counts.set(k,n);out.push(item)}}};
  add(a);add(b);return out;
}
const subRank=s=>({approved:3,pending:2,rejected:1}[s?.status]||0);
export function mergeStates(a,b){
  a={...empty,...(a||{})};b={...empty,...(b||{})};
  const answers={...a.answers};
  for(const k in b.answers)if(!answers[k]||(b.answers[k]?.correct&&!answers[k]?.correct))answers[k]=b.answers[k];
  const submissions={...a.submissions};
  for(const k in b.submissions){const cur=submissions[k];if(!cur||subRank(b.submissions[k])>subRank(cur)||(subRank(b.submissions[k])===subRank(cur)&&(b.submissions[k].date||'')>(cur.date||'')))submissions[k]=b.submissions[k]}
  const courses=new Map();
  for(const c of[...a.customCourses,...b.customCourses]){const cur=courses.get(c.id);if(!cur||(c.steps?.length||0)>(cur.steps?.length||0))courses.set(c.id,c)}
  return{
    done:unionTrue(a.done,b.done),
    lab:unionTrue(a.lab,b.lab),
    checkins:unionTrue(a.checkins,b.checkins),
    dsa:unionTrue(a.dsa,b.dsa),
    revision:unionTrue(a.revision,b.revision),
    answers,submissions,
    scores:unionList(a.scores,b.scores,x=>`${x.date}|${x.label}|${x.points}`),
    sessions:unionList(a.sessions,b.sessions,x=>`${x.date}|${x.minutes}`),
    saved:unionList(a.saved,b.saved,x=>x.id||x.url),
    customCourses:[...courses.values()],
    _updatedAt:Math.max(a._updatedAt||0,b._updatedAt||0),
  };
}
export const progressOf=s=>Object.values(s?.done||{}).filter(Boolean).length+(s?.scores||[]).reduce((x,y)=>x+(y.points||0),0)/1000;

// Login / focus par: cloud se lao, local se merge karo, merged dono jagah rakho.
export async function syncNow(local){
  const remote=await pullSupabase();
  const merged=mergeStates(local,remote);
  const changed=strip(merged)!==strip(local);
  const stamped=changed?{...merged,_updatedAt:Date.now()}:merged;
  persistLocal(stamped);
  await pushState(stamped);
  return stamped;
}
export const syncOnLogin=syncNow;
