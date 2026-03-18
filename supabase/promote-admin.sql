-- ============================================================
-- KNS Inventory — Super Admin Setup
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================
--
-- HOW TO USE (two steps):
--
-- STEP A — Create the auth user via the Supabase Dashboard:
--   1. Go to Authentication → Users
--   2. Click "Add user" → "Create new user"
--   3. Email:    superadmin@kns.com
--      Password: Admin@2026!
--      Check "Auto Confirm User"
--   4. Click "Create user"
--
-- STEP B — Run this SQL to promote the profile to admin:
-- ============================================================

-- Promote the user to super admin
UPDATE public.profiles
SET role = 'admin',
    full_name = 'Super Admin',
    department = 'Administration',
    status = 'Active'
WHERE email = 'superadmin@kns.com';

-- If the trigger didn't create a profile, insert one
INSERT INTO public.profiles (id, full_name, email, role, department, status)
SELECT id, 'Super Admin', 'superadmin@kns.com', 'admin', 'Administration', 'Active'
FROM auth.users
WHERE email = 'superadmin@kns.com'
  AND NOT EXISTS (SELECT 1 FROM public.profiles WHERE email = 'superadmin@kns.com');

-- ============================================================
-- Credentials:
--   Email:    superadmin@kns.com
--   Password: Admin@2026!
-- ============================================================
