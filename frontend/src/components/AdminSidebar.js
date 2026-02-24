import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Flame, LayoutDashboard, Image as ImageIcon, UtensilsCrossed, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const NAV_ITEMS = [
  { path: "/admin/menu", label: "Gestion Menu", icon: UtensilsCrossed },
  { path: "/admin/hero", label: "Gestion Hero", icon: ImageIcon },
];

function SidebarContent({ onNavigate }) {
  const location = useLocation();
  const navigate = useNavigate();
  const adminName = localStorage.getItem("admin_name") || "Admin";

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_name");
    navigate("/admin/login");
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b">
        <Link to="/" className="flex items-center gap-2" data-testid="admin-logo">
          <Flame className="w-6 h-6 text-pollo-red" />
          <span className="font-accent text-lg font-bold text-pollo-brown">El Pollo Dorado</span>
        </Link>
        <p className="text-xs text-gray-400 mt-1">Hola, {adminName}</p>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? "bg-pollo-red text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
              data-testid={`admin-nav-${path.split("/").pop()}`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t">
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors mb-1"
          data-testid="admin-view-site"
        >
          <LayoutDashboard className="w-5 h-5" />
          Ver sitio web
        </Link>
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-start gap-3 px-4 py-3 h-auto text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-600 rounded-xl"
          data-testid="admin-logout-btn"
        >
          <LogOut className="w-5 h-5" />
          Cerrar Sesion
        </Button>
      </div>
    </div>
  );
}

export default function AdminSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile trigger */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b px-4 h-14 flex items-center">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" data-testid="admin-mobile-menu-btn">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72">
            <SidebarContent onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <div className="flex items-center gap-2 ml-2">
          <Flame className="w-5 h-5 text-pollo-red" />
          <span className="font-accent font-bold text-pollo-brown">Admin</span>
        </div>
      </div>
      <div className="lg:hidden h-14" />

      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed top-0 left-0 w-64 h-screen bg-white border-r z-30" data-testid="admin-sidebar">
        <SidebarContent onNavigate={() => {}} />
      </aside>
    </>
  );
}
