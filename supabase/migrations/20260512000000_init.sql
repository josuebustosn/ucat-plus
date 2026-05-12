-- Migración inicial de UCAT+ — schema base.
-- Reglas: nombres en inglés; cada tabla con `user_id` y RLS (cada usuario solo ve lo suyo);
-- RLS activado y con policy en TODAS las tablas (RLS sin policy = nadie ve nada, el default seguro).

-- =====================================================================
-- Helpers
-- =====================================================================

-- Trigger genérico para mantener updated_at al día.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =====================================================================
-- profiles  (1:1 con auth.users)
-- =====================================================================

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: el dueño puede ver su perfil"
  on public.profiles for select
  using ((select auth.uid()) = id);

create policy "profiles: el dueño puede actualizar su perfil"
  on public.profiles for update
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Al crear un usuario en auth.users, crear su fila en profiles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
-- scrape_sessions  (estado del último scrape por usuario)
-- =====================================================================

create table public.scrape_sessions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  status           text not null default 'running'
                     check (status in ('running', 'ok', 'stale', 'error')),
  last_attempt_at  timestamptz not null default now(),
  last_success_at  timestamptz,
  error_detail     text,
  source_hash      text,           -- hash de la respuesta cruda de UCAT, para detectar cambios
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

alter table public.scrape_sessions enable row level security;

create policy "scrape_sessions: solo el dueño"
  on public.scrape_sessions for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create index scrape_sessions_user_id_idx on public.scrape_sessions (user_id);

create trigger scrape_sessions_set_updated_at
  before update on public.scrape_sessions
  for each row execute function public.set_updated_at();

-- =====================================================================
-- academic_periods  (semestres)
-- =====================================================================

create table public.academic_periods (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  code        text not null,                 -- ej. "2025-1"
  label       text,
  gpa         numeric,
  is_current  boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, code)
);

alter table public.academic_periods enable row level security;

create policy "academic_periods: solo el dueño"
  on public.academic_periods for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create index academic_periods_user_id_idx on public.academic_periods (user_id);

create trigger academic_periods_set_updated_at
  before update on public.academic_periods
  for each row execute function public.set_updated_at();

-- =====================================================================
-- courses  (materias de un semestre)
-- =====================================================================

create table public.courses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  period_id     uuid not null references public.academic_periods (id) on delete cascade,
  external_code text,                          -- código de la materia en el sistema de UCAT
  name          text not null,
  credits       integer,
  professor     text,
  final_grade   numeric,
  status        text not null default 'in_progress'
                  check (status in ('in_progress', 'passed', 'failed', 'withdrawn')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.courses enable row level security;

create policy "courses: solo el dueño"
  on public.courses for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create index courses_user_id_idx on public.courses (user_id);
create index courses_period_id_idx on public.courses (period_id);

create trigger courses_set_updated_at
  before update on public.courses
  for each row execute function public.set_updated_at();

-- =====================================================================
-- grades  (evaluaciones de una materia)
-- =====================================================================

create table public.grades (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  course_id   uuid not null references public.courses (id) on delete cascade,
  label       text not null,                   -- ej. "Parcial 1", "Quiz 2", "Proyecto final"
  weight      numeric not null default 0,      -- fracción del total del curso (0–1); la suma debería dar 1
  score       numeric,                         -- nota obtenida; null si todavía no se ha evaluado
  max_score   numeric not null default 20,
  is_final    boolean not null default false,
  graded_at   timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.grades enable row level security;

create policy "grades: solo el dueño"
  on public.grades for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create index grades_user_id_idx on public.grades (user_id);
create index grades_course_id_idx on public.grades (course_id);

create trigger grades_set_updated_at
  before update on public.grades
  for each row execute function public.set_updated_at();

-- =====================================================================
-- raw_snapshots  (respuesta normalizada completa de cada scrape exitoso — CIFRADA)
-- =====================================================================
-- Para: fallback a "último éxito" si UCAT cae, auditoría, y reconstruir si cambia el parseo.
-- `payload` se guarda CIFRADO (cifrado en la app con APP_ENCRYPTION_KEY, o vía Vault — definir en Sprint 1).

create table public.raw_snapshots (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.profiles (id) on delete cascade,
  scrape_session_id  uuid references public.scrape_sessions (id) on delete set null,
  payload            jsonb not null,           -- contenido cifrado
  created_at         timestamptz not null default now()
);

alter table public.raw_snapshots enable row level security;

create policy "raw_snapshots: solo el dueño"
  on public.raw_snapshots for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create index raw_snapshots_user_id_idx on public.raw_snapshots (user_id);
create index raw_snapshots_recent_idx on public.raw_snapshots (user_id, created_at desc);

-- =====================================================================
-- rate_limits  (límite por usuario y endpoint costoso: 'scrape', 'llm')
-- =====================================================================

create table public.rate_limits (
  user_id       uuid not null references public.profiles (id) on delete cascade,
  endpoint      text not null,
  window_start  timestamptz not null,
  count         integer not null default 0,
  primary key (user_id, endpoint, window_start)
);

alter table public.rate_limits enable row level security;

-- El usuario puede VER su propio consumo; solo la función (security definer) lo modifica.
create policy "rate_limits: el dueño puede ver su consumo"
  on public.rate_limits for select
  using ((select auth.uid()) = user_id);

-- Chequea y, si hay cupo, incrementa el contador de la ventana actual. Devuelve true si pasó.
-- Llamar (vía RPC) desde las Edge Functions ANTES de hacer trabajo costoso.
create or replace function public.check_and_increment_rate_limit(
  p_user_id   uuid,
  p_endpoint  text,
  p_limit     integer,
  p_window    interval
)
returns boolean
language plpgsql
security definer set search_path = ''
as $$
declare
  v_window_secs  bigint := greatest(extract(epoch from p_window)::bigint, 1);
  v_window_start timestamptz := to_timestamp((extract(epoch from now())::bigint / v_window_secs) * v_window_secs);
  v_count        integer;
begin
  insert into public.rate_limits (user_id, endpoint, window_start, count)
  values (p_user_id, p_endpoint, v_window_start, 1)
  on conflict (user_id, endpoint, window_start)
  do update set count = rate_limits.count + 1
  returning count into v_count;

  return v_count <= p_limit;
end;
$$;

-- =====================================================================
-- audit_log  (eventos sensibles: scrape ejecutado, análisis pedido, login, etc.)
-- =====================================================================

create table public.audit_log (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles (id) on delete set null,
  event       text not null,                   -- ej. 'scrape.run', 'llm.analysis', 'auth.signin'
  metadata    jsonb,
  created_at  timestamptz not null default now()
);

alter table public.audit_log enable row level security;

-- Los usuarios solo LEEN sus eventos; los escribe el backend con service_role (no se pueden forjar).
create policy "audit_log: el dueño puede ver sus eventos"
  on public.audit_log for select
  using ((select auth.uid()) = user_id);

create index audit_log_recent_idx on public.audit_log (user_id, created_at desc);
