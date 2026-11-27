DROP POLICY products_read ON public.products;
CREATE POLICY products_public_read ON public.products FOR SELECT TO anon USING(active);
CREATE POLICY products_member_read ON public.products FOR SELECT TO authenticated USING(active OR (select public.has_role((select auth.uid()),'admin')));