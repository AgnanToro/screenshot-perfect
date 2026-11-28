import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, useEffect } from "react";
import QRCode from "qrcode";
import { Download, Printer, MessageCircle, Copy, ArrowLeft, Upload, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FilePicker } from "@/components/store/file-picker";
import { Brand } from "@/components/store/shell";
import { ordersQuery, catalogQuery } from "@/lib/store/queries";
import { metadata, rupiah, itemsOf, dateLabel, whatsappUrl } from "@/lib/store/model";
import { uploadOrderFile } from "@/lib/store/upload.functions";
import { downloadReceipt } from "@/lib/store/receipt";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated/orders/$id")({
  head: () =>
    metadata(
      "Detail Pesanan",
      "Struk digital, konfirmasi pembayaran dan bukti pengambilan pesanan Schizo.",
    ),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(ordersQuery),
      context.queryClient.ensureQueryData(catalogQuery),
    ]);
  },
  component: OrderDetail,
});
function OrderDetail() {
  const { id } = Route.useParams();
  const { data: orders } = useSuspenseQuery(ordersQuery);
  const {
    data: { settings },
  } = useSuspenseQuery(catalogQuery);
  const order = orders.find((o) => o.id === id);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState("");
  const upload = useServerFn(uploadOrderFile);
  const qc = useQueryClient();
  useEffect(() => {
    if (!order?.pickup_token) {
      setQr("");
      return;
    }
    let active = true;
    void QRCode.toDataURL(order.pickup_token, { width: 240, margin: 2 }).then((url) => {
      if (active) setQr(url);
    });
    return () => {
      active = false;
    };
  }, [order?.pickup_token]);
  if (!order)
    return (
      <div className="wrap empty-state">
        <h1 className="display">Pesanan tidak ditemukan</h1>
        <Button asChild>
          <Link to="/dashboard">Kembali</Link>
        </Button>
      </div>
    );
  async function proof() {
    if (!file || !order) return;
    setBusy(true);
    try {
      const form = new FormData();
      form.set("file", file);
      const path = await upload({ data: form });
      const { error } = await supabase.rpc("submit_proof", { _order_id: order.id, _path: path });
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["orders"] });
      setFile(null);
      toast.success("Bukti dikirim untuk diperiksa admin.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Bukti gagal dikirim");
    } finally {
      setBusy(false);
    }
  }
  async function showFile(path: string) {
    const { data, error } = await supabase.storage.from("order-files").createSignedUrl(path, 300);
    if (error) toast.error(error.message);
    else window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }
  return (
    <section className="section">
      <div className="wrap">
        <div className="receipt-actions">
          <Button asChild variant="ghost">
            <Link to="/dashboard">
              <ArrowLeft />
              Pesanan Saya
            </Link>
          </Button>
          <Button variant="outline" onClick={() => void downloadReceipt(order, settings)}>
            <Download />
            Unduh PDF
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer />
            Cetak
          </Button>
          <Button asChild variant="outline">
            <a
              href={whatsappUrl(
                settings.whatsapp,
                `Halo Schizo ScreenPrinting, saya ingin menanyakan pesanan:\nNomor Pesanan: ${order.order_number}\nNama: ${order.customer_name}\nProduk: ${itemsOf(
                  order.items,
                )
                  .map((i) => i.name)
                  .join(", ")}\nTotal: ${rupiah(order.total)}\nMohon bantuannya.`,
              )}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle />
              WhatsApp
            </a>
          </Button>
        </div>
        <div className="receipt">
          <div className="receipt-header">
            <Brand />
            <div className="text-right">
              <h1 className="display text-3xl">STRUK DIGITAL</h1>
              <p className="helper">{order.order_number}</p>
              <span
                className={`status mt-3 ${order.payment_status === "LUNAS" ? "paid" : "unpaid"}`}
              >
                {order.payment_status}
              </span>
            </div>
          </div>
          <div className="receipt-info">
            <div>
              <span className="text-muted-foreground">Pemesan</span>
              <br />
              <strong>{order.customer_name}</strong>
              <br />
              {order.whatsapp}
            </div>
            <div>
              <span className="text-muted-foreground">Tanggal transaksi</span>
              <br />
              {dateLabel(order.created_at)}
              <br />
              {order.delivery === "pickup" ? "Ambil di Workshop" : "Ekspedisi"}
            </div>
          </div>
          {itemsOf(order.items).map((i, n) => (
            <div className="cart-line" key={n}>
              <div className="flex-1">
                <h3>
                  {i.name} × {i.quantity} pcs
                </h3>
                <p>
                  {i.variant} · {Object.values(i.specs).filter(Boolean).join(" · ")}
                </p>
                <p>
                  {rupiah(i.price)} + {rupiah(i.extra)} varian / pcs
                </p>
                {i.design_path && (
                  <Button
                    variant="link"
                    size="sm"
                    className="px-0"
                    onClick={() => i.design_path && void showFile(i.design_path)}
                  >
                    <FileText />
                    Lihat Desain
                  </Button>
                )}
              </div>
              <strong className="text-sm">{rupiah((i.price + i.extra) * i.quantity)}</strong>
            </div>
          ))}
          <div className="summary">
            <div className="summary-row">
              <span>Subtotal produk</span>
              <span>{rupiah(order.subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Tambahan varian</span>
              <span>{rupiah(order.extras)}</span>
            </div>
            <div className="summary-row">
              <span>Ongkir</span>
              <span>{rupiah(order.shipping)}</span>
            </div>
            <div className="summary-total">
              <span>Total pembayaran</span>
              <span>{rupiah(order.total)}</span>
            </div>
          </div>
          {order.payment_status === "BELUM LUNAS" && (
            <div className="mt-8">
              <h2 className="display">PEMBAYARAN TRANSFER</h2>
              <div className="alert-box">
                <span>
                  Bank {settings.bank} · {settings.bank_owner}
                </span>
                <div className="flex items-center gap-3 mt-2">
                  <strong className="text-xl">{settings.bank_account}</strong>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Salin nomor rekening"
                    onClick={() =>
                      void navigator.clipboard
                        .writeText(settings.bank_account)
                        .then(() => toast.success("Nomor rekening disalin"))
                    }
                  >
                    <Copy />
                  </Button>
                </div>
                <span>Nominal: {rupiah(order.total)}</span>
              </div>
              {order.rejection_reason && (
                <p className="error-text mb-4">
                  Bukti ditolak: {order.rejection_reason}. Silakan unggah ulang.
                </p>
              )}
              {order.proof_submitted_at && (
                <p className="helper mb-4">
                  Bukti telah diterima dan menunggu pemeriksaan admin. Status tetap BELUM LUNAS
                  sampai disetujui.
                </p>
              )}
              <FilePicker file={file} onChange={setFile} label="Unggah bukti transfer" />
              <Button className="mt-4 w-full" disabled={!file || busy} onClick={() => void proof()}>
                <Upload />
                {busy
                  ? "Mengunggah..."
                  : order.proof_path
                    ? "Kirim Ulang Bukti"
                    : "Kirim Bukti Transfer"}
              </Button>
            </div>
          )}
          {order.payment_status === "LUNAS" && (
            <div className="alert-box success">
              Pembayaran telah diverifikasi pada{" "}
              {order.verified_at ? dateLabel(order.verified_at) : "tanggal tercatat"}.
            </div>
          )}
          {order.delivery === "pickup" &&
            order.pickup_ready &&
            order.payment_status === "LUNAS" &&
            !order.picked_up_at &&
            qr && (
              <div className="mt-8 text-center">
                <h2 className="display">BUKTI PENGAMBILAN</h2>
                <p className="helper">
                  {order.customer_name} · {order.order_number}
                </p>
                <img src={qr} className="qr-image" alt="QR pengambilan sekali pakai" />
                <p className="helper break-all">{order.pickup_token}</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => void downloadReceipt(order, settings, true)}
                >
                  <Download />
                  Unduh Bukti Pengambilan
                </Button>
              </div>
            )}
          {order.picked_up_at && (
            <div className="alert-box">
              Barang sudah diambil pada {dateLabel(order.picked_up_at)}. Bukti pengambilan tidak
              dapat digunakan lagi.
            </div>
          )}
          <div className="mt-7 border-t border-border pt-5">
            <p className="helper">
              {order.delivery === "shipping" ? order.address : settings.address}
            </p>
            <p className="helper">
              WhatsApp: {settings.whatsapp}
              <br />
              Terima kasih telah membuat karya bersama Schizo.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
