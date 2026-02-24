import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Save, Upload, Eye } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

export default function AdminHeroPage() {
  const [hero, setHero] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get("/hero").then((r) => { setHero(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleChange = (field, value) => {
    setHero((prev) => ({ ...prev, [field]: value }));
  };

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
      toast.success("Imagen subida correctamente");
    } catch {
      toast.error("Error al subir imagen");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put("/hero", {
        title: hero.title,
        subtitle: hero.subtitle,
        cta_text: hero.cta_text,
        whatsapp_number: hero.whatsapp_number,
        image_url: hero.image_url,
        background_color: hero.background_color,
        text_color: hero.text_color,
        overlay_enabled: hero.overlay_enabled,
      });
      setHero(data);
      toast.success("Hero actualizado correctamente");
    } catch {
      toast.error("Error al guardar");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-pollo-yellow border-t-pollo-red rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="admin-hero-page">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Gestion del Hero</h1>
        <p className="text-sm text-gray-500 mt-1">Edita el contenido de la seccion principal de tu sitio web</p>
      </div>

      {/* Preview */}
      <Card className="overflow-hidden" data-testid="hero-preview-card">
        <div className="relative h-48 md:h-64 overflow-hidden">
          <img src={hero?.image_url} alt="Preview" className="w-full h-full object-cover" />
          <div className="hero-gradient absolute inset-0" />
          <div className="absolute inset-0 flex items-center px-6 md:px-10">
            <div>
              <h2 className="text-xl md:text-3xl font-extrabold" style={{ color: hero?.text_color }} data-testid="hero-preview-title">{hero?.title}</h2>
              <p className="text-sm text-gray-600 mt-1 max-w-sm">{hero?.subtitle}</p>
              <span className="inline-block mt-3 bg-pollo-red text-white px-4 py-2 rounded-full text-sm font-bold">{hero?.cta_text}</span>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contenido */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Contenido</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hero-title">Titulo</Label>
              <Input id="hero-title" value={hero?.title || ""} onChange={(e) => handleChange("title", e.target.value)} className="rounded-xl" data-testid="hero-input-title" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hero-subtitle">Subtitulo</Label>
              <Input id="hero-subtitle" value={hero?.subtitle || ""} onChange={(e) => handleChange("subtitle", e.target.value)} className="rounded-xl" data-testid="hero-input-subtitle" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hero-cta">Texto del Boton</Label>
              <Input id="hero-cta" value={hero?.cta_text || ""} onChange={(e) => handleChange("cta_text", e.target.value)} className="rounded-xl" data-testid="hero-input-cta" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hero-whatsapp">Numero WhatsApp (con codigo de pais)</Label>
              <Input id="hero-whatsapp" value={hero?.whatsapp_number || ""} onChange={(e) => handleChange("whatsapp_number", e.target.value)} className="rounded-xl" placeholder="51999999999" data-testid="hero-input-whatsapp" />
            </div>
          </CardContent>
        </Card>

        {/* Estilo e Imagen */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Estilo e Imagen</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hero-image-url">URL de Imagen</Label>
              <Input id="hero-image-url" value={hero?.image_url || ""} onChange={(e) => handleChange("image_url", e.target.value)} className="rounded-xl" data-testid="hero-input-image-url" />
            </div>
            <div>
              <Label>O subir imagen</Label>
              <label className="mt-1 flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-xl p-4 cursor-pointer hover:border-pollo-red/30 transition-colors" data-testid="hero-upload-area">
                <Upload className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-400">{uploading ? "Subiendo..." : "Seleccionar archivo"}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" data-testid="hero-upload-input" />
              </label>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="hero-bg-color">Color de Fondo</Label>
                <div className="flex items-center gap-2">
                  <input type="color" id="hero-bg-color" value={hero?.background_color || "#FFFAF0"} onChange={(e) => handleChange("background_color", e.target.value)} className="w-10 h-10 rounded-lg border cursor-pointer" data-testid="hero-input-bg-color" />
                  <Input value={hero?.background_color || ""} onChange={(e) => handleChange("background_color", e.target.value)} className="rounded-xl" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="hero-text-color">Color de Texto</Label>
                <div className="flex items-center gap-2">
                  <input type="color" id="hero-text-color" value={hero?.text_color || "#1F2937"} onChange={(e) => handleChange("text_color", e.target.value)} className="w-10 h-10 rounded-lg border cursor-pointer" data-testid="hero-input-text-color" />
                  <Input value={hero?.text_color || ""} onChange={(e) => handleChange("text_color", e.target.value)} className="rounded-xl" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>Overlay habilitado</Label>
              <Switch checked={hero?.overlay_enabled ?? true} onCheckedChange={(v) => handleChange("overlay_enabled", v)} data-testid="hero-switch-overlay" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-pollo-red hover:bg-pollo-red-dark text-white rounded-full px-8 py-3 h-auto font-semibold"
          data-testid="hero-save-btn"
        >
          {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
          Guardar Cambios
        </Button>
      </div>
    </div>
  );
}
