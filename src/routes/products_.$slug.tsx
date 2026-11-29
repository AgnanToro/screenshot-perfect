import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  MessageCircle,
  ShoppingBag,
  Minus,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FilePicker } from "@/components/store/file-picker";
import { useStoreAuth } from "@/components/store/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { catalogQuery } from "@/lib/store/queries";
import { metadata, rupiah, calculate, variantsOf, whatsappUrl, unitPrice, productionEstimate } from "@/lib/store/model";
import { uploadOrderFile } from "@/lib/store/upload.functions";
export const Route = createFileRoute("/products_/$slug")({
  loader: async ({ context }) => {
    return await context.queryClient.ensureQueryData(catalogQuery);
  },
  head: ({ loaderData, params }) => {
    const p = loaderData?.products.find((p) => p.slug === params.slug);
    const tags = metadata(p?.name ?? "Produk", p?.description ?? "Produk custom Schizo ScreenPrinting.");
    return { meta: [...tags.meta, ...(p?.image_url.startsWith("https://") ? [{ property: "og:image", content: p.image_url }, { name: "twitter:image", content: p.image_url }] : [])] };
  },
  component: ProductDetail,
});
function ProductDetail() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(catalogQuery);
  const product = data.products.find((p) => p.slug === slug);
  const [size, setSize] = useState("L");
  const [color, setColor] = useState("Hitam");
  const [print, setPrint] = useState("DTF");
  const [index, setIndex] = useState(0);
  const [qty, setQty] = useState(product?.minimum ?? 12);
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const { user } = useStoreAuth();
  const qc = useQueryClient();
  const upload = useServerFn(uploadOrderFile);
  if (!product)
    return (
      <div className="wrap empty-state">
        <h1 className="display">Produk tidak ditemukan</h1>
        <Button asChild>
          <Link to="/products">Kembali ke katalog</Link>
        </Button>
      </div>
    );
  const variants = variantsOf(product.variants);
  const quote =
    product.price === null ||
    (product.kind === "shirt" && print !== "DTF");
  let total = { subtotal: 0, extras: 0, total: 0 };
  try {
    total = calculate(product, qty, index, size);
  } catch {
    /* invalid quantities are handled on submit */
  }
  async function add() {
    if (!product || !user) return;
    setBusy(true);
    try {
      calculate(product, qty, index, size);
      let path: string | null = null;
      if (file) {
        const form = new FormData();
        form.set("file", file);
        path = await upload({ data: form });
      }
      const specs = { ...(product.kind === "shirt" ? { size, color, print } : {}), notes };
      const { error } = await supabase.from("cart_items").insert({
        user_id: user.id,
        product_id: product.id,
        quantity: qty,
        variant_index: index,
        specs,
        design_path: path,
      });
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["cart"] });
      setAdded(true);
      toast.success("Produk ditambahkan ke keranjang");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal menambahkan produk");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="section">
      <div className="wrap">
        <div className="breadcrumb">
          <Link to="/">Beranda</Link>
          <ChevronRight />
          <Link to="/products">Produk</Link>
          <ChevronRight />
          <span>{product.name}</span>
        </div>
        <div className="detail-grid">
          <div>
            {product.image_url ? (
              <img className="detail-photo" src={product.image_url} alt={product.name} />
            ) : (
              <div className="detail-photo grid place-items-center">
                <ShoppingBag className="size-20 text-muted-foreground" />
              </div>
            )}
            <div className="flex gap-5 mt-5 text-xs text-muted-foreground">
              <span className="flex gap-2 items-center">
                <ShieldCheck className="size-4" />
                Custom sesuai desainmu
              </span>
              <span>Estimasi {productionEstimate(qty, product.days)} hari</span>
            </div>
            <p className="helper">Foto merupakan ilustrasi desain custom.</p>
          </div>
          <div>
            <span className="eyebrow text-muted-foreground">{product.category}</span>
            <h1 className="detail-title display">{product.name.toUpperCase()}</h1>
            <p className="detail-description">{product.description}</p>
            <div className="detail-price">
              {product.price === null ? "Minta penawaran" : rupiah(unitPrice(product, qty))}
              {product.price !== null && <small> / pcs · Min. {product.minimum} pcs</small>}
            </div>
            {product.wholesale_price !== null && <p className="helper mb-5">Satuan (1–11 pcs): {rupiah(product.price ?? 0)}/pcs · Grosir (12+ pcs): {rupiah(product.wholesale_price)}/pcs</p>}
            {product.price !== null && (
              <>
                {product.kind === "shirt" && (
                  <>
                    <div className="field-group">
                      <label className="form-label">Ukuran</label>
                      <div className="choice-row">
                        {["S", "M", "L", "XL", "XXL", "XXXL"].map((s) => (
                          <Button
                            key={s}
                            variant="outline"
                            data-active={size === s}
                            onClick={() => {
                              setSize(s);
                              setAdded(false);
                            }}
                          >
                            {s}
                          </Button>
                        ))}
                      </div>
                      <p className="helper">S / M / L / XL tanpa tambahan · XXL / XXXL +{rupiah(product.size_extra)}/pcs</p>
                    </div>
                    <div className="field-grid">
                      <div className="field-group">
                        <label className="form-label" htmlFor="color">
                          Warna kaos
                        </label>
                        <select
                          id="color"
                          className="field"
                          value={color}
                          onChange={(e) => {
                            setColor(e.target.value);
                            setAdded(false);
                          }}
                        >
                          <option>Hitam</option>
                          <option>Putih</option>
                        </select>
                      </div>
                      <div className="field-group">
                        <label className="form-label" htmlFor="print">
                          Jenis sablon
                        </label>
                        <select
                          id="print"
                          className="field"
                          value={print}
                          onChange={(e) => {
                            setPrint(e.target.value);
                            setAdded(false);
                          }}
                        >
                          <option>DTF</option>
                          <option>Plastisol/Rubber</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}
                {variants.length > 0 && (
                  <div className="field-group">
                    <label className="form-label" htmlFor="variant">
                      {product.kind === "shirt" ? "Area sablon" : "Kemasan"}
                    </label>
                    <select
                      id="variant"
                      className="field"
                      value={index}
                      onChange={(e) => {
                        setIndex(Number(e.target.value));
                        setAdded(false);
                      }}
                    >
                      {variants.map((v, i) => (
                        <option key={v.label} value={i}>
                          {v.label} {v.price ? `(+${rupiah(v.price)}/pcs)` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="field-group">
                  <label className="form-label" htmlFor="quantity">
                    Jumlah pesanan
                  </label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Kurangi jumlah"
                      disabled={qty <= product.minimum}
                      onClick={() => {
                        setQty((q) => q - 1);
                        setAdded(false);
                      }}
                    >
                      <Minus />
                    </Button>
                    <input
                      id="quantity"
                      type="number"
                      min={product.minimum}
                      max={10000}
                      className="field w-24 text-center"
                      value={qty}
                      onChange={(e) => {
                        setQty(Number(e.target.value));
                        setAdded(false);
                      }}
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Tambah jumlah"
                      onClick={() => {
                        setQty((q) => q + 1);
                        setAdded(false);
                      }}
                    >
                      <Plus />
                    </Button>
                    <span className="helper ml-2">Min. {product.minimum} pcs</span>
                  </div>
                </div>
                <div className="field-group">
                  <label className="form-label">
                    File desain{" "}
                    <span className="text-muted-foreground font-normal">(opsional)</span>
                  </label>
                  <FilePicker
                    file={file}
                    onChange={(f) => {
                      setFile(f);
                      setAdded(false);
                    }}
                  />
                  <p className="helper">
                    File JPG dan PNG sebaiknya menggunakan background transparan dan resolusi jernih
                    agar hasil sablon tidak pecah.
                  </p>
                </div>
                <div className="field-group">
                  <label className="form-label" htmlFor="notes">
                    Catatan <span className="text-muted-foreground font-normal">(opsional)</span>
                  </label>
                  <textarea
                    id="notes"
                    className="field"
                    placeholder="Detail tambahan untuk pesanan kamu..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </>
            )}
            {quote ? (
              <div className="alert-box">
                {product.price === null
                  ? "Harga produk ini disesuaikan dengan kebutuhan kamu."
                  : "Harga untuk ukuran atau jenis sablon ini perlu dikonfirmasi admin."}
                <Button asChild className="mt-3 w-full">
                  <a
                    href={whatsappUrl(
                      data.settings.whatsapp,
                      `Halo Schizo, saya ingin penawaran ${product.name}, ${qty} pcs, ${size}, ${print}.`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle />
                    Konsultasi Harga
                  </a>
                </Button>
              </div>
            ) : (
              <>
                <div className="summary">
                  <div className="summary-row">
                    <span>
                      {rupiah(unitPrice(product, qty))} × {qty} pcs
                    </span>
                    <span>{rupiah(total.subtotal)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Tambahan varian</span>
                    <span>{rupiah(total.extras)}</span>
                  </div>
                  <div className="summary-total">
                    <span>Total produk</span>
                    <span>{rupiah(total.total)}</span>
                  </div>
                  <p className="helper mb-5">Belum termasuk ongkir. Ambil di workshop gratis.</p>
                  <p className="helper">Estimasi {productionEstimate(qty, product.days)} hari; menyesuaikan kesulitan desain dan antrean produksi.</p>
                </div>
                {!user ? (
                  <Button asChild size="lg" className="w-full">
                    <Link to="/auth">
                      Masuk untuk Memesan <ArrowRight />
                    </Link>
                  </Button>
                ) : added ? (
                  <Button asChild size="lg" className="w-full">
                    <Link to="/checkout">
                      Lanjut ke Checkout <ArrowRight />
                    </Link>
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    className="w-full"
                    disabled={busy || qty < product.minimum}
                    onClick={() => void add()}
                  >
                    <ShoppingBag />
                    {busy ? "Menyimpan..." : "Tambah ke Keranjang"}
                  </Button>
                )}
                <a
                  className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground"
                  href={whatsappUrl(data.settings.whatsapp)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle className="size-4" />
                  Ada pertanyaan? Konsultasi dulu
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
