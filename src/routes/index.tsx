import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Shirt,
  PackageCheck,
  Truck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Catalog } from "@/components/store/catalog";
import { catalogQuery } from "@/lib/store/queries";
import { metadata, whatsappUrl } from "@/lib/store/model";
import workshop from "@/assets/workshop.asset.json";
export const Route = createFileRoute("/")({
  head: () => {
    const tags = metadata(
      "Custom Apparel & Merchandise",
      "Schizo ScreenPrinting — kaos sablon DTF, topi, dan merchandise custom di Grobogan. Wujudkan ide dengan karakter.",
    );
    return { meta: [...tags.meta, { property: "og:image", content: workshop.url }, { name: "twitter:image", content: workshop.url }] };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  component: Index,
});
function Index() {
  const { data } = useSuspenseQuery(catalogQuery);
  return (
    <>
      <section className="hero">
        <img
          className="hero-photo"
          src={workshop.url}
          alt="Ilustrasi proses sablon kaos dengan tinta oranye"
        />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <div className="hero-eyebrow eyebrow">INDEPENDENT PRINTING STUDIO</div>
            <h1 className="display">
              SCHIZO.
              <span>
                PRINT YOUR
                <br />
                CHARACTER.
              </span>
            </h1>
            <p>
              Kaos, apparel, dan merchandise custom untuk ide yang nggak biasa. Kamu bawa ide, kami
              buat jadi nyata.
            </p>
            <div className="hero-buttons">
              <Button asChild className="hero-button">
                <Link to="/products">
                  Jelajahi Produk <ArrowUpRight />
                </Link>
              </Button>
              <Button asChild variant="outline" className="hero-button hero-secondary">
                <a href={whatsappUrl(data.settings.whatsapp)} target="_blank" rel="noreferrer">
                  <MessageCircle />
                  Konsultasi Dulu
                </a>
              </Button>
            </div>
            <div className="hero-foot">
              <ShieldCheck />
              Detail yang diperhatikan. Kualitas yang kamu rasakan.
            </div>
          </div>
          <div className="hero-corner">
            EST. GROBOGAN, INDONESIA
            <br />
            CUSTOM PRINTING / APPAREL / MERCHANDISE
          </div>
        </div>
      </section>
      <section className="trust-strip">
        <div className="wrap trust-grid">
          {[
            { icon: Shirt, title: "Custom Sesuai Kamu", text: "Desainmu, identitasmu." },
            {
              icon: Sparkles,
              title: "Hasil Cetak Berkualitas",
              text: "Detail tajam, warna maksimal.",
            },
            { icon: PackageCheck, title: "Harga Transparan", text: "Lihat total sebelum pesan." },
            { icon: Truck, title: "Kirim atau Ambil Langsung", text: "Pilih yang paling mudah." },
          ].map((t) => (
            <div className="trust-item" key={t.title}>
              <t.icon />
              <div>
                <strong>{t.title}</strong>
                <span>{t.text}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section-header">
            <div>
              <span className="eyebrow">MADE TO BE YOURS</span>
              <h2 className="display">PILIH PRODUK. BERI KARAKTER.</h2>
            </div>
            <Link to="/products" className="section-link">
              Lihat Semua Produk <ArrowRight />
            </Link>
          </div>
          <Catalog products={data.products} compact />
        </div>
      </section>
      <section className="custom-band">
        <div className="wrap">
          <div>
            <h2 className="display">PUNYA IDE YANG BEDA?</h2>
            <p>
              Untuk brand, komunitas, event, atau sekadar jadi diri sendiri. Kita wujudkan bareng.
            </p>
          </div>
          <Button asChild size="lg" className="hero-button">
            <Link to="/custom-order">
              Mulai Custom Order <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section-header">
            <div>
              <span className="eyebrow">NGGAK PERLU RIBET</span>
              <h2 className="display">DARI IDE JADI NYATA.</h2>
            </div>
            <span className="helper">Tiga langkah. Satu karakter: kamu.</span>
          </div>
          <div className="process-grid">
            {[
              {
                n: "01",
                title: "Pilih & Personalisasi",
                text: "Pilih produk, tentukan spesifikasi, dan unggah desain kamu.",
              },
              {
                n: "02",
                title: "Pesan & Bayar",
                text: "Periksa total pesanan, lalu transfer ke rekening Schizo.",
              },
              {
                n: "03",
                title: "Terima Karya Kamu",
                text: "Pilih kirim ke alamatmu atau ambil langsung di workshop.",
              },
            ].map((s) => (
              <div className="process-step" key={s.n}>
                <span className="number">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
