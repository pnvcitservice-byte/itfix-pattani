-- ==============================================================================
-- ITFix Pattani (PNVC) - Fix Public Reviews + Service Requests + Realtime
-- บัญชีหลัก: pnvcitservice@gmail.com | โปรเจกต์: sqwxbeslnvebelswtjbs.supabase.co
-- คัดลอกทั้งหมดไปวางใน Supabase -> SQL Editor -> กด Run
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  reviewer_name TEXT NOT NULL,
  reviewer_role TEXT NOT NULL DEFAULT 'ผู้ใช้งาน',
  reviewer_email TEXT DEFAULT '',
  department TEXT NOT NULL DEFAULT '-',
  device_name TEXT NOT NULL DEFAULT '-',
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published',
  is_visible BOOLEAN NOT NULL DEFAULT true,
  device_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS reviewer_role TEXT NOT NULL DEFAULT 'ผู้ใช้งาน';
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS reviewer_email TEXT DEFAULT '';
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published';

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_all_reviews" ON public.reviews;
CREATE POLICY "public_all_reviews" ON public.reviews
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'service_requests') THEN
    ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "public_all_service_requests" ON public.service_requests;
    CREATE POLICY "public_all_service_requests" ON public.service_requests
      FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
  END IF;
END $$;

DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.reviews;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'service_requests') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.service_requests;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
