# PRD - El Pollo Dorado

## Problem Statement
Aplicacion web para polleria "El Pollo Dorado" con landing page publica, menu dinamico, integracion con WhatsApp y panel administrativo CMS.

## Architecture
- **Frontend**: React.js + Tailwind CSS + Shadcn UI + Lucide React
- **Backend**: FastAPI (Python)
- **Database**: MongoDB (collections: admins, hero, menu_items)
- **Auth**: JWT con bcrypt

## User Personas
1. **Cliente**: Visita la landing page, navega el menu, ordena via WhatsApp
2. **Administrador**: Gestiona el hero y menu desde el panel admin

## Core Requirements
- Landing page con hero dinamico y menu por categorias
- Boton "Pedir Ahora" redirige a WhatsApp con mensaje pre-llenado
- Panel admin protegido con JWT
- CRUD completo de menu (crear, editar, eliminar, activar/desactivar)
- Gestion completa del hero (titulo, subtitulo, imagen, colores, CTA)
- Subida de imagenes + soporte para URLs externas
- Diseno mobile-first con colores calidos (rojo, amarillo, crema)

## What's Been Implemented (Feb 2026)
- [x] Landing page completa (Hero + Menu + Footer + WhatsApp flotante)
- [x] Menu dinamico con 4 categorias (Pollos, Combos, Piqueos, Bebidas)
- [x] 12 productos de prueba sembrados automaticamente
- [x] Panel admin con login JWT (admin@pollodorado.com / admin123)
- [x] Gestion Hero: editar titulo, subtitulo, CTA, imagen, colores, overlay
- [x] Gestion Menu: CRUD completo, toggle activo/inactivo, subida de imagenes
- [x] WhatsApp integration: boton flotante + botones por producto
- [x] Responsive design mobile-first
- [x] Fuentes: Rubik (headings) + Fraunces (accent)

## Prioritized Backlog
### P0 (Completado)
- Landing page, Menu CRUD, Hero management, Auth

### P1 (Siguiente fase)
- Galeria de imagenes en el admin
- Sistema de ordenes con carrito
- Dashboard con metricas de visitas
- Gestion de horarios

### P2 (Futuro)
- Integracion con delivery apps
- Programa de fidelizacion
- Multi-sucursal
- SEO optimizations

## Next Tasks
1. Agregar sistema de categorias editables desde el admin
2. Implementar carrito de compras con resumen de pedido para WhatsApp
3. Agregar seccion "Nosotros" y galeria de fotos
4. Dashboard analytics con conteo de clicks en WhatsApp
