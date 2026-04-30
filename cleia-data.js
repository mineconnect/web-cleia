// CLEIA — Data layer (Supabase)
// Reemplazá __SUPABASE_URL__ y __SUPABASE_ANON_KEY__ con los datos de tu proyecto
const SUPABASE_URL = 'https://ilwbclcgkmlocoaahtgz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlsd2JjbGNna21sb2NvYWFodGd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc1MjY5MTYsImV4cCI6MjA5MzEwMjkxNn0.LIG5KzLJU_5qzSq4CiR9M4kK0ZmSCcVMvGVB0_piglw';

const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const DEFAULT_SETTINGS = {
  storeName: "CLEIA",
  whatsapp: "5493834939028",
  instagramUser: "cleiaoficial_",
  bannerEnabled: true,
  bannerText: "Envíos a todo el país ✦ Consultá disponibilidad por WhatsApp",
  bannerBg: "#1a1818",
  bannerColor: "#f5f2ee",
  promoBannerEnabled: false,
  promoBannerText: "🔥 SALE — 20% OFF en toda la colección con el código: CLEIA20",
  promoBannerBg: "#b05a5a",
  promoBannerColor: "#fff",
  heroTitle: "Moda que te\ndefine.",
  heroSubtitle: "Moda femenina con identidad propia",
  heroCta: "VER COLECCIÓN",
  aboutTitle: "Más que ropa, una actitud.",
  aboutText: "Somos una marca argentina que nació del amor por la moda consciente. Cada prenda está pensada para la mujer que sabe lo que quiere: elegante, cómoda y auténtica.",
  accentColor: "#e8c4b8",
  bgColor: "#f5f2ee",
};

const DEFAULT_PRODUCTS = [
  { name: "Vestido lino crema", price: 28500, description: "Talle único · Lino premium", sizes: ["XS","S","M","L"], category: "Vestidos", image: null, featured: true, active: true },
  { name: "Blusa satinada negro", price: 18900, description: "Talle S al L · Satén suave", sizes: ["S","M","L"], category: "Blusas", image: null, featured: false, active: true },
  { name: "Pantalón palazzo beige", price: 22500, description: "Talle XS al XL · Gasa fluida", sizes: ["XS","S","M","L","XL"], category: "Pantalones", image: null, featured: false, active: true },
  { name: "Conjunto rosa polvoreado", price: 36000, description: "Remera + pantalón · S al L", sizes: ["S","M","L"], category: "Conjuntos", image: null, featured: true, active: true },
  { name: "Falda midi floral", price: 19800, description: "Talle único · Tela estampada", sizes: ["Único"], category: "Faldas", image: null, featured: false, active: true },
  { name: "Cardigan oversize camel", price: 24500, description: "Talle único · Tejido suave", sizes: ["Único"], category: "Abrigos", image: null, featured: false, active: true },
  { name: "Top bandeau blanco", price: 12900, description: "Talle S al L · Algodón", sizes: ["S","M","L"], category: "Tops", image: null, featured: false, active: true },
  { name: "Cinturón trenzado marrón", price: 8500, description: "Accesorio · Cuero vegano", sizes: ["Único"], category: "Accesorios", image: null, featured: false, active: true },
];

async function loadData() {
  const [productsRes, settingsRes] = await Promise.all([
    db.from('products').select('*').order('created_at', { ascending: true }),
    db.from('settings').select('value').eq('key', 'store').single()
  ]);

  const products = (productsRes.data || []).map(p => ({
    ...p,
    sizes: p.sizes || []
  }));

  const settings = settingsRes.data
    ? { ...DEFAULT_SETTINGS, ...settingsRes.data.value }
    : { ...DEFAULT_SETTINGS };

  return { settings, products };
}

async function saveSettings(settings) {
  const { error } = await db.from('settings').upsert({
    key: 'store',
    value: settings,
    updated_at: new Date().toISOString()
  });
  if (error) throw error;
}

async function saveProduct(product) {
  if (product.id) {
    const { id, created_at, ...fields } = product;
    const { data, error } = await db.from('products').update(fields).eq('id', id).select().single();
    if (error) throw error;
    return data;
  } else {
    const { id, created_at, ...fields } = product;
    const { data, error } = await db.from('products').insert(fields).select().single();
    if (error) throw error;
    return data;
  }
}

async function deleteProduct(id) {
  const { error } = await db.from('products').delete().eq('id', id);
  if (error) throw error;
}

async function toggleProductActive(id, active) {
  const { error } = await db.from('products').update({ active }).eq('id', id);
  if (error) throw error;
}

async function resetToDefaults() {
  await db.from('products').delete().gte('created_at', '2000-01-01');
  await saveSettings({ ...DEFAULT_SETTINGS });
  await db.from('products').insert(DEFAULT_PRODUCTS);
}

window.CleiaData = {
  db,
  loadData,
  saveSettings,
  saveProduct,
  deleteProduct,
  toggleProductActive,
  resetToDefaults,
  DEFAULT_SETTINGS
};
