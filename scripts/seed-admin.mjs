/**
 * Seed script: creates a Super Admin user in Supabase Auth + profiles table.
 *
 * Usage:
 *   node scripts/seed-admin.mjs
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY env var (find it in Supabase Dashboard → Settings → API).
 * The service role key bypasses Row-Level Security so we can set the admin role directly.
 */

import { createClient } from '@supabase/supabase-js';

// ── Config ───────────────────────────────────────────────────────────
const SUPABASE_URL = 'https://vmsfgowlvalpzxxjpkzh.supabase.co';

const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SERVICE_ROLE_KEY) {
  console.error('❌  Missing SUPABASE_SERVICE_ROLE_KEY environment variable.');
  console.error('   Set it before running:');
  console.error('     $env:SUPABASE_SERVICE_ROLE_KEY = "your-service-role-key"');
  console.error('   (find it in Supabase Dashboard → Settings → API → service_role)');
  process.exit(1);
}

// Super Admin credentials
const ADMIN_EMAIL    = 'superadmin@kns.com';
const ADMIN_PASSWORD = 'Admin@2026!';
const ADMIN_NAME     = 'Super Admin';

// ── Supabase client with service role (bypasses RLS) ─────────────────
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log('Creating super admin account...\n');

  // 1. Create auth user (or retrieve if already exists)
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,                // skip email verification
    user_metadata: { full_name: ADMIN_NAME, role: 'admin' },
  });

  if (authError) {
    if (authError.message.includes('already been registered')) {
      console.log('ℹ️  Auth user already exists. Updating profile role...');
      // Fetch existing user by email
      const { data: { users } } = await supabase.auth.admin.listUsers();
      const existing = users.find((u) => u.email === ADMIN_EMAIL);
      if (!existing) { console.error('❌  Could not find existing user.'); process.exit(1); }
      await upsertProfile(existing.id);
    } else {
      console.error('❌  Auth error:', authError.message);
      process.exit(1);
    }
  } else {
    console.log('✅  Auth user created:', authData.user.id);
    await upsertProfile(authData.user.id);
  }

  console.log('\n🎉  Super Admin ready!');
  console.log('   Email:    ', ADMIN_EMAIL);
  console.log('   Password: ', ADMIN_PASSWORD);
  console.log('   Role:      admin');
  console.log('\n   Sign in at your app\'s /signin page.');
}

async function upsertProfile(userId) {
  const { error } = await supabase.from('profiles').upsert({
    id: userId,
    full_name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    role: 'admin',
    department: 'Administration',
    status: 'Active',
  }, { onConflict: 'id' });

  if (error) {
    console.error('❌  Profile upsert error:', error.message);
    process.exit(1);
  }
  console.log('✅  Profile set to admin role');
}

main();
