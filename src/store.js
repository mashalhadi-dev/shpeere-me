import { createClient } from '@supabase/supabase-js';
const KEY='shpeere-me-v1';
export const empty={done:{},lab:{},answers:{},checkins:{},scores:[],sessions:[],saved:[],customCourses:[],submissions:{},dsa:{},revision:{},_updatedAt:0};
export function load(){try{return {...empty,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return {...empty}}}
export function save(s){const stamped={...s,_updatedAt:Date.now()};localStorage.setItem(KEY,JSON.stringify(stamped));syncSupabase(stamped)}
let sb=null;
const url=import.meta.env.VITE_SUPABASE_URL, anon=import.meta.env.VITE_SUPABASE_ANON_KEY;
if(url&&anon){try{sb=createClient(url,anon)}catch{sb=null}}
export {sb};
export const supabaseOn=!!sb;
let t=null;
function syncSupabase(s){if(!sb)return;clearTimeout(t);t=setTimeout(()=>{sb.from('lms_state').upsert({id:'muhammad',state:s,updated_at:new Date().toISOString()}).then(()=>{},()=>{})},800)}
export async function pullSupabase(){if(!sb)return null;try{const{data}=await sb.from('lms_state').select('state').eq('id','muhammad').single();return data?.state||null}catch{return null}}
// Login ke baad: jo copy nayi ho (local ya cloud) wohi rakho, phir cloud par bhi bhej do.
export async function syncOnLogin(local){
  const remote=await pullSupabase();
  if(remote&&(remote._updatedAt||0)>(local._updatedAt||0)) return {...empty,...remote};
  if(sb) syncSupabase(local);
  return local;
}
