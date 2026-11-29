import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ShoppingBag, Trash2, ArrowRight, MapPin, Truck, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { catalogQuery, cartQuery, profileQuery } from "@/lib/store/queries";
import { metadata, calculate, rupiah, whatsappUrl } from "@/lib/store/model";
export const Route = createFileRoute("/_authenticated/checkout")({
  head: () =>
    metadata(
      "Checkout",
      "Periksa spesifikasi, total, dan metode penerimaan pesanan Schizo sebelum pembayaran transfer.",
    ),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(cartQuery),
      context.queryClient.ensureQueryData(catalogQuery),
      context.queryClient.ensureQueryData(profileQuery),
    ]);
  },
  component: Checkout,
});
function Checkout() {
  const { data: cart } = useSuspenseQuery(cartQuery);
  const {
    data: { settings },
  } = useSuspenseQuery(catalogQuery);
  const { data: profile } = useSuspenseQuery(profileQuery);
  const [name, setName] = useState(profile.full_name);
  const [whatsapp, setWhatsapp] = useState(profile.whatsapp);
  const [address, setAddress] = useState(profile.address);
  const [delivery, setDelivery] = useState("pickup");
  const [courier, setCourier] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();
  let subtotal = 0,
    extras = 0;
  for (const line of cart) {
    if (line.products) {
      try {
        const specs = line.specs;
        const size = specs && typeof specs === "object" && !Array.isArray(specs) && typeof specs["size"] === "string" ? specs["size"] : "L";
        const calc = calculate(line.products, line.quantity, line.variant_index, size);
        subtotal += calc.subtotal;
        extras += calc.extras;
      } catch {
        /* server checkout will reject invalid items */
      }
    }
  }
  const shipping = delivery === "pickup" ? 0 : settings.shipping_fee;
  const total = subtotal + extras + (shipping ?? 0);
  async function remove(id: string) {
    const { error } = await supabase.from("cart_items").delete().eq("id", id);
    if (error) toast.error(error.message);
    else await qc.invalidateQueries({ queryKey: ["cart"] });
  }
  async function checkout(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc("checkout_cart", {
        _name: name,
        _whatsapp: whatsapp,
        _delivery: delivery,
        _address: delivery === "shipping" ? address : "",
        _courier: courier,
        _notes: notes,
      });
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["cart"] });
      await qc.invalidateQueries({ queryKey: ["orders"] });
      await navigate({ to: "/orders/$id", params: { id: data } });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : typeof error === "object" && error && "message" in error
            ? String(error.message)
            : "Pesanan gagal dibuat",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!cart.length)
    return (
      <div className="wrap empty-state">
        <ShoppingBag />
        <h1 className="display mt-5 text-4xl">KERANJANG MASIH KOSONG.</h1>
        <p className="mt-4">Mulai dari produk yang ingin kamu buat jadi milikmu.</p>
        <Button asChild>
          <Link to="/products">
            Pilih Produk <ArrowRight />
          </Link>
        </Button>
      </div>
    );
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <h1 className="display">SELANGKAH LAGI.</h1>
          <p>Periksa pesanan dan tentukan cara menerima karyamu.</p>
        </div>
      </div>
      <section className="section">
        <div className="wrap checkout-grid">
          <form onSubmit={(e) => void checkout(e)}>
            <h2 className="display text-3xl mb-6">INFORMASI PEMESAN</h2>
            <div className="field-group">
              <label className="form-label" htmlFor="full-name">
                Nama lengkap
              </label>
              <input
                id="full-name"
                className="field"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>
            <div className="field-group">
              <label className="form-label" htmlFor="whatsapp">
                Nomor WhatsApp
              </label>
              <input
                id="whatsapp"
                className="field"
                required
                type="tel"
                pattern="[+0-9 \-]{9,20}"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="08..."
                autoComplete="tel"
              />
            </div>
            <h2 className="display text-3xl my-6">PENERIMAAN BARANG</h2>
            <div className="choice-row mb-5">
              <Button
                type="button"
                variant="outline"
                data-active={delivery === "pickup"}
                onClick={() => setDelivery("pickup")}
              >
                <MapPin />
                Ambil di Workshop
              </Button>
              <Button
                type="button"
                variant="outline"
                data-active={delivery === "shipping"}
                onClick={() => setDelivery("shipping")}
              >
                <Truck />
                Ekspedisi
              </Button>
            </div>
            {delivery === "pickup" ? (
              <div className="alert-box">
                <strong>Tanpa ongkir.</strong>
                <br />
                {settings.address}
                <br />
                {settings.hours}
              </div>
            ) : (
              <>
                <div className="field-group">
                  <label className="form-label" htmlFor="address">
                    Alamat pengiriman lengkap
                  </label>
                  <textarea
                    id="address"
                    className="field"
                    required
                    minLength={10}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="form-label" htmlFor="courier">
                    Jasa pengiriman
                  </label>
                  <input
                    id="courier"
                    className="field"
                    value={courier}
                    onChange={(e) => setCourier(e.target.value)}
                    placeholder="Jasa pengiriman sesuai kesepakatan admin"
                  />
                </div>
                {shipping === null && (
                  <div className="alert-box">
                    Ongkir belum tersedia. Konsultasikan alamat dan jasa pengiriman dengan admin
                    sebelum checkout.
                    <a
                      href={whatsappUrl(
                        settings.whatsapp,
                        `Halo Schizo, mohon konfirmasi ongkir untuk alamat ${address}.`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 text-primary mt-2"
                    >
                      <MessageCircle className="size-4" />
                      Konfirmasi Ongkir
                    </a>
                  </div>
                )}
              </>
            )}
            <div className="field-group">
              <label className="form-label" htmlFor="checkout-notes">
                Catatan tambahan (opsional)
              </label>
              <textarea
                id="checkout-notes"
                className="field"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <Button className="w-full h-11" disabled={busy || shipping === null}>
              {busy ? "Membuat pesanan..." : "Buat Pesanan & Lanjut Bayar"}
              <ArrowRight />
            </Button>
            <p className="helper">
              Pembayaran transfer BNI. Pesanan belum lunas sampai diverifikasi admin.
            </p>
          </form>
          <aside className="checkout-summary">
            <h2 className="display">RINGKASAN PESANAN</h2>
            {cart.map((line) => (
              <div className="cart-line" key={line.id}>
                {line.products?.image_url && (
                  <img src={line.products.image_url} alt={line.products.name} />
                )}
                <div className="flex-1">
                  <h3>{line.products?.name ?? "Produk tidak tersedia"}</h3>
                  <p>
                    {line.quantity} pcs ·{" "}
                    {line.design_path ? "Desain terlampir" : "Tanpa file desain"}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Hapus ${line.products?.name}`}
                  onClick={() => void remove(line.id)}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
            <div className="summary">
              <div className="summary-row">
                <span>Subtotal produk</span>
                <span>{rupiah(subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Tambahan varian</span>
                <span>{rupiah(extras)}</span>
              </div>
              <div className="summary-row">
                <span>Biaya desain</span>
                <span>Tidak ditambahkan</span>
              </div>
              <div className="summary-row">
                <span>Ongkir</span>
                <span>{shipping === null ? "Konfirmasi admin" : rupiah(shipping)}</span>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <span>{shipping === null ? "Belum final" : rupiah(total)}</span>
              </div>
            </div>
            <p className="helper mt-4">Harga diperiksa kembali saat pesanan dibuat.</p>
          </aside>
        </div>
      </section>
    </>
  );
}
