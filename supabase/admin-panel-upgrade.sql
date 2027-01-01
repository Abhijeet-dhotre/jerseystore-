-- =========================================================================
-- PEREIRA JERSEYS — OWNER ADMIN PANEL OPTIONAL SCHEMA UPGRADE (IDEMPOTENT)
-- Safe to run in Supabase SQL Editor. Keeps all existing RLS policies intact.
-- =========================================================================

-- 1. Orders: courier, tracking number, shipped timestamp, payment status, email
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS courier_name TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS tracking_number TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS shipped_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS customer_email TEXT DEFAULT '';

-- 2. Profiles: optional email mirror so Clients table shows email cleanly
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email TEXT DEFAULT '';

-- Backfill existing profile emails from auth.users (one-time safe update)
UPDATE public.profiles p
SET email = u.email
FROM auth.users u
WHERE p.id = u.id
  AND (p.email IS NULL OR p.email = '');

-- 3. Products: per-size stock tracking (S, M, L, XL, XXL)
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS stock_by_size JSONB
  DEFAULT '{"S":5,"M":8,"L":8,"XL":5,"XXL":3}'::jsonb;
