import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogQuery } from "@/lib/store/queries";
import { metadata } from "@/lib/store/model";
import { Catalog } from "@/components/store/catalog";
export const Route = createFileRoute("/products")({
  head: () =>
    metadata(
      "Katalog Produk",
      "Kaos DTF, topi trucker, mug dan merchandise custom Schizo. Pilih produk dan buat desainmu sendiri.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  component: Products,
});
function Products() {
  const { data } = useSuspenseQuery(catalogQuery);
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow text-primary">CUSTOM APPAREL & MERCHANDISE</span>
          <h1 className="display mt-3">PRODUK DENGAN KARAKTER.</h1>
          <p>Pilih mediumnya. Bawa idemu. Buat jadi milikmu.</p>
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <Catalog products={data.products} />
          <p className="helper mt-5">
            Foto produk merupakan ilustrasi desain custom. Hasil akhir mengikuti desain dan
            spesifikasi pesanan.
          </p>
        </div>
      </section>
    </>
  );
}
