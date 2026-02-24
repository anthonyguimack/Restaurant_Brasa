import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Flame } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import HeroSection from "@/components/HeroSection";
import MenuSection from "@/components/MenuSection";
import WhatsAppButton from "@/components/WhatsAppButton";
import { api } from "@/lib/api";

const NAV_LINKS = [
  { label: "Inicio", href: "#inicio" },
  { label: "Menu", href: "#menu" },
  { label: "Contacto", href: "#contacto" },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (href) => {
    setOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav
      data-testid="navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/90 backdrop-blur-md shadow-sm"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 md:px-8 h-16 md:h-20">
        <button onClick={() => scrollTo("#inicio")} className="flex items-center gap-2 group" data-testid="navbar-logo">
          <Flame className="w-7 h-7 text-pollo-red transition-transform group-hover:scale-110" />
          <span className="font-accent text-xl md:text-2xl font-bold text-pollo-brown">
            El Pollo Dorado
          </span>
        </button>

        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <button
              key={link.href}
              onClick={() => scrollTo(link.href)}
              className="text-sm font-medium text-gray-700 hover:text-pollo-red transition-colors"
              data-testid={`nav-link-${link.label.toLowerCase()}`}
            >
              {link.label}
            </button>
          ))}
          <Link to="/admin/login">
            <Button variant="outline" size="sm" className="rounded-full border-pollo-red/30 text-pollo-red hover:bg-pollo-red hover:text-white" data-testid="nav-admin-btn">
              Admin
            </Button>
          </Link>
        </div>

        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" data-testid="mobile-menu-btn">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-pollo-cream w-72">
              <div className="flex flex-col gap-6 pt-8">
                <div className="flex items-center gap-2 mb-4">
                  <Flame className="w-6 h-6 text-pollo-red" />
                  <span className="font-accent text-xl font-bold text-pollo-brown">El Pollo Dorado</span>
                </div>
                {NAV_LINKS.map((link) => (
                  <button
                    key={link.href}
                    onClick={() => scrollTo(link.href)}
                    className="text-left text-lg font-medium text-gray-700 hover:text-pollo-red py-2"
                    data-testid={`mobile-nav-${link.label.toLowerCase()}`}
                  >
                    {link.label}
                  </button>
                ))}
                <Link to="/admin/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full rounded-full border-pollo-red/30 text-pollo-red mt-4" data-testid="mobile-admin-btn">
                    Panel Admin
                  </Button>
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}

function Footer({ whatsappNumber }) {
  return (
    <footer id="contacto" className="bg-pollo-brown text-white" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Flame className="w-6 h-6 text-pollo-yellow" />
              <span className="font-accent text-2xl font-bold">El Pollo Dorado</span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              Tradicion y sabor en cada bocado. El mejor pollo a la brasa de la ciudad.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-pollo-yellow mb-3">Horarios</h4>
            <p className="text-white/70 text-sm">Lunes a Sabado: 11:00 AM - 10:00 PM</p>
            <p className="text-white/70 text-sm">Domingos: 11:00 AM - 9:00 PM</p>
          </div>
          <div>
            <h4 className="font-semibold text-pollo-yellow mb-3">Contacto</h4>
            <p className="text-white/70 text-sm">Av. La Marina 1234, Lima</p>
            <p className="text-white/70 text-sm">Tel: +51 999 999 999</p>
            <a
              href={`https://wa.me/${whatsappNumber || "51999999999"}?text=Hola%20El%20Pollo%20Dorado!`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-2 text-pollo-yellow hover:underline text-sm"
              data-testid="footer-whatsapp-link"
            >
              Escribenos por WhatsApp
            </a>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-xs">2025 El Pollo Dorado. Todos los derechos reservados.</p>
          <Link to="/admin/login" className="text-white/30 text-xs hover:text-white/60 transition-colors" data-testid="footer-admin-link">
            Panel Administrador
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  const [heroData, setHeroData] = useState(null);

  useEffect(() => {
    api.get("/hero").then((r) => setHeroData(r.data)).catch(console.error);
  }, []);

  return (
    <div className="min-h-screen" data-testid="landing-page">
      <Navbar />
      <div id="inicio">
        <HeroSection data={heroData} />
      </div>
      <div id="menu">
        <MenuSection whatsappNumber={heroData?.whatsapp_number} />
      </div>
      <Footer whatsappNumber={heroData?.whatsapp_number} />
      <WhatsAppButton number={heroData?.whatsapp_number} />
    </div>
  );
}
