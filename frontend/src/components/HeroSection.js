import { ChevronRight, Flame } from "lucide-react";

export default function HeroSection({ data }) {
  const title = data?.title || "El Mejor Pollo a la Brasa";
  const subtitle = data?.subtitle || "Sabor que enamora, tradicion que perdura.";
  const ctaText = data?.cta_text || "Pedir Ahora";
  const imageUrl = data?.image_url || "https://images.pexels.com/photos/13458086/pexels-photo-13458086.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
  const whatsappNumber = data?.whatsapp_number || "51999999999";

  const waLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hola! Quiero hacer un pedido en El Pollo Dorado")}`;

  return (
    <section
      className="relative min-h-[90vh] md:min-h-screen flex items-center overflow-hidden"
      style={{ backgroundColor: data?.background_color || "#FFFAF0" }}
      data-testid="hero-section"
    >
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={imageUrl}
          alt="Pollo a la Brasa"
          className="w-full h-full object-cover"
          data-testid="hero-image"
        />
        <div className="hero-gradient absolute inset-0" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 lg:px-12 w-full pt-20 md:pt-0">
        <div className="max-w-xl lg:max-w-2xl">
          <div className="flex items-center gap-2 mb-4 opacity-0 animate-fade-in-up stagger-1">
            <Flame className="w-5 h-5 text-pollo-red" />
            <span className="text-sm font-semibold uppercase tracking-wider text-pollo-red">
              Desde 1995
            </span>
          </div>

          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight opacity-0 animate-fade-in-up stagger-2"
            style={{ color: data?.text_color || "#1F2937" }}
            data-testid="hero-title"
          >
            {title}
          </h1>

          <p
            className="mt-4 md:mt-6 text-base md:text-lg text-gray-600 leading-relaxed max-w-md opacity-0 animate-fade-in-up stagger-3"
            data-testid="hero-subtitle"
          >
            {subtitle}
          </p>

          <div className="mt-8 md:mt-10 flex flex-col sm:flex-row gap-4 opacity-0 animate-fade-in-up stagger-4">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-pollo-red text-white rounded-full px-8 py-4 text-lg font-bold shadow-lg hover:bg-pollo-red-dark hover:shadow-xl transition-all hover:scale-105 active:scale-95"
              data-testid="hero-cta-btn"
            >
              {ctaText}
              <ChevronRight className="w-5 h-5" />
            </a>
            <a
              href="#menu"
              className="inline-flex items-center justify-center gap-2 bg-pollo-yellow text-gray-900 rounded-full px-8 py-4 text-lg font-bold shadow-md hover:bg-pollo-yellow-dark transition-all hover:scale-105 active:scale-95"
              data-testid="hero-menu-btn"
            >
              Ver Menu
            </a>
          </div>

          {/* Trust badges */}
          <div className="mt-10 flex items-center gap-6 opacity-0 animate-fade-in-up stagger-5">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-pollo-yellow/20 flex items-center justify-center">
                <Flame className="w-5 h-5 text-pollo-yellow-dark" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-800">Al carbon</p>
                <p className="text-xs text-gray-500">100% natural</p>
              </div>
            </div>
            <div className="w-px h-8 bg-gray-300" />
            <div>
              <p className="text-xs font-bold text-gray-800">Delivery gratis</p>
              <p className="text-xs text-gray-500">Pedidos +S/40</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
