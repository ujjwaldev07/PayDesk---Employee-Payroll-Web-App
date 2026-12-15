# PayDesk — Employee Payroll

A React + Vite + Tailwind CSS frontend, Express REST API, Supabase Auth and hosted PostgreSQL database.

## Supabase setup
1. Create a Supabase project at https://supabase.com/dashboard.
2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. Enable Email under Authentication → Providers and create a test user in Authentication → Users.
4. Copy the Project URL, anon key and service_role key from Project Settings → API.

## Environment
Copy `client/.env.example` to `client/.env` and fill in the Supabase URL and anon key.
Copy `server/.env.example` to `server/.env` and fill in the URL and service-role key.
Never expose the service-role key in the frontend or commit `.env` files.

## Run locally
Terminal 1: `cd server && npm install && npm run dev`
Terminal 2: `cd client && npm install && npm run dev`
Open http://localhost:5173 and sign in with the Supabase test user.
Health check: http://localhost:5000/api/health

## Deploy
Deploy the server folder to Render/Railway/a Node host; configure `PORT`, `CLIENT_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
Deploy client to Vercel/Netlify with build command `npm run build`, output `dist`, and set `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
Run the SQL against the production Supabase project before deploying.

## Current MVP scope
Sign-in, dashboard counts, primary table search/list, and create/delete for `employees` are implemented. Related resources have read endpoints and schema foundations. Complete workflow modules (e.g. placement status pipeline, checkout and stock deduction, payroll computation, editing, role-based access, audit logs, and automated integration tests) should be added and tested before production. No project can honestly be guaranteed bug-free without testing in the target environment.
