import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MessageCircle, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Catalog } from "@/components/store/catalog";
import { catalogQuery } from "@/lib/store/queries";
import { metadata, whatsappUrl } from "@/lib/store/model";
export const Route = createFileRoute("/custom-order")({
  head: () =>
    metadata(
      "Custom Order",
      "Wujudkan desain personal pada kaos, topi dan merchandise. Pilih produk untuk spesifikasi dan harga atau konsultasikan proyek custom Schizo.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  component: CustomOrder,
});
function CustomOrder() {
  const { data } = useSuspenseQuery(catalogQuery);
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow text-primary">YOUR IDEA. OUR CRAFT.</span>
          <h1 className="display mt-3">BUAT SESUAI KARAKTERMU.</h1>
          <p>Mulai dari produk yang kamu inginkan.</p>
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <Catalog products={data.products} />
        </div>
      </section>
      <section className="custom-band">
        <div className="wrap">
          <div>
            <h2 className="display">PROYEK BESAR ATAU IDE KHUSUS?</h2>
            <p>
              Plastisol/Rubber, jasa desain, sablon kaos sendiri, dan order satuan — konsultasikan
              penawaranmu.
            </p>
          </div>
          <Button asChild size="lg">
            <a
              href={whatsappUrl(
                data.settings.whatsapp,
                "Halo Schizo, saya ingin konsultasi proyek custom dan meminta penawaran.",
              )}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle />
              Minta Penawaran
              <ArrowUpRight />
            </a>
          </Button>
        </div>
      </section>
    </>
  );
}
