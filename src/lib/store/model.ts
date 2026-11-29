import type { Database, Json } from "@/integrations/supabase/types";
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type Settings = Database["public"]["Tables"]["store_settings"]["Row"];
export type Variant = { label: string; price: number };
export type OrderItem = {
  name: string;
  quantity: number;
  price: number;
  extra: number;
  variant: string;
  specs: Record<string, string>;
  design_path: string | null;
};
export const rupiah = (value: number) => "Rp" + new Intl.NumberFormat("id-ID").format(value);
export const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
export function variantsOf(value: Json): Variant[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((v) =>
    typeof v === "object" &&
    v !== null &&
    !Array.isArray(v) &&
    typeof v["label"] === "string" &&
    typeof v["price"] === "number"
      ? [{ label: v["label"], price: v["price"] }]
      : [],
  );
}
export function itemsOf(value: Json): OrderItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((v) => {
    if (
      typeof v !== "object" ||
      v === null ||
      Array.isArray(v) ||
      typeof v["name"] !== "string" ||
      typeof v["quantity"] !== "number" ||
      typeof v["price"] !== "number" ||
      typeof v["extra"] !== "number"
    )
      return [];
    const specs: Record<string, string> = {};
    const raw = v["specs"];
    if (raw && typeof raw === "object" && !Array.isArray(raw))
      for (const [k, val] of Object.entries(raw)) if (typeof val === "string") specs[k] = val;
    return [
      {
        name: v["name"],
        quantity: v["quantity"],
        price: v["price"],
        extra: v["extra"],
        variant: typeof v["variant"] === "string" ? v["variant"] : "Standar",
        specs,
        design_path: typeof v["design_path"] === "string" ? v["design_path"] : null,
      },
    ];
  });
}
export function calculate(
  product: Pick<Product, "price" | "minimum" | "variants"> & Partial<Pick<Product, "wholesale_price" | "size_extra" | "kind">>,
  quantity: number,
  variantIndex: number,
  size = "L",
) {
  if (product.price === null) throw new Error("Harga perlu dikonfirmasi admin");
  if (!Number.isInteger(quantity) || quantity < product.minimum || quantity > 10000)
    throw new Error(`Minimum order ${product.minimum} pcs`);
  const variants = variantsOf(product.variants);
  const variant = variants[variantIndex];
  if (!Number.isInteger(variantIndex) || variantIndex < 0 || (variants.length ? !variant : variantIndex !== 0)) throw new Error("Varian tidak valid");
  if (product.kind === "shirt" && !["S", "M", "L", "XL", "XXL", "XXXL"].includes(size)) throw new Error("Ukuran tidak valid");
  const subtotal = unitPrice(product, quantity) * quantity;
  const sizeExtra = product.kind === "shirt" && ["XXL", "XXXL"].includes(size) ? (product.size_extra ?? 0) : 0;
  const extras = ((variant?.price ?? 0) + sizeExtra) * quantity;
  return { subtotal, extras, total: subtotal + extras };
}
export function unitPrice(product: { price: number | null; wholesale_price?: number | null }, quantity: number) {
  return quantity >= 12 && product.wholesale_price != null ? product.wholesale_price : (product.price ?? 0);
}
export function productionEstimate(quantity: number, bulkDays = 7) {
  if (quantity === 1) return "2–3";
  if (quantity <= 5) return "4–5";
  if (quantity <= 11) return "5–6";
  return String(bulkDays);
}
export const MAX_FILE_SIZE = 50 * 1024 * 1024;
export function validateFile(file: Pick<File, "size" | "type">) {
  if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type))
    throw new Error("Gunakan file JPG, PNG, atau PDF");
  if (file.size > MAX_FILE_SIZE) throw new Error("Ukuran file maksimal 50 MB");
}
export function canCollect(
  order: Pick<
    Order,
    "payment_status" | "delivery" | "pickup_ready" | "picked_up_at" | "pickup_token"
  >,
  token: string,
) {
  return (
    order.payment_status === "LUNAS" &&
    order.delivery === "pickup" &&
    order.pickup_ready &&
    !order.picked_up_at &&
    !!order.pickup_token &&
    order.pickup_token === token
  );
}
export const metadata = (title: string, description: string) => ({
  meta: [
    { title: `${title} — Schizo ScreenPrinting` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — Schizo ScreenPrinting` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
export const whatsappUrl = (
  number: string,
  message = "Halo Schizo ScreenPrinting, saya ingin konsultasi custom printing.",
) => `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
