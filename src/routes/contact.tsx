import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MapPin, Clock, MessageCircle, Instagram, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { catalogQuery } from "@/lib/store/queries";
import { metadata, whatsappUrl } from "@/lib/store/model";
export const Route = createFileRoute("/contact")({
  head: () =>
    metadata(
      "Hubungi Kami",
      "Konsultasikan sablon dan merchandise custom melalui WhatsApp Schizo atau kunjungi workshop di Karangrejo, Grobogan.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  component: Contact,
});
function Contact() {
  const {
    data: { settings },
  } = useSuspenseQuery(catalogQuery);
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <span className="eyebrow text-primary">LET'S MAKE SOMETHING</span>
          <h1 className="display mt-3">MULAI DARI OBROLAN.</h1>
          <p>Punya pertanyaan, ide, atau rencana besar? Kami siap mendengar.</p>
        </div>
      </div>
      <section className="section">
        <div className="wrap contact-grid">
          <div>
            <div className="contact-item">
              <MessageCircle />
              <div>
                <h2>WhatsApp</h2>
                <p>0895 3597 52616</p>
                <Button asChild className="mt-4">
                  <a href={whatsappUrl(settings.whatsapp)} target="_blank" rel="noreferrer">
                    Chat dengan Schizo <ArrowUpRight />
                  </a>
                </Button>
              </div>
            </div>
            <div className="contact-item">
              <Instagram />
              <div>
                <h2>Instagram</h2>
                <a
                  href="https://instagram.com/schizo.screenprinting"
                  target="_blank"
                  rel="noreferrer"
                >
                  @schizo.screenprinting ↗
                </a>
              </div>
            </div>
            <div className="contact-item">
              <Clock />
              <div>
                <h2>Jam Workshop</h2>
                <p>{settings.hours}</p>
              </div>
            </div>
          </div>
          <div>
            <div className="contact-item">
              <MapPin />
              <div>
                <h2>Workshop Schizo</h2>
                <p>{settings.address}</p>
                <Button asChild variant="outline" className="mt-4">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Buka di Maps <ArrowUpRight />
                  </a>
                </Button>
              </div>
            </div>
            <div className="alert-box">
              Pengambilan langsung di workshop tidak dikenakan ongkir. Hubungi kami untuk mengatur
              waktu kunjungan.
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
