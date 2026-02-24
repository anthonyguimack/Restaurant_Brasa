import { MessageCircle } from "lucide-react";

export default function WhatsAppButton({ number }) {
  const waLink = `https://wa.me/${number || "51999999999"}?text=${encodeURIComponent("Hola! Quiero hacer un pedido en El Pollo Dorado")}`;

  return (
    <a
      href={waLink}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white rounded-full p-4 shadow-2xl hover:scale-110 transition-transform animate-bounce-slow"
      data-testid="whatsapp-float-btn"
      aria-label="Contactar por WhatsApp"
    >
      <MessageCircle className="w-7 h-7" />
    </a>
  );
}
