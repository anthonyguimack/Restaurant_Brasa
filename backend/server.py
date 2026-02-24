from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, UploadFile, File
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
import shutil

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'pollodorado-secret-key-2024')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

UPLOADS_DIR = ROOT_DIR / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class AdminLogin(BaseModel):
    email: str
    password: str

class AdminResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str

class TokenResponse(BaseModel):
    token: str
    admin: AdminResponse

class HeroConfig(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str = "El Mejor Pollo a la Brasa"
    subtitle: str = "Sabor que enamora, tradicion que perdura"
    cta_text: str = "Pedir Ahora"
    whatsapp_number: str = "51999999999"
    image_url: str = ""
    background_color: str = "#FFFAF0"
    text_color: str = "#1F2937"
    overlay_enabled: bool = True

class HeroUpdate(BaseModel):
    title: Optional[str] = None
    subtitle: Optional[str] = None
    cta_text: Optional[str] = None
    whatsapp_number: Optional[str] = None
    image_url: Optional[str] = None
    background_color: Optional[str] = None
    text_color: Optional[str] = None
    overlay_enabled: Optional[bool] = None

class MenuItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    category: str
    image_url: str = ""
    is_active: bool = True
    order: int = 0
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class MenuItemCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str
    image_url: str = ""
    is_active: bool = True
    order: int = 0

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None
    order: Optional[int] = None

# ============ AUTH HELPERS ============

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_admin(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="No autorizado")
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        admin_id = payload.get("sub")
        if not admin_id:
            raise HTTPException(status_code=401, detail="Token invalido")
        admin = await db.admins.find_one({"id": admin_id}, {"_id": 0})
        if not admin:
            raise HTTPException(status_code=401, detail="Admin no encontrado")
        return admin
    except JWTError:
        raise HTTPException(status_code=401, detail="Token invalido o expirado")

# ============ AUTH ROUTES ============

@api_router.post("/auth/login", response_model=TokenResponse)
async def admin_login(data: AdminLogin):
    admin = await db.admins.find_one({"email": data.email}, {"_id": 0})
    if not admin or not pwd_context.verify(data.password, admin["password"]):
        raise HTTPException(status_code=401, detail="Credenciales invalidas")
    token = create_access_token({"sub": admin["id"]})
    return TokenResponse(
        token=token,
        admin=AdminResponse(id=admin["id"], email=admin["email"], name=admin["name"])
    )

@api_router.get("/auth/me", response_model=AdminResponse)
async def get_me(admin=Depends(get_current_admin)):
    return AdminResponse(id=admin["id"], email=admin["email"], name=admin["name"])

# ============ HERO ROUTES ============

@api_router.get("/hero")
async def get_hero():
    hero = await db.hero.find_one({}, {"_id": 0})
    if not hero:
        default = HeroConfig().model_dump()
        await db.hero.insert_one({**default})
        return default
    return hero

@api_router.put("/hero")
async def update_hero(data: HeroUpdate, admin=Depends(get_current_admin)):
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    await db.hero.update_one({}, {"$set": update_data})
    hero = await db.hero.find_one({}, {"_id": 0})
    return hero

# ============ MENU ROUTES ============

@api_router.get("/menu")
async def get_menu_items(category: Optional[str] = None, active_only: bool = False):
    query = {}
    if category:
        query["category"] = category
    if active_only:
        query["is_active"] = True
    items = await db.menu_items.find(query, {"_id": 0}).sort("order", 1).to_list(100)
    return items

@api_router.post("/menu")
async def create_menu_item(data: MenuItemCreate, admin=Depends(get_current_admin)):
    item = MenuItem(**data.model_dump())
    doc = item.model_dump()
    await db.menu_items.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}

