import { createClient } from '@supabase/supabase-js';

// Load config from environment (if available) or a local `app/config.js` file.
// IMPORTANT: Do NOT commit `app/config.js` to source control — it may contain secrets.
// For local development, copy `app/config.example.js` to `app/config.js` and fill the values.

let SUPABASE_URL = typeof process !== 'undefined' && process.env?.SUPABASE_URL ? process.env.SUPABASE_URL : '';
let SUPABASE_ANON_KEY = typeof process !== 'undefined' && process.env?.SUPABASE_ANON_KEY ? process.env.SUPABASE_ANON_KEY : '';

try {
	// eslint-disable-next-line global-require
	const local = require('./config').default;
	if (local?.SUPABASE_URL) SUPABASE_URL = local.SUPABASE_URL;
	if (local?.SUPABASE_ANON_KEY) SUPABASE_ANON_KEY = local.SUPABASE_ANON_KEY;
} catch (e) {
	// no local config found — that's fine; we'll warn below if values are missing
}

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
	// Keep this non-fatal but visible during development. In production you should
	// ensure these values are provided via secure env vars or a build-time secret.
	// Avoid logging actual secrets: only warn about missing configuration.
	// eslint-disable-next-line no-console
	console.warn('Supabase URL or anon key not found. Create `app/config.js` from `app/config.example.js` or set SUPABASE_URL/SUPABASE_ANON_KEY environment variables.');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
