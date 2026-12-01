-- เปิดสิทธิ์ RLS ให้บุคคลทั่วไป (anon / authenticated) สามารถส่งใบแจ้งซ่อม (INSERT) และติดตามสถานะ (SELECT) ได้
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert service_requests" ON public.service_requests;
CREATE POLICY "Allow public insert service_requests"
  ON public.service_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read service_requests" ON public.service_requests;
CREATE POLICY "Allow public read service_requests"
  ON public.service_requests
  FOR SELECT
  TO anon, authenticated
  USING (true);
