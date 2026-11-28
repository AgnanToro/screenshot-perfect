import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ShoppingBag, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomerNav } from "@/components/store/dashboard-nav";
import { ordersQuery, adminCheck } from "@/lib/store/queries";
import { metadata, rupiah, dateLabel, itemsOf, whatsappUrl } from "@/lib/store/model";
export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () =>
    metadata(
      "Pesanan Saya",
      "Riwayat pesanan, status pembayaran dan bukti transaksi pelanggan Schizo.",
    ),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(ordersQuery);
    return { admin: await adminCheck() };
  },
  component: Dashboard,
});
function Dashboard() {
  const { data: orders } = useSuspenseQuery(ordersQuery);
  const { admin } = Route.useLoaderData();
  return (
    <section className="section">
      <div className="wrap">
        <div className="section-header">
          <div>
            <span className="eyebrow text-primary">YOUR SCHIZO SPACE</span>
            <h1 className="display text-5xl mt-3">PESANAN KAMU.</h1>
          </div>
          {admin && (
            <Button asChild variant="outline">
              <Link to="/admin">
                Dashboard Admin <ArrowRight />
              </Link>
            </Button>
          )}
        </div>
        <CustomerNav />
        {orders.length ? (
          <div className="order-list">
            {orders.map((o) => (
              <div className="order-row" key={o.id}>
                <div>
                  <h3>{o.order_number}</h3>
                  <p>
                    {dateLabel(o.created_at)} ·{" "}
                    {itemsOf(o.items)
                      .map((i) => i.name)
                      .join(", ")}
                  </p>
                  <p>{o.delivery === "pickup" ? "Ambil di workshop" : "Ekspedisi"}</p>
                </div>
                <div className="flex flex-wrap items-center gap-5">
                  <strong className="text-sm">{rupiah(o.total)}</strong>
                  <span className={`status ${o.payment_status === "LUNAS" ? "paid" : "unpaid"}`}>
                    {o.payment_status}
                  </span>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/orders/$id" params={{ id: o.id }}>
                      Lihat Pesanan <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <ShoppingBag />
            <h2 className="display">BELUM ADA PESANAN.</h2>
            <p>Karya pertama kamu dimulai di sini.</p>
            <Button asChild>
              <Link to="/products">
                Jelajahi Produk <ArrowRight />
              </Link>
            </Button>
          </div>
        )}
        <a
          className="section-link mt-8"
          href={whatsappUrl("62895359752616")}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle className="size-4" />
          Butuh bantuan? Chat WhatsApp
        </a>
      </div>
    </section>
  );
}
