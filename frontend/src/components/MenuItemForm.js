import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Upload, Save } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

const CATEGORIES = [
  { value: "pollos", label: "Pollos" },
  { value: "combos", label: "Combos Familiares" },
  { value: "piqueos", label: "Piqueos" },
  { value: "bebidas", label: "Bebidas" },
];

const EMPTY_FORM = { name: "", description: "", price: "", category: "pollos", image_url: "", is_active: true, order: 0 };

export default function MenuItemForm({ open, onOpenChange, item, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const isEditing = !!item;

  useEffect(() => {
    if (item) {
      setForm({ ...item, price: String(item.price) });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [item, open]);

  const handleChange = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const fullUrl = `${process.env.REACT_APP_BACKEND_URL}${data.url}`;
      handleChange("image_url", fullUrl);
      toast.success("Imagen subida");
    } catch {
      toast.error("Error al subir imagen");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) {
      toast.error("Completa los campos requeridos");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        category: form.category,
        image_url: form.image_url,
        is_active: form.is_active,
        order: parseInt(form.order) || 0,
      };
      if (isEditing) {
        await api.put(`/menu/${item.id}`, payload);
        toast.success("Producto actualizado");
      } else {
        await api.post("/menu", payload);
        toast.success("Producto creado");
      }
      onSave();
    } catch {
      toast.error("Error al guardar producto");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" data-testid="menu-item-form-dialog">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {isEditing ? "Editar Producto" : "Nuevo Producto"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" data-testid="menu-item-form">
          <div className="space-y-2">
            <Label>Nombre *</Label>
            <Input value={form.name} onChange={(e) => handleChange("name", e.target.value)} placeholder="Ej: Pollo a la Brasa" className="rounded-xl" data-testid="form-input-name" />
          </div>

          <div className="space-y-2">
            <Label>Descripcion</Label>
            <Textarea value={form.description} onChange={(e) => handleChange("description", e.target.value)} placeholder="Descripcion del producto..." className="rounded-xl resize-none" rows={2} data-testid="form-input-description" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Precio (S/.) *</Label>
              <Input type="number" step="0.10" min="0" value={form.price} onChange={(e) => handleChange("price", e.target.value)} placeholder="0.00" className="rounded-xl" data-testid="form-input-price" />
            </div>
            <div className="space-y-2">
              <Label>Categoria *</Label>
              <Select value={form.category} onValueChange={(v) => handleChange("category", v)}>
                <SelectTrigger className="rounded-xl" data-testid="form-select-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value} data-testid={`form-option-${c.value}`}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>URL de Imagen</Label>
            <Input value={form.image_url} onChange={(e) => handleChange("image_url", e.target.value)} placeholder="https://..." className="rounded-xl" data-testid="form-input-image-url" />
          </div>

          <div>
            <Label>O subir imagen</Label>
            <label className="mt-1 flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-xl p-3 cursor-pointer hover:border-pollo-red/30 transition-colors" data-testid="form-upload-area">
              <Upload className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-400">{uploading ? "Subiendo..." : "Seleccionar imagen"}</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" data-testid="form-upload-input" />
            </label>
          </div>

          {form.image_url && (
            <img src={form.image_url} alt="Preview" className="w-full h-32 object-cover rounded-xl" data-testid="form-image-preview" />
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Orden</Label>
              <Input type="number" min="0" value={form.order} onChange={(e) => handleChange("order", e.target.value)} className="rounded-xl" data-testid="form-input-order" />
            </div>
            <div className="flex items-center justify-between pt-6">
              <Label>Activo</Label>
              <Switch checked={form.is_active} onCheckedChange={(v) => handleChange("is_active", v)} data-testid="form-switch-active" />
            </div>
          </div>

          <Button
            type="submit"
            disabled={saving}
            className="w-full bg-pollo-red hover:bg-pollo-red-dark text-white rounded-full h-12 font-semibold"
            data-testid="form-submit-btn"
          >
            {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            {isEditing ? "Actualizar Producto" : "Crear Producto"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
