import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Search, Check, X, FileText, PackageCheck, ScanLine, CameraOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AdminNav } from "./dashboard-nav";
import { supabase } from "@/integrations/supabase/client";
import { ordersQuery } from "@/lib/store/queries";
import { rupiah, dateLabel, itemsOf, canCollect, type Order } from "@/lib/store/model";
export function AdminOrders({ mode = "orders" }: { mode?: "orders" | "payments" | "pickup" }) {
  const { data: orders } = useSuspenseQuery(ordersQuery);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);
  const [reason, setReason] = useState("");
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [proofUrl, setProofUrl] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const qc = useQueryClient();
  const current = orders.find((o) => o.id === selected?.id) ?? selected;
  useEffect(() => {
    return () => stopRef.current?.();
  }, []);
  useEffect(() => {
    if (!scanning || !videoRef.current) return;
    let disposed = false;
    void import("@zxing/browser")
      .then(async ({ BrowserQRCodeReader }) => {
        const reader = new BrowserQRCodeReader();
        const controls = await reader.decodeFromVideoDevice(
          undefined,
          videoRef.current ?? undefined,
          (result) => {
            if (result) {
              setToken(result.getText());
              setScanning(false);
              stopRef.current?.();
            }
          },
        );
        if (disposed) controls.stop();
        else stopRef.current = () => controls.stop();
      })
      .catch(() => {
        toast.error("Kamera tidak dapat dibuka. Izinkan kamera atau masukkan kode pengambilan.");
        setScanning(false);
      });
    return () => {
      disposed = true;
      stopRef.current?.();
    };
  }, [scanning]);
  async function viewFile(path: string, inline = false) {
    const { data, error } = await supabase.storage.from("order-files").createSignedUrl(path, 300);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (inline) setProofUrl(data.signedUrl);
    else window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }
  async function action(type: string) {
    if (!current) return;
    if (type === "reject" && reason.trim().length < 3) {
      toast.error("Alasan penolakan wajib diisi");
      return;
    }
    if (type === "collect" && !canCollect(current, token.trim())) {
      toast.error("Kode tidak cocok, pembayaran belum lunas, atau barang sudah diambil.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.rpc("admin_order_action", {
      _id: current.id,
      _action: type,
      _reason: reason,
      ...(type === "collect" ? { _token: token.trim() } : {}),
    });
    setBusy(false);
    if (error) toast.error(error.message);
    else {
      toast.success(
        type === "approve"
          ? "Pembayaran disetujui"
          : type === "reject"
            ? "Bukti ditolak dengan alasan"
            : type === "ready"
              ? "Bukti pengambilan diaktifkan"
              : "Pengambilan dikonfirmasi",
      );
      await qc.invalidateQueries({ queryKey: ["orders"] });
      setReason("");
      setToken("");
    }
  }
  const filtered = orders.filter(
    (o) =>
      (mode === "payments"
        ? o.payment_status === "BELUM LUNAS" && !!o.proof_submitted_at
        : mode === "pickup"
          ? o.delivery === "pickup"
          : true) &&
      `${o.order_number} ${o.customer_name}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <section className="section">
      <div className="wrap">
        <h1 className="display text-5xl">
          {mode === "payments"
            ? "VERIFIKASI PEMBAYARAN."
            : mode === "pickup"
              ? "PENGAMBILAN BARANG."
              : "KELOLA PESANAN."}
        </h1>
        <AdminNav />
        <label className="relative block max-w-sm mb-6">
          <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
          <input
            aria-label="Cari pesanan"
            placeholder="Nomor pesanan atau nama pelanggan..."
            className="field pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Pesanan</th>
                <th>Pelanggan</th>
                <th>Total</th>
                <th>Pembayaran</th>
                <th>{mode === "pickup" ? "Pengambilan" : "Penerimaan"}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td>
                    <strong>{o.order_number}</strong>
                    <p className="helper">{dateLabel(o.created_at)}</p>
                  </td>
                  <td>
                    {o.customer_name}
                    <p className="helper">{o.whatsapp}</p>
                  </td>
                  <td>{rupiah(o.total)}</td>
                  <td>
                    <span className={`status ${o.payment_status === "LUNAS" ? "paid" : "unpaid"}`}>
                      {o.payment_status}
                    </span>
                  </td>
                  <td>
                    {mode === "pickup"
                      ? o.picked_up_at
                        ? "Sudah diambil"
                        : o.pickup_ready
                          ? "Siap diambil"
                          : "Belum siap"
                      : o.delivery === "pickup"
                        ? "Workshop"
                        : "Ekspedisi"}
                  </td>
                  <td>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelected(o);
                        setProofUrl("");
                        setReason("");
                        setToken("");
                      }}
                    >
                      Detail
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && (
          <div className="empty-state">
            <PackageCheck />
            <h2 className="display">TIDAK ADA PESANAN.</h2>
            <p>
              {mode === "payments"
                ? "Belum ada pembayaran menunggu verifikasi."
                : "Belum ada pesanan yang sesuai."}
            </p>
          </div>
        )}
        {current && (
          <div className="mt-8 border-t border-border pt-7">
            <div className="section-header">
              <div>
                <h2 className="display text-3xl">{current.order_number}</h2>
                <p className="helper">
                  {current.customer_name} · {current.whatsapp}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Tutup detail"
                onClick={() => {
                  setSelected(null);
                  setScanning(false);
                }}
              >
                <X />
              </Button>
            </div>
            <div className="checkout-grid">
              <div>
                <h3 className="font-semibold mb-4">Rincian barang</h3>
                {itemsOf(current.items).map((i, n) => (
                  <div className="cart-line" key={n}>
                    <div>
                      <h3>
                        {i.name} · {i.quantity} pcs
                      </h3>
                      <p>
                        {i.variant} · {Object.values(i.specs).join(" · ")}
                      </p>
                      {i.design_path && (
                        <Button
                          variant="link"
                          size="sm"
                          className="px-0"
                          onClick={() => i.design_path && void viewFile(i.design_path)}
                        >
                          <FileText />
                          Lihat File Desain
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                <p className="helper mt-4">
                  {current.delivery === "shipping"
                    ? `${current.courier} · ${current.address}`
                    : "Ambil di workshop"}
                  <br />
                  {current.notes}
                </p>
                <Button asChild variant="outline" className="mt-5">
                  <Link to="/orders/$id" params={{ id: current.id }}>
                    Lihat Struk Digital
                  </Link>
                </Button>
                {current.delivery === "pickup" && (
                  <div className="mt-7">
                    <h3 className="font-semibold mb-4">Pengambilan barang</h3>
                    {current.picked_up_at ? (
                      <p className="helper">
                        Sudah diambil {dateLabel(current.picked_up_at)}.<br />
                        Operator: {current.picked_up_by}
                      </p>
                    ) : current.payment_status !== "LUNAS" ? (
                      <div className="alert-box">
                        Pembayaran belum lunas. Pengambilan tidak dapat dikonfirmasi.
                      </div>
                    ) : !current.pickup_ready ? (
                      <Button disabled={busy} onClick={() => void action("ready")}>
                        <PackageCheck />
                        Tandai Siap Diambil
                      </Button>
                    ) : (
                      <>
                        <label className="form-label" htmlFor="pickup-code">
                          Kode pengambilan dari pelanggan
                        </label>
                        <input
                          id="pickup-code"
                          className="field"
                          value={token}
                          onChange={(e) => setToken(e.target.value)}
                          placeholder="Pindai QR atau masukkan kode"
                        />
                        <div className="flex flex-wrap gap-2 mt-3">
                          <Button variant="outline" onClick={() => setScanning(!scanning)}>
                            {scanning ? <CameraOff /> : <ScanLine />}
                            {scanning ? "Tutup Kamera" : "Pindai QR"}
                          </Button>
                          <Button
                            disabled={busy || !canCollect(current, token.trim())}
                            onClick={() => void action("collect")}
                          >
                            <Check />
                            Konfirmasi Pengambilan
                          </Button>
                        </div>
                        {scanning && (
                          <video
                            ref={videoRef}
                            className="mt-4 w-full max-w-sm rounded"
                            muted
                            playsInline
                          />
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-semibold">Pemeriksaan pembayaran</h3>
                <p className="helper mb-4">
                  Nominal pesanan: <strong>{rupiah(current.total)}</strong>
                </p>
                {current.proof_path ? (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => current.proof_path && void viewFile(current.proof_path, true)}
                    >
                      <FileText />
                      Buka Bukti Transfer
                    </Button>
                    {proofUrl && (
                      <div className="mt-5">
                        <a
                          href={proofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="section-link mb-3"
                        >
                          Buka ukuran penuh ↗
                        </a>
                        {current.proof_path.endsWith(".pdf") ? (
                          <iframe
                            title="Bukti transfer PDF"
                            src={proofUrl}
                            className="w-full h-96 border border-border"
                          />
                        ) : (
                          <img
                            src={proofUrl}
                            alt="Bukti transfer pelanggan"
                            className="max-h-96 w-full object-contain border border-border"
                          />
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="helper">Pelanggan belum mengunggah bukti transfer.</p>
                )}
                {current.payment_status === "BELUM LUNAS" && current.proof_path && (
                  <>
                    <div className="alert-box">
                      Periksa nominal dan transaksi pada rekening bank sebelum menyetujui
                      pembayaran.
                    </div>
                    <label className="form-label" htmlFor="rejection">
                      Alasan penolakan
                    </label>
                    <textarea
                      id="rejection"
                      className="field"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Wajib diisi jika bukti ditolak"
                    />
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Button
                        disabled={busy || !proofUrl}
                        onClick={() => {
                          if (
                            window.confirm(
                              `Setujui pembayaran ${rupiah(current.total)}? Pastikan transaksi sesuai rekening bank.`,
                            )
                          )
                            void action("approve");
                        }}
                      >
                        <Check />
                        Setujui Pembayaran
                      </Button>
                      <Button
                        variant="outline"
                        disabled={busy || reason.trim().length < 3}
                        onClick={() => void action("reject")}
                      >
                        <X />
                        Tolak Bukti
                      </Button>
                    </div>
                  </>
                )}
                {current.rejection_reason && (
                  <p className="error-text mt-4">Alasan penolakan: {current.rejection_reason}</p>
                )}
                {current.verified_at && (
                  <div className="alert-box success">
                    Diverifikasi {dateLabel(current.verified_at)}
                    <br />
                    Operator: {current.verified_by}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        <p className="helper mt-8">Menampilkan maksimal 200 pesanan terbaru.</p>
      </div>
    </section>
  );
}
