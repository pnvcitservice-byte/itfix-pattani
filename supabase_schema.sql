-- ==============================================================================
-- ITFix Pattani (PNVC) - Supabase Schema for Static Frontend (Live Server / Netlify)
-- คัดลอกทั้งหมดไปวางใน Supabase -> SQL Editor -> กด Run
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.service_requests (
  id TEXT PRIMARY KEY,
  ticket_id TEXT UNIQUE NOT NULL,
  device_type TEXT NOT NULL,
  device_label TEXT NOT NULL,
  device_model TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  full_name TEXT NOT NULL,
  education_level TEXT NOT NULL,
  department TEXT NOT NULL,
  symptom TEXT NOT NULL,
  booking_date TEXT NOT NULL,
  booking_time TEXT NOT NULL,
  is_urgent BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'waiting_dropoff',
  technician_name TEXT NOT NULL DEFAULT 'รอจัดสรรช่าง',
  technician_note TEXT NOT NULL DEFAULT '',
  photo_data_url TEXT,
  device_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  reviewer_name TEXT NOT NULL,
  department TEXT NOT NULL,
  device_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  device_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.banned_users (
  id TEXT PRIMARY KEY,
  device_id TEXT,
  user_name TEXT,
  reason TEXT NOT NULL DEFAULT 'ตรวจพบพฤติกรรมสแปม',
  banned_by TEXT NOT NULL DEFAULT 'Admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.staff_accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'staff')) DEFAULT 'staff',
  is_active BOOLEAN NOT NULL DEFAULT true,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.system_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  is_queue_open BOOLEAN NOT NULL DEFAULT true,
  closed_message TEXT NOT NULL DEFAULT 'ขณะนี้ปิดรับจองคิวชั่วคราว กรุณาติดต่อแผนกเทคโนโลยีสารสนเทศ (IT) อาคาร 7 (ตึกสุดท้าย สีส้ม-เหลือง) วิทยาลัยอาชีวศึกษาปัตตานี',
  max_queue_per_slot INTEGER NOT NULL DEFAULT 5,
  holidays JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banned_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_all_banned_users" ON public.banned_users;
CREATE POLICY "public_all_banned_users" ON public.banned_users FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_all_service_requests" ON public.service_requests;
CREATE POLICY "public_all_service_requests" ON public.service_requests FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_all_reviews" ON public.reviews;
CREATE POLICY "public_all_reviews" ON public.reviews FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_all_staff_accounts" ON public.staff_accounts;
CREATE POLICY "public_all_staff_accounts" ON public.staff_accounts FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_all_system_settings" ON public.system_settings;
CREATE POLICY "public_all_system_settings" ON public.system_settings FOR ALL USING (true) WITH CHECK (true);

INSERT INTO public.system_settings (id, is_queue_open, max_queue_per_slot, holidays)
VALUES (1, true, 5, '[]'::jsonb)
ON CONFLICT (id) DO NOTHING;
