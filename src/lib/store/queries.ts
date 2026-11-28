import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getCatalog } from "./catalog.functions";
export const catalogQuery = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getCatalog(),
  staleTime: 60000,
});
export const cartQuery = queryOptions({
  queryKey: ["cart"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("cart_items")
      .select("*,products(*)")
      .order("created_at")
      .limit(100);
    if (error) throw error;
    return data;
  },
});
export const ordersQuery = queryOptions({
  queryKey: ["orders"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return data;
  },
});
export const profileQuery = queryOptions({
  queryKey: ["profile"],
  queryFn: async () => {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error("Silakan masuk");
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.user.id)
      .single();
    if (error) throw error;
    return data;
  },
});
export async function adminCheck() {
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) return false;
  const { data, error } = await supabase.rpc("has_role", {
    _user_id: user.user.id,
    _role: "admin",
  });
  if (error) throw error;
  return data;
}
