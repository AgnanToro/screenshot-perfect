ALTER TABLE public.products ADD COLUMN wholesale_price bigint, ADD COLUMN size_extra bigint NOT NULL DEFAULT 0;
UPDATE public.products SET wholesale_price=CASE slug WHEN 'kaos-dtf' THEN 65000 WHEN 'topi-trucker' THEN 35000 WHEN 'mug-keramik' THEN 15000 END, size_extra=CASE WHEN slug='kaos-dtf' THEN 10000 ELSE 0 END WHERE slug IN ('kaos-dtf','topi-trucker','mug-keramik');
CREATE OR REPLACE FUNCTION public.validate_product() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ DECLARE v jsonb; BEGIN IF length(trim(NEW.name)) NOT BETWEEN 1 AND 120 OR NEW.slug !~ '^[a-z0-9-]{1,120}$' OR length(NEW.description)>5000 OR NEW.minimum NOT BETWEEN 1 AND 10000 OR NEW.days NOT BETWEEN 1 AND 365 OR NEW.price<0 OR NEW.wholesale_price<0 OR NEW.size_extra<0 OR jsonb_typeof(NEW.variants)<>'array' OR jsonb_array_length(NEW.variants)>50 THEN RAISE EXCEPTION 'Informasi produk tidak valid'; END IF; FOR v IN SELECT value FROM jsonb_array_elements(NEW.variants) LOOP IF jsonb_typeof(v->'label') IS DISTINCT FROM 'string' OR length(trim(v->>'label')) NOT BETWEEN 1 AND 120 OR jsonb_typeof(v->'price') IS DISTINCT FROM 'number' OR (v->>'price')::numeric<0 OR (v->>'price')::numeric<>trunc((v->>'price')::numeric) THEN RAISE EXCEPTION 'Varian tidak valid'; END IF; END LOOP; RETURN NEW; END $$;
CREATE TRIGGER validate_product BEFORE INSERT OR UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.validate_product();
CREATE OR REPLACE FUNCTION public.checkout_cart(_name text, _whatsapp text, _delivery text, _address text, _courier text, _notes text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c record; p public.products; v jsonb; unit_extra bigint; unit_price bigint; base bigint:=0; extra bigint:=0; ship bigint:=0; line_items jsonb:='[]'; oid uuid; uid uuid:=auth.uid(); n integer:=0;
BEGIN
IF uid IS NULL THEN RAISE EXCEPTION 'Silakan masuk'; END IF;
IF _name IS NULL OR length(trim(_name)) NOT BETWEEN 2 AND 120 OR _whatsapp IS NULL OR _whatsapp !~ '^[+0-9 -]{9,20}$' OR _delivery IS NULL OR _delivery NOT IN ('pickup','shipping') OR coalesce(length(_address),0)>2000 OR coalesce(length(_courier),0)>120 OR coalesce(length(_notes),0)>2000 THEN RAISE EXCEPTION 'Informasi pemesan tidak valid'; END IF;
IF _delivery='shipping' THEN SELECT shipping_fee INTO ship FROM public.store_settings WHERE id=1; IF ship IS NULL OR coalesce(length(trim(_address)),0)<10 THEN RAISE EXCEPTION 'Ongkir perlu dikonfirmasi admin. Hubungi WhatsApp atau pilih ambil di workshop.'; END IF; END IF;
FOR c IN SELECT * FROM public.cart_items WHERE user_id=uid ORDER BY created_at FOR UPDATE LOOP
SELECT * INTO p FROM public.products WHERE id=c.product_id AND active FOR SHARE;
IF p.id IS NULL OR p.price IS NULL OR c.quantity<p.minimum OR c.quantity>10000 THEN RAISE EXCEPTION 'Harga atau jumlah produk tidak valid'; END IF;
IF c.design_path IS NOT NULL AND (split_part(c.design_path,'/',1)<>uid::text OR NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='order-files' AND name=c.design_path)) THEN RAISE EXCEPTION 'File desain tidak valid'; END IF;
IF p.kind='shirt' AND (coalesce(c.specs->>'size','') NOT IN ('S','M','L','XL','XXL','XXXL') OR coalesce(c.specs->>'print','')<>'DTF') THEN RAISE EXCEPTION 'Ukuran atau jenis sablon perlu dikonfirmasi admin'; END IF;
unit_extra:=0; v:=NULL;
IF c.variant_index<0 THEN RAISE EXCEPTION 'Varian tidak valid'; END IF;
IF jsonb_array_length(p.variants)>0 THEN v:=p.variants->c.variant_index; IF v IS NULL THEN RAISE EXCEPTION 'Varian tidak valid'; END IF; unit_extra:=(v->>'price')::bigint; ELSIF c.variant_index<>0 THEN RAISE EXCEPTION 'Varian tidak valid'; END IF;
IF p.kind='shirt' AND c.specs->>'size' IN ('XXL','XXXL') THEN unit_extra:=unit_extra+p.size_extra; END IF;
unit_price:=CASE WHEN c.quantity>=12 AND p.wholesale_price IS NOT NULL THEN p.wholesale_price ELSE p.price END;
base:=base+unit_price*c.quantity; extra:=extra+unit_extra*c.quantity;
line_items:=line_items||jsonb_build_array(jsonb_build_object('product_id',p.id,'name',p.name,'quantity',c.quantity,'price',unit_price,'extra',unit_extra,'variant',coalesce(v->>'label','Standar'),'specs',c.specs,'design_path',c.design_path)); n:=n+1;
END LOOP;
IF n=0 THEN RAISE EXCEPTION 'Keranjang kosong'; END IF;
INSERT INTO public.orders(order_number,user_id,customer_name,whatsapp,address,delivery,courier,notes,items,subtotal,extras,shipping,total) VALUES('SCZ-'||to_char(now(),'YYYY')||'-'||lpad(nextval('public.order_number_seq')::text,5,'0'),uid,trim(_name),_whatsapp,coalesce(_address,''),_delivery,coalesce(_courier,''),coalesce(_notes,''),line_items,base,extra,ship,base+extra+ship) RETURNING id INTO oid;
DELETE FROM public.cart_items WHERE user_id=uid; RETURN oid; END $$;