@api_router.put("/menu/{item_id}")
async def update_menu_item(item_id: str, data: MenuItemUpdate, admin=Depends(get_current_admin)):
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    result = await db.menu_items.update_one({"id": item_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Item no encontrado")
    item = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    return item

@api_router.delete("/menu/{item_id}")
async def delete_menu_item(item_id: str, admin=Depends(get_current_admin)):
    result = await db.menu_items.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item no encontrado")
    return {"message": "Item eliminado exitosamente"}

# ============ UPLOAD ROUTE ============

@api_router.post("/upload")
async def upload_image(file: UploadFile = File(...), admin=Depends(get_current_admin)):
    allowed = {"image/jpeg", "image/png", "image/webp", "image/gif"}
    if file.content_type not in allowed:
        raise HTTPException(status_code=400, detail="Tipo de archivo no permitido")
    ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    filename = f"{uuid.uuid4()}.{ext}"
    filepath = UPLOADS_DIR / filename
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return {"url": f"/api/uploads/{filename}", "filename": filename}

# ============ ROOT ============

@api_router.get("/")
async def root():
    return {"message": "El Pollo Dorado API"}

app.include_router(api_router)
app.mount("/api/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ============ SEED DATA ============

SEED_MENU_ITEMS = [
    {"name": "Pollo Entero a la Brasa", "description": "Pollo entero dorado al carbon, acompanado de papas fritas y ensalada fresca", "price": 45.90, "category": "pollos", "image_url": "https://images.pexels.com/photos/2338407/pexels-photo-2338407.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "order": 1},
    {"name": "1/2 Pollo a la Brasa", "description": "Medio pollo jugoso con papas fritas y ensalada", "price": 25.90, "category": "pollos", "image_url": "https://images.pexels.com/photos/2673353/pexels-photo-2673353.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "order": 2},
    {"name": "1/4 Pollo a la Brasa", "description": "Un cuarto de pollo con papas fritas y ensalada", "price": 15.90, "category": "pollos", "image_url": "https://images.pexels.com/photos/6210876/pexels-photo-6210876.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "order": 3},
    {"name": "Combo Familiar Grande", "description": "2 pollos enteros + papas fritas familiares + ensalada + gaseosa 1.5L", "price": 89.90, "category": "combos", "image_url": "https://images.pexels.com/photos/5836361/pexels-photo-5836361.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "order": 1},
    {"name": "Combo Familiar", "description": "1 pollo entero + papas fritas + ensalada + gaseosa 1L", "price": 55.90, "category": "combos", "image_url": "https://images.pexels.com/photos/13458086/pexels-photo-13458086.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "order": 2},
    {"name": "Combo Pareja", "description": "1/2 pollo + papas fritas + ensalada + 2 bebidas personales", "price": 39.90, "category": "combos", "image_url": "https://images.unsplash.com/photo-1714038918910-daa51af9fccd?crop=entropy&cs=srgb&fm=jpg&q=85", "order": 3},
    {"name": "Papas Fritas", "description": "Porcion generosa de papas fritas crocantes", "price": 12.90, "category": "piqueos", "image_url": "https://images.pexels.com/photos/8272619/pexels-photo-8272619.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "order": 1},
    {"name": "Alitas Broaster", "description": "6 alitas de pollo crocantes con salsa especial", "price": 18.90, "category": "piqueos", "image_url": "https://images.pexels.com/photos/60616/fried-chicken-chicken-fried-crunchy-60616.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "order": 2},
    {"name": "Salchipapas", "description": "Papas fritas con salchichas, cremas y verduras", "price": 14.90, "category": "piqueos", "image_url": "https://images.pexels.com/photos/1583884/pexels-photo-1583884.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "order": 3},
    {"name": "Inca Kola 1L", "description": "La bebida del sabor nacional, helada y refrescante", "price": 7.90, "category": "bebidas", "image_url": "https://images.pexels.com/photos/2109099/pexels-photo-2109099.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "order": 1},
    {"name": "Chicha Morada", "description": "Bebida tradicional de maiz morado, canela y limon", "price": 6.90, "category": "bebidas", "image_url": "https://images.pexels.com/photos/5946623/pexels-photo-5946623.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "order": 2},
    {"name": "Limonada Frozen", "description": "Limonada helada preparada al momento", "price": 5.90, "category": "bebidas", "image_url": "https://images.pexels.com/photos/96974/pexels-photo-96974.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "order": 3},
]

@app.on_event("startup")
async def startup_event():
    admin_exists = await db.admins.find_one({})
    if not admin_exists:
        logger.info("Seeding initial data...")
        admin_doc = {
            "id": str(uuid.uuid4()),
            "email": "admin@pollodorado.com",
            "password": pwd_context.hash("admin123"),
            "name": "Administrador"
        }
        await db.admins.insert_one(admin_doc)

        hero_doc = HeroConfig(
            title="El Mejor Pollo a la Brasa",
            subtitle="Sabor que enamora, tradicion que perdura. Pollo jugoso, papas crocantes y ensalada fresca.",
            cta_text="Pedir Ahora",
            whatsapp_number="51999999999",
            image_url="https://images.pexels.com/photos/13458086/pexels-photo-13458086.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
        ).model_dump()
        await db.hero.insert_one(hero_doc)

        for item_data in SEED_MENU_ITEMS:
            item = MenuItem(**item_data)
            await db.menu_items.insert_one(item.model_dump())
        logger.info("Seed completed successfully")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
