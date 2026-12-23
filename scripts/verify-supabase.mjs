/**
 * Live Supabase Connectivity & RLS Security Verification Script
 * Uses ONLY the public VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from .env.
 * Never requires or touches the Supabase service_role key.
 *
 * Usage: node scripts/verify-supabase.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnv(envPath) {
  if (!fs.existsSync(envPath)) return {};
  const out = {};
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

const env = {
  ...loadEnv(path.resolve(process.cwd(), '.env')),
  ...process.env,
};

const url = env.VITE_SUPABASE_URL?.trim();
const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim();

if (!url || !anonKey || url.includes('your-project-id') || anonKey.includes('your-public-anon-key')) {
  console.error('MISSING_CREDENTIALS: Please create .env with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  process.exit(2);
}

const supabase = createClient(url, anonKey);
let failures = 0;

function pass(name, detail = '') {
  console.log(`PASS  ${name}${detail ? ` — ${detail}` : ''}`);
}

function fail(name, detail = '') {
  failures += 1;
  console.error(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`);
}

console.log(`Verifying Supabase project: ${url}\n`);

// 1. Public readable portfolio tables
for (const table of [
  'profiles',
  'projects',
  'experiences',
  'skills',
  'education',
  'certifications',
  'social_links',
]) {
  const { data, error } = await supabase.from(table).select('id').limit(20);
  if (error) {
    fail(`Public SELECT on ${table}`, error.message);
  } else {
    pass(`Public SELECT on ${table}`, `${data.length} published row(s)`);
  }
}

// 2. RLS: Public MUST NOT read contact_messages
{
  const { data, error } = await supabase.from('contact_messages').select('id').limit(5);
  if (error) {
    pass('RLS blocks public SELECT on contact_messages', error.message);
  } else if (Array.isArray(data) && data.length === 0) {
    pass('RLS blocks public SELECT on contact_messages', '0 rows visible to anon');
  } else {
    fail('RLS blocks public SELECT on contact_messages', `Exposed ${data.length} row(s)!`);
  }
}

// 3. RLS: Public MUST NOT read admin_users
{
  const { data, error } = await supabase.from('admin_users').select('user_id').limit(5);
  if (error) {
    pass('RLS blocks public SELECT on admin_users', error.message);
  } else if (Array.isArray(data) && data.length === 0) {
    pass('RLS blocks public SELECT on admin_users', '0 rows visible to anon');
  } else {
    fail('RLS blocks public SELECT on admin_users', `Exposed ${data.length} row(s)!`);
  }
}

// 4. RLS: Public MUST NOT insert into projects
{
  const { error } = await supabase.from('projects').insert([
    {
      title: 'RLS Probe',
      slug: `rls-probe-${Date.now()}`,
      category: 'Test',
      short_description: 'Should be rejected by RLS',
    },
  ]);
  if (error) {
    pass('RLS blocks public INSERT on projects', error.message);
  } else {
    fail('RLS blocks public INSERT on projects', 'Anonymous INSERT unexpectedly succeeded!');
  }
}

// 5. Public INSERT on contact_messages reaches validation (zero-row probe — rejects invalid short payload without inserting)
{
  const { error } = await supabase.from('contact_messages').insert([
    {
      full_name: 'x',
      email: 'not-an-email',
      subject: 'x',
      message: 'short',
      is_read: false,
      is_archived: false,
    },
  ]);
  if (error && !error.message.toLowerCase().includes('permission denied for table')) {
    pass('Public INSERT grant active on contact_messages (validation enforced)', error.message);
  } else if (error) {
    fail('Public INSERT grant active on contact_messages', error.message);
  } else {
    fail('Public INSERT validation on contact_messages', 'Invalid probe payload unexpectedly succeeded!');
  }
}

// 6. Storage: Public MUST NOT upload to portfolio-media
{
  const blob = new Blob(['test'], { type: 'image/png' });
  const { error } = await supabase.storage
    .from('portfolio-media')
    .upload(`projects/rls-probe-${Date.now()}.png`, blob);
  if (error) {
    pass('Storage RLS blocks public upload to portfolio-media', error.message);
  } else {
    fail('Storage RLS blocks public upload to portfolio-media', 'Anonymous upload unexpectedly succeeded!');
  }
}

console.log('');
if (failures > 0) {
  console.error(`Verification completed with ${failures} failure(s).`);
  process.exit(1);
}
console.log('All public connectivity and RLS security checks passed.');
