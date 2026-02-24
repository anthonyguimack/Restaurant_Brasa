import { ShoppingBag } from "lucide-react";

export default function ProductCard({ item, whatsappNumber }) {
  const waMessage = encodeURIComponent(
    `Hola! Me gustaria pedir: ${item.name} (S/. ${item.price.toFixed(2)}) - El Pollo Dorado`
  );
  const waLink = `https://wa.me/${whatsappNumber || "51999999999"}?text=${waMessage}`;

  return (
    <div
      className="menu-card group bg-white rounded-2xl overflow-hidden shadow-[0_4px_20px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.08)] transition-shadow duration-300"
      data-testid={`product-card-${item.id}`}
    >
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={item.image_url || "https://images.pexels.com/photos/2338407/pexels-photo-2338407.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"}
          alt={item.name}
          className="menu-card-img w-full h-full object-cover"
          data-testid={`product-image-${item.id}`}
        />
        <div className="absolute top-3 right-3 price-tag px-3 py-1.5 rounded-full text-sm shadow-md" data-testid={`product-price-${item.id}`}>
          S/. {item.price.toFixed(2)}
        </div>
      </div>

      <div className="p-4 md:p-5">
        <h3 className="font-bold text-gray-900 text-lg leading-tight" data-testid={`product-name-${item.id}`}>
          {item.name}
        </h3>
        <p className="mt-1.5 text-sm text-gray-500 line-clamp-2 leading-relaxed" data-testid={`product-desc-${item.id}`}>
          {item.description}
        </p>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-pollo-red text-white rounded-full py-3 font-semibold text-sm hover:bg-pollo-red-dark transition-all hover:scale-[1.02] active:scale-95"
          data-testid={`product-order-btn-${item.id}`}
        >
          <ShoppingBag className="w-4 h-4" />
          Pedir
        </a>
      </div>
    </div>
  );
}
