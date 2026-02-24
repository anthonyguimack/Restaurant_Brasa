import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Utensils, Drumstick, Salad, GlassWater } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { api } from "@/lib/api";

const CATEGORIES = [
  { value: "pollos", label: "Pollos", icon: Drumstick },
  { value: "combos", label: "Combos", icon: Utensils },
  { value: "piqueos", label: "Piqueos", icon: Salad },
  { value: "bebidas", label: "Bebidas", icon: GlassWater },
];

export default function MenuSection({ whatsappNumber }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/menu?active_only=true")
      .then((r) => setItems(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const getItemsByCategory = (cat) => items.filter((i) => i.category === cat);

  return (
    <section className="py-16 md:py-24 bg-white" data-testid="menu-section">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="text-center mb-10 md:mb-14">
          <span className="text-sm font-semibold uppercase tracking-wider text-pollo-red">
            Nuestro Menu
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900 font-accent">
            Sabores que enamoran
          </h2>
          <p className="mt-3 text-base text-gray-500 max-w-md mx-auto">
            Descubre nuestra seleccion de platos preparados al carbon con los mejores ingredientes
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20" data-testid="menu-loading">
            <div className="w-10 h-10 border-4 border-pollo-yellow border-t-pollo-red rounded-full animate-spin" />
          </div>
        ) : (
          <Tabs defaultValue="pollos" className="w-full">
            <TabsList className="w-full justify-center mb-8 bg-pollo-cream/60 rounded-full p-1 h-auto flex-wrap gap-1" data-testid="menu-tabs">
              {CATEGORIES.map(({ value, label, icon: Icon }) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  className="rounded-full px-5 py-2.5 text-sm font-semibold data-[state=active]:bg-pollo-red data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
                  data-testid={`menu-tab-${value}`}
                >
                  <Icon className="w-4 h-4 mr-1.5" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>

            {CATEGORIES.map(({ value }) => (
              <TabsContent key={value} value={value}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid={`menu-grid-${value}`}>
                  {getItemsByCategory(value).map((item, idx) => (
                    <div
                      key={item.id}
                      className="opacity-0 animate-fade-in-up"
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      <ProductCard item={item} whatsappNumber={whatsappNumber} />
                    </div>
                  ))}
                  {getItemsByCategory(value).length === 0 && (
                    <p className="col-span-full text-center text-gray-400 py-12" data-testid="menu-empty">
                      No hay productos disponibles en esta categoria
                    </p>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </section>
  );
}
