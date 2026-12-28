# ϣⲡⲏⲣⲉ Me — Data Engineering LMS
Personal LMS for Muhammad: Luke Barousse Data Engineer Bootcamp in 36 locked steps, labs, check questions (tick only when lab + all answers correct), 3 projects with GitHub link + explain-back approval, dashboard, scores & hazri log, focus timer, daily DSA + revision, saved videos → full course launch.
## Run
npm install && npm run dev
## Deploy (Vercel)
Import this GitHub repo in Vercel (framework: Vite, build: npm run build, output: dist) or `vercel --prod`.
## Supabase (optional, recommended)
1. supabase.com par free project banao. 2. SQL editor mein `supabase/schema.sql` chalao.
3. Vercel project settings → Environment Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (Project Settings → API se). Keys chat mein kabhi mat bhejo.
Bina Supabase ke app localStorage par fully chalti hai; keys lagte hi progress Supabase mein sync hoga.

## Login + har device par data (Supabase setup — ek dafa)
1. supabase.com par free project banao.
2. SQL Editor mein `supabase/schema.sql` chalao.
3. Authentication > Providers > Email on rakho. Pehle app se "Account banao" karke apna account bana lo, phir Authentication > Settings mein "Allow new users to sign up" band kar do (app sirf tumhari hai).
4. Project Settings > API se Project URL + anon public key lo.
5. Vercel > shpeere-me > Settings > Environment Variables: `VITE_SUPABASE_URL` aur `VITE_SUPABASE_ANON_KEY` daalo, phir redeploy (ya GitHub par chhota push).
Us ke baad jahan login karo ge, progress/hazri/scores wahi se fetch ho jayenge.
Supabase ke baghair bhi app chalti hai: pehli dafa password set karna hoga (is device par), data local rehta hai.
