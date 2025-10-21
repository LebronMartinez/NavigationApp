-- Run this SQL in your Supabase project's SQL editor to mark an email as admin.
-- Replace 'your-admin@example.com' with the actual admin email.

BEGIN;
WITH admin AS (
	SELECT '30089621@student.toiohomai.ac.nz'::text AS email
),
updated AS (
	-- Try to update an existing profile
	UPDATE public.profiles p
	SET is_admin = TRUE
	FROM admin a
	WHERE p.email = a.email
	RETURNING p.id, p.email, p.is_admin
)
-- If no profile existed, insert one using auth.users (if the auth user exists)
INSERT INTO public.profiles (id, email, full_name, created_at, last_sign_in_at, is_admin)
SELECT u.id, u.email, NULL AS full_name, now(), now(), TRUE
FROM auth.users u, admin a
WHERE u.email = a.email
	AND NOT EXISTS (SELECT 1 FROM updated)
RETURNING id, email, is_admin;

COMMIT;

-- Notes:
-- 1) If you get "No rows returned", verify the auth user exists in `auth.users`:
--    SELECT id, email FROM auth.users WHERE email = '30089621@student.toiohomai.ac.nz';
-- 2) If the auth user does not exist, create the user in Dashboard -> Authentication -> Users
--    (or sign up via the app), then re-run this script.
