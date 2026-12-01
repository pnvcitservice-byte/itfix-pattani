-- ==============================================================================
-- ITFix Pattani (PNVC) - ล้างข้อมูลแบนถาวรเก่าทั้งหมดใน Supabase
-- นำไปวางใน Supabase -> SQL Editor -> กด Run
-- ==============================================================================
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'banned_users'
  ) THEN
    DELETE FROM public.banned_users;
  END IF;
END $$;
