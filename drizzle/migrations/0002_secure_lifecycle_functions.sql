REVOKE EXECUTE ON FUNCTION public.new_customer() FROM public,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.confirm_operator() FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.new_customer() TO service_role;
GRANT EXECUTE ON FUNCTION public.confirm_operator() TO service_role;