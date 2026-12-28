import { createClient } from '@supabase/supabase-js';
const KEY='shpeere-me-v1';
export const empty={done:{},lab:{},answers:{},checkins:{},scores:[],sessions:[],saved:[],customCourses:[],submissions:{},dsa:{},revision:{}};
export function load(){try{return {...empty,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return {...empty}}}
export function save(s){localStorage.setItem(KEY,JSON.stringify(s));syncSupabase(s)}
let sb=null;
const url=import.meta.env.VITE_SUPABASE_URL, anon=import.meta.env.VITE_SUPABASE_ANON_KEY;
if(url&&anon){try{sb=createClient(url,anon)}catch{sb=null}}
export const supabaseOn=!!sb;
let t=null;
function syncSupabase(s){if(!sb)return;clearTimeout(t);t=setTimeout(()=>{sb.from('lms_state').upsert({id:'muhammad',state:s,updated_at:new Date().toISOString()}).then(()=>{},()=>{})},800)}
export async function pullSupabase(){if(!sb)return null;try{const{data}=await sb.from('lms_state').select('state').eq('id','muhammad').single();return data?.state||null}catch{return null}}
