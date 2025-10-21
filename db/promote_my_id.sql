-- Promote my account by UUID (run in Supabase SQL editor)
-- Normalized UUID taken from the app User ID 665CE0EFCC3241D48BB51FB62E6C16E7
-- Normalized (hyphenated, lower-case): 665ce0ef-cc32-41d4-8bb5-1fb62e6c16e7
-- Email used: 30089621@student.toiohomai.ac.nz

INSERT INTO public.profiles (id, email, full_name, created_at, last_sign_in_at, is_admin)
VALUES (
  '665ce0ef-cc32-41d4-8bb5-1fb62e6c16e7',
  '30089621@student.toiohomai.ac.nz',
  NULL,
  now(),
  now(),
  true
)
ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email,
      is_admin = true
RETURNING id, email, is_admin;

-- Notes:
-- 1) Run this in the Supabase project SQL editor for the project you use in the app.
-- 2) If you get "no rows returned" or an FK violation, verify an auth.users row exists for the email
--    (Authentication -> Users in the dashboard). If it doesn't, create the user there or sign up via the app,
--    then re-run this SQL.
-- 3) After running, open the app, sign out & sign in (or press Profile -> Refresh role). The app should
--    now detect is_admin = true for your account.
