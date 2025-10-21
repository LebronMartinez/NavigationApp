/*
  create_admin_user.js

  Usage (run locally):
    Windows PowerShell:
      $env:SUPABASE_URL="https://your-project.supabase.co"; $env:SUPABASE_SERVICE_ROLE_KEY="<your_service_role_key>"; node scripts/create_admin_user.js 30089621@student.toiohomai.ac.nz MyP@ssw0rd "Your Name"

    macOS / Linux:
      SUPABASE_URL="https://your-project.supabase.co" SUPABASE_SERVICE_ROLE_KEY="<your_service_role_key>" node scripts/create_admin_user.js 30089621@student.toiohomai.ac.nz MyP@ssw0rd "Your Name"

  What it does:
    - Uses the Supabase service_role key to create an auth user if one doesn't exist.
    - Upserts a row into public.profiles with is_admin = true.

  Security:
    - Keep your service_role key secret. Do NOT commit it to source control.
    - Run this script locally or on a secure server only.
*/

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { createClient } = require('@supabase/supabase-js');

const [,, email, password = null, fullName = null] = process.argv;
if (!email) {
  console.error('Usage: node scripts/create_admin_user.js <email> [password] [full name]');
  process.exit(1);
}

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

async function ensureAuthUser(email, password, fullName) {
  // Try to find existing user
  try {
    const { data: users, error: listErr } = await supabase.auth.admin.listUsers?.({ query: email }) ?? await supabase.rpc?.('list_users_by_email', { _email: email }).catch(() => ({ data: null, error: null }));
    // Note: admin.listUsers may not exist depending on SDK version; fallback to direct query on auth.users
  } catch (e) {
    // ignore
  }

  // Fallback: query auth.users table directly
  const { data: existingUsers, error: selErr } = await supabase
    .from('auth.users')
    .select('id, email')
    .eq('email', email)
    .limit(1);

  if (selErr) {
    console.error('Error checking auth.users:', selErr.message || selErr);
    throw selErr;
  }

  if (existingUsers && existingUsers.length > 0) {
    return existingUsers[0];
  }

  // Create user using admin API if available
  try {
    if (supabase.auth.admin && typeof supabase.auth.admin.createUser === 'function') {
      const createParams = { email };
      if (password) createParams.password = password;
      if (fullName) createParams.user_metadata = { full_name: fullName };
      const { data, error } = await supabase.auth.admin.createUser(createParams);
      if (error) throw error;
      return { id: data.user.id, email: data.user.email };
    }
  } catch (e) {
    // fallthrough to SQL insert
    console.warn('Admin createUser failed or not available, falling back to direct insert via SQL:', e.message || e);
  }

  // Final fallback: insert directly into auth.users with service role (careful - this mirrors what Dashboard does)
  const pwd = password ?? Math.random().toString(36).slice(2, 12) + 'A1!';
  const insertSql = `
    INSERT INTO auth.users (email, password, raw_user_meta_data, aud)
    VALUES ($1, $2, $3, 'authenticated')
    RETURNING id, email;
  `;
  // raw_user_meta_data column name may differ across projects; if this fails, user should create via Dashboard
  try {
    const { data, error } = await supabase.rpc('sql', { query: insertSql, params: [email, pwd, JSON.stringify({ full_name: fullName })] }).catch(() => ({ data: null, error: null }));
    // rpc('sql') may not exist; this is a best-effort fallback and may fail. Prefer admin.createUser or Dashboard.
  } catch (e) {
    console.error('Failed to create auth user programmatically. Please create the user in the Supabase Dashboard and re-run this script.');
    throw e;
  }

  throw new Error('Could not create auth user programmatically. Please create the auth user in Supabase Dashboard and re-run.');
}

async function upsertProfile(id, email, fullName) {
  const payload = {
    id,
    email,
    full_name: fullName ?? null,
    last_sign_in_at: new Date().toISOString(),
    is_admin: true,
  };
  const { data, error } = await supabase
    .from('profiles')
    .upsert(payload, { returning: 'representation' });
  if (error) throw error;
  return data;
}

(async () => {
  try {
    // Step 1: ensure auth user exists
    // Prefer reading from auth.users
    const { data: users, error: selErr } = await supabase
      .from('auth.users')
      .select('id, email')
      .eq('email', email)
      .limit(1);
    if (selErr) throw selErr;

    let userRecord = users && users[0];

    if (!userRecord) {
      console.log('No auth user found for', email);
      if (!password) {
        console.log('Please create the auth user in Supabase Dashboard or re-run with a password to attempt programmatic creation.');
        process.exit(1);
      }
      // Try admin.createUser if available
      try {
        if (supabase.auth.admin && typeof supabase.auth.admin.createUser === 'function') {
          console.log('Creating user via admin.createUser...');
          const createParams = { email };
          createParams.password = password;
          if (fullName) createParams.user_metadata = { full_name: fullName };
          const { data, error } = await supabase.auth.admin.createUser(createParams);
          if (error) throw error;
          userRecord = { id: data.user.id, email: data.user.email };
        } else {
          console.error('Admin API not available in this supabase-js version. Please create the user via Dashboard.');
          process.exit(1);
        }
      } catch (e) {
        console.error('Failed to create user programmatically:', e.message || e);
        process.exit(1);
      }
    }

    console.log('Auth user id:', userRecord.id);

    // Step 2: upsert profile and mark admin
    const res = await upsertProfile(userRecord.id, email, fullName);
    console.log('Profile upsert result:', res);
    console.log('Done — user promoted to admin. In the app, open Profile → Refresh role (or sign out/in).');
  } catch (e) {
    console.error('Error:', e.message || e);
    process.exit(1);
  }
})();
