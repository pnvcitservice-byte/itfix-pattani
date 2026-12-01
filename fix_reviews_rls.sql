-- เปิดสิทธิ์ RLS ให้บุคคลทั่วไป (anon / authenticated) สามารถเพิ่มและอ่านรีวิวในตาราง reviews ได้
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert reviews" ON public.reviews;
CREATE POLICY "Allow public insert reviews"
  ON public.reviews
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read reviews" ON public.reviews;
CREATE POLICY "Allow public read reviews"
  ON public.reviews
  FOR SELECT
  TO anon, authenticated
  USING (true);
