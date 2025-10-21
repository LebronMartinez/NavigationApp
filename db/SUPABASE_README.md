Supabase setup for NavigationApp

This README describes the SQL and client steps to enable profile auditing and an Admin UI.

1) Run the SQL
- Open the Supabase dashboard -> SQL Editor and run `db/setup.sql` (included in repo).
- This creates `profiles`, `auth_events`, and a trigger to insert a profile row when a new auth user is created.

2) Enable admin account(s)
- After creating the tables, mark at least one profile as admin to bootstrap policies:

  update public.profiles
  set is_admin = true
  where email = 'your-admin@example.com';

3) Policies and security
- The `db/setup.sql` has basic RLS policies for `profiles`. Review them in the Supabase UI and test policy behavior using the Policy Editor.
- Consider creating RLS for `auth_events` so only admins can view audit logs.

4) Client changes
- `app/context/AuthContext.js` now upserts `profiles` and inserts `auth_events` on sign-in/up (uses `supabase` client).
- `app/screens/AdminScreen.js` is an admin UI to list users and toggle admin flags.
- `app/Navigation/AppNavigator.js` registers the `Admin` route and `app/screens/MapScreen.js` shows an Admin drawer item when the signed-in user is admin.

5) Testing
- Start the app locally and sign up with a test email. Verify a row appears in `profiles` and `auth_events` in Supabase.
- Promote your email to admin and verify Admin screen loads and shows profiles.

7) Quick promote helper (idempotent)
- The repo includes `db/make_admin.sql` which will update an existing `profiles` row to set `is_admin = true` for the email you specify, or will insert a profile row (with is_admin = true) if the auth user exists but no profile yet.
- To run it:
  - Open Supabase Dashboard → SQL Editor.
  - Open `db/make_admin.sql` from this repo, adjust the `admin_email` value if needed (it's prefilled in the file), and run the script.
  - The script returns the affected row (id, email, is_admin). After running, open the app and use Profile → Refresh role or sign out/in.
  - Note: `db/make_admin.sql` in this repo is pre-filled with the email `30089621@student.toiohomai.ac.nz`. If that's your account, you can run it as-is. Otherwise edit the `\set admin_email` line before running.

6) Security notes
- Client-side insertion of audit rows is convenient but not fully tamper-proof. For stronger guarantees, insert audit rows server-side (Edge Function or Postgres trigger).
- Keep your anon and service_role keys secure and do not commit them to public repos.

If you want, I can also:
- Add `auth_events` listing to Admin screen.
- Add an Edge Function to securely write audit logs.
- Add a profile edit screen (name/avatar).
