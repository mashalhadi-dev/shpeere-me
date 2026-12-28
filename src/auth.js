// Single-user login gate for ϣⲡⲏⲣⲉ Me.
// Priority: Supabase Auth (email+password, cross-device) -> env password hash -> first-run device password setup.
import { sb, supabaseOn } from './store.js';
export { supabaseOn };
const HASH_KEY='shpeere-me-pw-hash', SESSION_KEY='shpeere-me-session';
const envHash=(import.meta.env.VITE_APP_PASSWORD_HASH||'').trim().toLowerCase();
export async function sha256(text){const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}
export function gateMode(){ if(supabaseOn) return 'supabase'; if(envHash||localStorage.getItem(HASH_KEY)) return 'password'; return 'setup'; }
export async function currentSession(){
  if(supabaseOn){ try{const{data}=await sb.auth.getSession(); return data.session?{via:'supabase',email:data.session.user.email}:null}catch{return null} }
  try{const s=JSON.parse(localStorage.getItem(SESSION_KEY)||'null'); if(s&&s.exp>Date.now()) return {via:'gate'};}catch{}
  return null;
}
export async function login({email,password}){
  if(supabaseOn){ const{data,error}=await sb.auth.signInWithPassword({email,password}); if(error) throw error; return {via:'supabase',email:data.user.email}; }
  const expected=envHash||localStorage.getItem(HASH_KEY);
  if(!expected) throw new Error('Pehle password set karo');
  if(await sha256(password)!==expected) throw new Error('Password ghalat hai bhai');
  localStorage.setItem(SESSION_KEY,JSON.stringify({exp:Date.now()+30*24*3600*1000}));
  return {via:'gate'};
}
export async function signup({email,password}){
  if(!supabaseOn) throw new Error('Supabase connected nahi hai');
  const{data,error}=await sb.auth.signUp({email,password}); if(error) throw error;
  return data;
}
export async function setupPassword(password){
  if(!password||password.length<6) throw new Error('Password kam az kam 6 characters ka rakho');
  localStorage.setItem(HASH_KEY,await sha256(password));
  localStorage.setItem(SESSION_KEY,JSON.stringify({exp:Date.now()+30*24*3600*1000}));
  return {via:'gate'};
}
export async function logout(){
  localStorage.removeItem(SESSION_KEY);
  if(supabaseOn){ try{await sb.auth.signOut()}catch{} }
}
