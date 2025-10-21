-- Promote a user to admin by email
-- Usage: edit the email below and run this file in the Supabase SQL editor

DO $$
DECLARE
  target_email text := '30089621@student.toiohomai.ac.nz';
  auth_id uuid;
  rows_updated int := 0;
BEGIN
  -- Try to find auth user by email
  SELECT id INTO auth_id FROM auth.users WHERE email = target_email LIMIT 1;

  IF auth_id IS NOT NULL THEN
    -- Upsert profile using the auth user's id
    INSERT INTO public.profiles (id, email, full_name, is_admin, created_at)
    VALUES (auth_id, target_email, NULL, true, now())
    ON CONFLICT (id) DO UPDATE
      SET is_admin = true,
          email = EXCLUDED.email;

    RAISE NOTICE 'Auth user found and profile upserted for % (id=%).', target_email, auth_id;
  ELSE
    -- If there's no auth.users row, try to mark any existing profile with that email as admin
    UPDATE public.profiles SET is_admin = true WHERE email = target_email RETURNING id INTO auth_id;
    GET DIAGNOSTICS rows_updated = ROW_COUNT;

    IF rows_updated > 0 THEN
      RAISE NOTICE 'No auth.users row found for %, but % existing profile(s) were updated to is_admin=true.', target_email, rows_updated;
    ELSE
      RAISE NOTICE 'No auth.users row or profile found for %; create the auth user first (Dashboard or Admin API) then re-run this script.', target_email;
    END IF;
  END IF;
END
$$;

-- Verification (run separately if desired):
-- SELECT p.id, p.email, p.is_admin FROM public.profiles p WHERE p.email = '30089621@student.toiohomai.ac.nz';
