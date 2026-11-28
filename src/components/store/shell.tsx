import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowUpRight,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  MessageCircle,
  MapPin,
  Clock,
  Instagram,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStoreAuth } from "./auth-context";
import { whatsappUrl } from "@/lib/store/model";
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Schizo ScreenPrinting beranda">
      <span className="brand-title">
        SCHIZO<span className="brand-star">✳</span>
      </span>
      <span className="brand-sub">SCREENPRINTING STUDIO</span>
    </Link>
  );
}
export function StoreHeader() {
  const [open, setOpen] = useState(false);
  const { user } = useStoreAuth();
  return (
    <>
      <div className="top-strip">
        <div className="wrap">
          <span className="flex items-center gap-2">
            <MapPin />
            Grobogan, Jawa Tengah — Made with attitude.
          </span>
          <span className="strip-extra flex items-center gap-2">
            <Clock />
            Sabtu & Minggu · 08.00–15.00 WIB
          </span>
        </div>
      </div>
      <header className="navbar">
        <div className="wrap nav-inner">
          <Brand />
          <nav className="nav-links" aria-label="Navigasi utama">
            <Link to="/" className="nav-link" activeProps={{ className: "active" }}>
              Beranda
            </Link>
            <Link to="/products" className="nav-link" activeProps={{ className: "active" }}>
              Produk
            </Link>
            <Link to="/custom-order" className="nav-link" activeProps={{ className: "active" }}>
              Custom Order <ArrowUpRight className="ml-1 size-3 text-primary" />
            </Link>
            <Link to="/about" className="nav-link" activeProps={{ className: "active" }}>
              Tentang Kami
            </Link>
            <Link to="/contact" className="nav-link" activeProps={{ className: "active" }}>
              Kontak
            </Link>
          </nav>
          <div className="nav-actions">
            <Link to={user ? "/dashboard" : "/auth"} className="login-link">
              <UserRound />
              {user ? "Akun Saya" : "Masuk"}
            </Link>
            <span className="h-5 border-l border-border" />
            <Button asChild variant="ghost" size="icon" title="Keranjang">
              <Link to="/checkout" aria-label="Keranjang">
                <ShoppingBag />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        {open && (
          <nav className="mobile-nav-panel" onClick={() => setOpen(false)}>
            <Link to="/">Beranda</Link>
            <Link to="/products">Produk</Link>
            <Link to="/custom-order">Custom Order</Link>
            <Link to="/about">Tentang Kami</Link>
            <Link to="/contact">Kontak</Link>
          </nav>
        )}
      </header>
    </>
  );
}
export function StoreFooter() {
  return (
    <>
      <footer className="footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <Brand />
              <p>
                Dari ide menjadi identitas.
                <br />
                Custom apparel & merchandise, dibuat dengan karakter.
              </p>
              <a
                href="https://instagram.com/schizo.screenprinting"
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2"
              >
                <Instagram className="size-4" />
                @schizo.screenprinting
              </a>
            </div>
            <div>
              <h3>JELAJAHI SCHIZO</h3>
              <div className="footer-links">
                <Link to="/products">Katalog Produk</Link>
                <Link to="/custom-order">Custom Order</Link>
                <Link to="/about">Tentang Kami</Link>
                <Link to="/contact">Hubungi Kami</Link>
              </div>
            </div>
            <div>
              <h3>TEMUI KAMI</h3>
              <p>
                Dusun Sekaran RT 01, RW 09, Desa Karangrejo, Kecamatan Grobogan, Kabupaten Grobogan,
                Jawa Tengah.
              </p>
              <p>
                Sabtu & Minggu · 08.00–15.00 WIB
                <br />
                <a href={whatsappUrl("62895359752616")} target="_blank" rel="noreferrer">
                  0895 3597 52616 ↗
                </a>
              </p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Schizo ScreenPrinting. All rights reserved.</span>
            <span>INDEPENDENT PRINTING STUDIO · GROBOGAN, INDONESIA</span>
          </div>
        </div>
      </footer>
      <a
        className="whatsapp-float"
        href={whatsappUrl("62895359752616")}
        target="_blank"
        rel="noreferrer"
        aria-label="Konsultasi WhatsApp"
        title="Konsultasi WhatsApp"
      >
        <MessageCircle />
      </a>
    </>
  );
}
