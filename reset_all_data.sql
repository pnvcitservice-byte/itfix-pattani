-- ==============================================================================
-- ITFix Pattani (PNVC) - Clean Start Reset + RLS + Supabase Realtime
-- คัดลอกทั้งหมดไปวางใน Supabase -> SQL Editor -> กด Run
-- ==============================================================================

-- 1. สร้างตารางหลักหากยังไม่มี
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
  reviewer_role TEXT NOT NULL DEFAULT 'ผู้ใช้งาน',
  reviewer_email TEXT DEFAULT '',
  department TEXT NOT NULL,
  device_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published',
  is_visible BOOLEAN NOT NULL DEFAULT true,
  device_id TEXT,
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

-- 1.5 เพิ่มคอลัมน์ที่อาจขาดหายในตารางเดิม (กรณีตารางถูกสร้างไว้ก่อนหน้า)
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS ticket_id TEXT;
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS device_type TEXT DEFAULT 'other';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS device_label TEXT DEFAULT 'อื่นๆ';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS device_model TEXT;
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS first_name TEXT DEFAULT '';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS last_name TEXT DEFAULT '';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS full_name TEXT DEFAULT '';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS education_level TEXT DEFAULT '';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS department TEXT DEFAULT '';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS symptom TEXT DEFAULT '';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS booking_date TEXT DEFAULT '';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS booking_time TEXT DEFAULT '';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS is_urgent BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'waiting_dropoff';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS technician_name TEXT NOT NULL DEFAULT 'รอจัดสรรช่าง';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS technician_note TEXT NOT NULL DEFAULT '';
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS photo_data_url TEXT;
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS device_id TEXT;
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE public.service_requests ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- 2. รีเซ็ตข้อมูลทดสอบทั้งหมดให้เป็นศูนย์ (Clean Start)
TRUNCATE TABLE public.reviews RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.service_requests RESTART IDENTITY CASCADE;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'repair_requests') THEN
    EXECUTE 'TRUNCATE TABLE public.repair_requests RESTART IDENTITY CASCADE';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'tickets') THEN
    EXECUTE 'TRUNCATE TABLE public.tickets RESTART IDENTITY CASCADE';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'banned_users') THEN
    EXECUTE 'TRUNCATE TABLE public.banned_users RESTART IDENTITY CASCADE';
  END IF;
END $$;

-- 3. เปิดสิทธิ์ GRANT + RLS ให้คนทั่วไป (anon, authenticated) อ่านและเพิ่มข้อมูลได้ 100%
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_all_service_requests" ON public.service_requests;
CREATE POLICY "public_all_service_requests" ON public.service_requests FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_all_reviews" ON public.reviews;
CREATE POLICY "public_all_reviews" ON public.reviews FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_all_staff_accounts" ON public.staff_accounts;
CREATE POLICY "public_all_staff_accounts" ON public.staff_accounts FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_all_system_settings" ON public.system_settings;
CREATE POLICY "public_all_system_settings" ON public.system_settings FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

INSERT INTO public.system_settings (id, is_queue_open, max_queue_per_slot, holidays)
VALUES (1, true, 5, '[]'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- 4. เปิด Supabase Realtime Publication สำหรับตาราง reviews และ service_requests
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.reviews;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.service_requests;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'repair_requests') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.repair_requests;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;
END $$;

-- 5. รีโหลด Schema Cache ของ Supabase API ทันที
NOTIFY pgrst, 'reload schema';
