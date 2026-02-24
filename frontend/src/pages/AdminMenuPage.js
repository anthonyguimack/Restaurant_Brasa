import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import MenuItemForm from "@/components/MenuItemForm";

const CATEGORY_LABELS = {
  pollos: "Pollos",
  combos: "Combos",
  piqueos: "Piqueos",
  bebidas: "Bebidas",
};

export default function AdminMenuPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchItems = () => {
    api.get("/menu")
      .then((r) => setItems(r.data))
      .catch(() => toast.error("Error al cargar menu"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, []);

  const handleToggleActive = async (item) => {
    try {
      await api.put(`/menu/${item.id}`, { is_active: !item.is_active });
      setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, is_active: !i.is_active } : i));
      toast.success(`${item.name} ${!item.is_active ? "activado" : "desactivado"}`);
    } catch {
      toast.error("Error al actualizar estado");
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Eliminar "${item.name}"?`)) return;
    try {
      await api.delete(`/menu/${item.id}`);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      toast.success("Item eliminado");
    } catch {
      toast.error("Error al eliminar");
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const handleCreate = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  const handleFormSave = () => {
    setFormOpen(false);
    setEditingItem(null);
    fetchItems();
  };

  return (
    <div className="space-y-6" data-testid="admin-menu-page">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion del Menu</h1>
          <p className="text-sm text-gray-500 mt-1">Administra los productos de tu carta</p>
        </div>
        <Button
          onClick={handleCreate}
          className="bg-pollo-red hover:bg-pollo-red-dark text-white rounded-full px-6 font-semibold"
          data-testid="add-menu-item-btn"
        >
          <Plus className="w-4 h-4 mr-2" />
          Agregar Producto
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-pollo-yellow border-t-pollo-red rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <Table data-testid="menu-items-table">
              <TableHeader>
                <TableRow className="bg-gray-50/80">
                  <TableHead className="w-16">Img</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead className="text-right">Precio</TableHead>
                  <TableHead className="text-center">Activo</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id} className="group" data-testid={`menu-row-${item.id}`}>
                    <TableCell>
                      <img
                        src={item.image_url || "https://via.placeholder.com/64"}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{item.name}</p>
                        <p className="text-xs text-gray-400 line-clamp-1">{item.description}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="rounded-full text-xs font-medium bg-pollo-cream text-pollo-brown">
                        {CATEGORY_LABELS[item.category] || item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-gray-900">
                      S/. {item.price.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={item.is_active}
                        onCheckedChange={() => handleToggleActive(item)}
                        data-testid={`toggle-active-${item.id}`}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(item)}
                          className="h-8 w-8 text-gray-400 hover:text-pollo-red"
                          data-testid={`edit-item-${item.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(item)}
                          className="h-8 w-8 text-gray-400 hover:text-red-600"
                          data-testid={`delete-item-${item.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {items.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-gray-400">
                      No hay productos. Agrega el primero!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <MenuItemForm
        open={formOpen}
        onOpenChange={setFormOpen}
        item={editingItem}
        onSave={handleFormSave}
      />
    </div>
  );
}
