import { createFileRoute } from "@tanstack/react-router";
import { metadata } from "@/lib/store/model";
import workshop from "@/assets/workshop.asset.json";
export const Route = createFileRoute("/about")({
  head: () =>
    metadata(
      "Tentang Kami",
      "Kenali Schizo ScreenPrinting, independent custom printing studio dari Grobogan oleh Cholvian Bagas Trianto dan Muhammad Iqbal Cholvin.",
    ),
  component: About,
});
function About() {
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow text-primary">INDEPENDENT. ORIGINAL. YOURS.</span>
          <h1 className="display mt-3">BUKAN SEKADAR SABLON.</h1>
          <p>Schizo ScreenPrinting — dari ide menjadi identitas.</p>
        </div>
      </div>
      <section className="section">
        <div className="wrap contact-grid">
          <img className="about-photo" src={workshop.url} alt="Ilustrasi workshop screenprinting" />
          <div className="about-copy">
            <h2 className="display">
              DIBUAT DI GROBOGAN.
              <br />
              UNTUK KARAKTER KAMU.
            </h2>
            <p>
              Schizo ScreenPrinting adalah usaha custom printing dan merchandise yang dikelola oleh
              Cholvian Bagas Trianto dan Muhammad Iqbal Cholvin di Grobogan, Jawa Tengah.
            </p>
            <p>
              Kami mengerjakan kaos, apparel, dan merchandise untuk brand, komunitas, event, maupun
              kebutuhan personal. Setiap ide punya karakter. Kami membantu membawanya ke produk yang
              bisa kamu pakai dan bagikan.
            </p>
            <p>
              Dari sablon DTF hingga Plastisol/Rubber, dari desainmu sendiri hingga konsultasi
              desain bersama kami. Sederhana prosesnya, diperhatikan detailnya.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
