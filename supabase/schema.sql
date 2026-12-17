-- ============================================================================
-- TatamePro — Schema Multi-Academias (SaaS) com Segurança Row-Level Security (RLS)
-- Papéis:
--   1. super_admin  -> VOCÊ (criador/dono da plataforma — gerencia todas as academias e assinaturas)
--   2. owner        -> Dono da academia cliente (gerencia apenas a própria academia)
--   3. staff        -> Professor / Recepção autorizados pelo dono
--   4. student      -> Aluno (só vê e altera o próprio perfil; NUNCA altera própria faixa nem pagamento)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Academias (cada cliente que assina o seu app)
create table if not exists public.academies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_name text not null,
  city text default '',
  logo_url text default '',
  brand_color text default '#1d63dc',
  theme_id text default 'clean-sport',
  invite_code text unique not null,
  pix_key text default '',
  default_monthly_fee numeric(10,2) default 160.00,
  qr_mode text default 'dynamic' check (qr_mode in ('dynamic', 'fixed')),
  qr_signing_secret text not null default encode(gen_random_bytes(24), 'hex'),
  moderate_posts boolean default true,
  -- Assinatura SaaS da academia com você (Super Admin)
  subscription_status text default 'trial' check (subscription_status in ('trial', 'active', 'past_due', 'canceled')),
  subscription_plan text default 'pro',
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz default now()
);

-- 2. Perfis de usuários autenticados (ligado ao auth.users do Supabase)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  academy_id uuid references public.academies(id) on delete cascade,
  role text not null default 'student' check (role in ('super_admin', 'owner', 'staff', 'student')),
  full_name text not null,
  nickname text default '',
  phone text default '',
  avatar_url text default '',
  avatar_sticker text default '',
  approved boolean default false,
  plan_status text default 'pendente' check (plan_status in ('ativo', 'aguardando', 'pendente')),
  plan_fee numeric(10,2) default 160.00,
  plan_due text default 'Dia 10',
  created_at timestamptz default now()
);

-- 3. Modalidades / Artes Marciais configuradas pela academia
create table if not exists public.modalities (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  slug text not null,
  name text not null,
  grade_type text default 'belt' check (grade_type in ('belt', 'prajied', 'level')),
  grade_label text default 'Faixa',
  max_stripes int default 4,
  grades jsonb not null default '[]'::jsonb,
  enabled boolean default true,
  unique (academy_id, slug)
);

-- 4. Graduações do aluno por arte marcial (SOMENTE dono/staff podem alterar!)
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  modality_id uuid not null references public.modalities(id) on delete cascade,
  grade_index int not null default 0,
  stripes int not null default 0,
  base_hours numeric(8,2) default 0,
  updated_at timestamptz default now(),
  unique (student_id, modality_id)
);

-- 5. Check-ins e tempo real de treino por QR Code
create table if not exists public.training_sessions (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  modality_id uuid not null references public.modalities(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_min int,
  auto_closed boolean default false
);

-- 6. Histórico de pagamentos de mensalidade (aprovado pelo dono)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  month_label text not null,
  amount numeric(10,2) not null,
  method text not null check (method in ('Pix', 'Dinheiro', 'Cartão')),
  confirmed_by uuid references public.profiles(id),
  paid_at timestamptz default now()
);

-- 7. Mural da Comunidade (com moderação do dono)
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  modality_id uuid references public.modalities(id),
  caption text default '',
  photo_url text default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz default now()
);

-- 8. Log de Auditoria de Segurança (imutável para alunos)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid references public.academies(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  level text default 'info',
  action text not null,
  created_at timestamptz default now()
);

-- ============================================================================
-- FUNÇÕES AUXILIARES DE SEGURANÇA (RLS)
-- ============================================================================
create or replace function public.current_user_role()
returns text language sql stable security definer as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_academy()
returns uuid language sql stable security definer as $$
  select academy_id from public.profiles where id = auth.uid();
$$;

-- Ativa RLS em TODAS as tabelas (nenhum dado vaza sem política explícita!)
alter table public.academies enable row level security;
alter table public.profiles enable row level security;
alter table public.modalities enable row level security;
alter table public.enrollments enable row level security;
alter table public.training_sessions enable row level security;
alter table public.payments enable row level security;
alter table public.community_posts enable row level security;
alter table public.audit_logs enable row level security;

-- Políticas de Academias: Super Admin vê tudo; Dono/Aluno só vê a própria academia
create policy "super_admin_all_academies" on public.academies
  for all using (public.current_user_role() = 'super_admin');

create policy "member_read_own_academy" on public.academies
  for select using (id = public.current_user_academy());

create policy "owner_update_own_academy" on public.academies
  for update using (id = public.current_user_academy() and public.current_user_role() = 'owner');

-- Políticas de Perfis: Aluno só vê colegas da própria academia e só edita foto/apelido
create policy "super_admin_all_profiles" on public.profiles
  for all using (public.current_user_role() = 'super_admin');

create policy "same_academy_read_profiles" on public.profiles
  for select using (academy_id = public.current_user_academy());

create policy "owner_manage_academy_profiles" on public.profiles
  for all using (
    academy_id = public.current_user_academy()
    and public.current_user_role() in ('owner', 'staff')
  );

-- Políticas de Graduações: Aluno SÓ PODE LER; SOMENTE Dono/Staff altera faixas!
create policy "same_academy_read_enrollments" on public.enrollments
  for select using (academy_id = public.current_user_academy());

create policy "owner_manage_enrollments" on public.enrollments
  for all using (
    academy_id = public.current_user_academy()
    and public.current_user_role() in ('owner', 'staff', 'super_admin')
  );

-- Políticas de Check-in: Aluno registra e encerra o próprio treino
create policy "student_own_sessions" on public.training_sessions
  for all using (
    academy_id = public.current_user_academy()
    and (student_id = auth.uid() or public.current_user_role() in ('owner', 'staff', 'super_admin'))
  );

-- Políticas de Pagamentos: Aluno só vê os próprios; Dono confirma/gerencia
create policy "payments_read" on public.payments
  for select using (
    academy_id = public.current_user_academy()
    and (student_id = auth.uid() or public.current_user_role() in ('owner', 'super_admin'))
  );

create policy "owner_manage_payments" on public.payments
  for all using (
    academy_id = public.current_user_academy()
    and public.current_user_role() in ('owner', 'super_admin')
  );

-- Políticas do Mural: Aluno só vê posts aprovados (ou os próprios pendentes); Dono modera tudo
create policy "community_read" on public.community_posts
  for select using (
    academy_id = public.current_user_academy()
    and (status = 'approved' or student_id = auth.uid() or public.current_user_role() in ('owner', 'staff', 'super_admin'))
  );

create policy "community_student_insert" on public.community_posts
  for insert with check (
    academy_id = public.current_user_academy()
    and student_id = auth.uid()
  );

create policy "community_owner_moderate" on public.community_posts
  for all using (
    academy_id = public.current_user_academy()
    and public.current_user_role() in ('owner', 'staff', 'super_admin')
  );

-- ============================================================================
-- PROMOVER CRIADOR / SUPER ADMIN OFICIAL (keroak0211@gmail.com)
-- Rode este comando após criar sua conta no Authentication do Supabase:
-- ============================================================================
-- update public.profiles
-- set role = 'super_admin', approved = true
-- where id = (select id from auth.users where email = 'keroak0211@gmail.com' limit 1);
