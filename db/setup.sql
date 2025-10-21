-- Supabase DB setup for profiles and auth_events

-- 1. Profiles table (one row per auth user)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  is_admin boolean default false,
  created_at timestamptz default now(),
  last_sign_in_at timestamptz
);

-- 2. Audit table to log sign-in/sign-up events
create table if not exists public.auth_events (
  id bigserial primary key,
  user_id uuid references auth.users (id) on delete cascade,
  email text,
  event_type text,
  ip text,
  user_agent text,
  created_at timestamptz default now()
);

-- 3. Trigger: insert profile when new auth user is created
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, created_at)
  values (new.id, new.email, now())
  on conflict (id) do nothing;

  return new;
end;
$$;

-- Create trigger to populate profiles when a new auth user is created (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created'
  ) THEN
    EXECUTE $trig$
      CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW
      EXECUTE FUNCTION public.handle_new_auth_user();
    $trig$;
  END IF;
END
$$;

-- 4. Enable RLS and policies (run and then customize in Supabase console if needed)
-- Enable RLS (safe to run repeatedly)
ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;

-- SECURITY DEFINER helper to check whether the current jwt user is admin.
-- Using a SECURITY DEFINER function avoids RLS recursion when policies call it.
CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE((SELECT is_admin FROM public.profiles WHERE id = auth.uid()), false);
$$;

-- Owner can SELECT their own profile
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_select_own'
  ) THEN
    EXECUTE $sql$
      CREATE POLICY profiles_select_own
      ON public.profiles
      FOR SELECT
      USING ( auth.uid() = id );
    $sql$;
  END IF;
END
$$;

-- Admins (via helper) may SELECT any profile
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_select_admins'
  ) THEN
    EXECUTE $sql$
      CREATE POLICY profiles_select_admins
      ON public.profiles
      FOR SELECT
      USING ( public.is_current_user_admin() );
    $sql$;
  END IF;
END
$$;

-- Owner can UPDATE their own profile
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_update_own'
  ) THEN
    EXECUTE $sql$
      CREATE POLICY profiles_update_own
      ON public.profiles
      FOR UPDATE
      USING ( auth.uid() = id )
      WITH CHECK ( auth.uid() = id );
    $sql$;
  END IF;
END
$$;

-- Admins may UPDATE any profile (checked via helper)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_update_admins'
  ) THEN
    EXECUTE $sql$
      CREATE POLICY profiles_update_admins
      ON public.profiles
      FOR UPDATE
      USING ( public.is_current_user_admin() )
      WITH CHECK ( public.is_current_user_admin() );
    $sql$;
  END IF;
END
$$;

-- Allow a signed-in user to INSERT their own profile row (used by client upsert after sign-in)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_insert_own'
  ) THEN
    EXECUTE $sql$
      CREATE POLICY profiles_insert_own
      ON public.profiles
      FOR INSERT
      WITH CHECK ( auth.uid() = id );
    $sql$;
  END IF;
END
$$;

-- Optional: allow admins to INSERT any profile (if desired)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_insert_admins'
  ) THEN
    EXECUTE $sql$
      CREATE POLICY profiles_insert_admins
      ON public.profiles
      FOR INSERT
      WITH CHECK ( public.is_current_user_admin() );
    $sql$;
  END IF;
END
$$;

-- Note: You may want to create similar policies for auth_events if you want only admins to read them.
