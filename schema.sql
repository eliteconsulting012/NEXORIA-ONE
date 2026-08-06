-- ===================================================================
-- NEXORIA ONE — Schéma de base de données (fondations)
-- À exécuter dans Supabase : Project > SQL Editor > New query > Run
-- ===================================================================

-- 1. Profil NEXORIA (étend auth.users, jamais de duplication d'identifiants)
create table if not exists public.nexoria_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  locale text default 'fr',
  onboarding_intent text,          -- 'se_comprendre' | 'apprendre' | 'construire' | 'bien_etre'
  discovery_completed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. Consentements — traçabilité obligatoire (section 10 du PRD)
create table if not exists public.consents (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  consent_type text not null,      -- 'terms' | 'privacy' | 'ai_memory' | 'community_visibility' | 'journal_analysis'
  granted boolean not null,
  granted_at timestamptz default now()
);

-- 3. Sessions Discovery — sauvegarde de la progression
create table if not exists public.discovery_sessions (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  current_step text default 'accueil',   -- accueil | origines | passions | talents | personnalite | opportunites | revelation
  status text default 'in_progress',      -- in_progress | completed
  started_at timestamptz default now(),
  completed_at timestamptz
);

-- 4. Réponses Discovery — chaque réponse tracée avec sa source et sa date
create table if not exists public.discovery_answers (
  id bigint generated always as identity primary key,
  session_id bigint references public.discovery_sessions(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  step text not null,
  question_key text not null,
  answer_value text,
  answered_at timestamptz default now()
);

-- ===================================================================
-- Sécurité : Row Level Security — chaque utilisateur ne voit QUE ses données
-- ===================================================================
alter table public.nexoria_profiles enable row level security;
alter table public.consents enable row level security;
alter table public.discovery_sessions enable row level security;
alter table public.discovery_answers enable row level security;

create policy "profile_self_select" on public.nexoria_profiles for select using (auth.uid() = id);
create policy "profile_self_update" on public.nexoria_profiles for update using (auth.uid() = id);
create policy "profile_self_insert" on public.nexoria_profiles for insert with check (auth.uid() = id);

create policy "consents_self_all" on public.consents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "discovery_sessions_self_all" on public.discovery_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "discovery_answers_self_all" on public.discovery_answers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ===================================================================
-- Trigger : créer automatiquement un profil NEXORIA à l'inscription
-- ===================================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.nexoria_profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
