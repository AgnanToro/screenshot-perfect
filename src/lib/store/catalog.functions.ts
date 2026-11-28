import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Katalog belum tersedia");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const [products, settings] = await Promise.all([
    client
      .from("products")
      .select("*")
      .eq("active", true)
      .order("price", { ascending: false, nullsFirst: false })
      .limit(100),
    client.from("store_settings").select("*").eq("id", 1).single(),
  ]);
  if (products.error || settings.error)
    throw new Error("Katalog tidak dapat dimuat. Silakan coba lagi.");
  return { products: products.data, settings: settings.data };
});
