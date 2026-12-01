-- ==============================================================================
-- ITFix Pattani - Full Database Setup, RLS Unlock & Clean Test Bans
-- นำไปวางใน Supabase -> SQL Editor -> กด Run ครั้งเดียวจบ
-- ==============================================================================

-- 1. ปลดล็อก RLS สำหรับตาราง service_requests (แจ้งซ่อม & ติดตามสถานะ)
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_all_service_requests" ON public.service_requests;
DROP POLICY IF EXISTS "Allow public insert service_requests" ON public.service_requests;
DROP POLICY IF EXISTS "Allow public read service_requests" ON public.service_requests;

CREATE POLICY "Allow public read service_requests"
  ON public.service_requests FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert service_requests"
  ON public.service_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow admin update service_requests"
  ON public.service_requests FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow admin delete service_requests"
  ON public.service_requests FOR DELETE TO anon, authenticated USING (true);

-- 2. ปลดล็อก RLS สำหรับตาราง reviews (รีวิวจริงจากผู้ใช้งาน)
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_all_reviews" ON public.reviews;
DROP POLICY IF EXISTS "Allow public read reviews" ON public.reviews;
DROP POLICY IF EXISTS "Allow public insert reviews" ON public.reviews;

CREATE POLICY "Allow public read reviews"
  ON public.reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert reviews"
  ON public.reviews FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow admin update reviews"
  ON public.reviews FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow admin delete reviews"
  ON public.reviews FOR DELETE TO anon, authenticated USING (true);

-- 3. ปลดล็อก RLS สำหรับตาราง staff_accounts, system_settings, banned_users
ALTER TABLE public.staff_accounts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_all_staff_accounts" ON public.staff_accounts;
CREATE POLICY "public_all_staff_accounts"
  ON public.staff_accounts FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_all_system_settings" ON public.system_settings;
CREATE POLICY "public_all_system_settings"
  ON public.system_settings FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

ALTER TABLE public.banned_users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_all_banned_users" ON public.banned_users;
CREATE POLICY "public_all_banned_users"
  ON public.banned_users FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 4. ล้างประวัติการแบนทดสอบที่ค้างอยู่ทั้งหมด
DELETE FROM public.banned_users;
