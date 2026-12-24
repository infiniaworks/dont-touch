# Online Global Leaderboard Setup (Free Supabase Postgres)

**Don't Touch** already includes the complete **Global Leaderboard**, **Nickname input on Game Over**, and `src/leaderboard.js` REST client (zero external SDK bloat — works identically on **https://donttouch.infiniaworks.id/** and the **Android APK**!).

## 1. Create a Free Supabase Project (~1 minute)
1. Go to https://supabase.com and sign in → click **New project** (free tier).
2. Name it `dont-touch`, pick the **Singapore** region (fastest for Indonesia / Southeast Asia!).

## 2. Create the Leaderboard Table + Security Rules
Open **SQL Editor** in Supabase and run:

```sql
create table public.leaderboard (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(nickname) between 1 and 18),
  score integer not null check (score >= 0 and score <= 100000),
  time_sec integer not null check (time_sec >= 0 and time_sec <= 36000),
  bonus integer not null check (bonus >= 0 and bonus <= 100000),
  stage_label text not null default 'Easy' check (char_length(stage_label) <= 16),
  stage_color text not null default '#5dd8a8' check (stage_color ~ '^#[0-9a-fA-F]{6}$'),
  created_at timestamptz not null default now()
);

-- Fast Top-25 sorting index
create index leaderboard_score_idx on public.leaderboard (score desc, created_at asc);

-- Enable Row-Level Security (RLS)
alter table public.leaderboard enable row level security;

-- Anyone can read the leaderboard
create policy "Public read leaderboard"
  on public.leaderboard for select
  to anon, authenticated
  using (true);

-- Anyone can submit a new validated score (NO update/delete allowed from clients!)
create policy "Public insert leaderboard"
  on public.leaderboard for insert
  to anon, authenticated
  with check (
    char_length(nickname) between 1 and 18
    and score >= 0 and score <= 100000
    and time_sec >= 0 and time_sec <= 36000
    and bonus >= 0 and bonus <= 100000
  );
```

## 3. Connect Your Keys
In Supabase → **Project Settings → API**, copy:
- **Project URL** (e.g., `https://xxxx.supabase.co`)
- **anon / public key** (safe for client-side read/insert with RLS above — **never** paste your `service_role` key!)

Paste them into `DEFAULT_CONFIG` at the top of `src/leaderboard.js`:
```js
const DEFAULT_CONFIG = {
  supabaseUrl: 'https://xxxx.supabase.co',
  supabaseAnonKey: 'YOUR_ANON_PUBLIC_KEY',
  table: 'leaderboard',
};
```

Commit & push — both the live website and the Android app automatically switch from local preview mode to the real live global leaderboard!
