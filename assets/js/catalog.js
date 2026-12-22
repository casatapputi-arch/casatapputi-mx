const CATALOG_URL = 'https://medusa.casatapputi.com.mx'; const CATALOG_KEY = 'pk_377afadbf71f64f6027bdb8b13691017648b70f6270ff38e4d9d3961585d2c62'; const CATALOG_CACHE_KEY = 'ct_catalog_20261222_v8'; const CATALOG_CACHE_TTL = 15 * 60 * 1000; const PRODUCT_META = {
  "esencia-miel": {
    "cat": "esencias",
    "price": 400,
    "priceLabel": "desde $400 MXN",
    "img": "assets/images/esencia-miel-8ml-tapputi.webp",
    "desc": "Notas de miel y floración natural. Frascos de 4, 8 y 15 ml.",
    "latin": "Apis mellifera",
    "usage": "Aromaterapia",
    "title": "Esencia de Miel",
    "choose": "Elegir tamaño"
  },
  "esencias-naturales": {
    "cat": "esencias",
    "price": 400,
    "priceLabel": "desde $400 MXN",
    "img": "assets/images/coleccion-esencias-casa-tapputi-20261212.webp?v=0301913f86ab",
    "desc": "18 aromas por alambique: Violetas, Nardo, Mandarina, Menta, Rosas, Canela, Lavanda, Eucalipto, Romero, Jazmín, Sándalo, Geranio, Limón, Bergamota, Mirra, Pino, Tabaco, Lilas.",
    "latin": "(Species variae)",
    "usage": "Aromaterapia",
    "title": "Esencias Naturales",
    "choose": "Elegir esencia"
  },
  "perfume-solido": {
    "cat": "esencias",
    "price": 220,
    "priceLabel": "$220 MXN",
    "img": "assets/images/perfume-solido-casa-tapputi-20261212.webp?v=00fa2751ca6d",
    "desc": "Cera de abeja, aceite de oliva y aceites esenciales botánicos. Nutre la piel mientras perfuma. 18 aromas.",
    "latin": "Rosa damascena · Santalum",
    "usage": "Fragancia personal",
    "title": "Perfume Sólido Herbal",
    "choose": "Elegir aroma"
  },
  "lagrimas-rosas": {
    "cat": "esencias",
    "price": 80,
    "priceLabel": "desde $80 MXN",
    "img": "assets/images/lagrimas-de-rosas-casa-tapputi-20261212.webp?v=62d20533dfc8",
    "desc": "Resina de rosas para sahumerios. Elige 5 g o 10 g.",
    "latin": "Rosa damascena",
    "usage": "Sahumerio",
    "title": "Lágrimas de Rosas",
    "choose": "Elegir tamaño"
  },
  "paquete-3-talleres": {
    "cat": "talleres",
    "price": 1700,
    "priceLabel": "$1,700 MXN",
    "img": "assets/images/paquete-tres-talleres-casa-tapputi-20261212.webp?v=f151e8cc6310",
    "desc": "Tres boletos para los talleres de herbolaria por $1,700 en lugar de $2,100. Pueden ser del mismo taller o de talleres distintos.",
    "latin": "",
    "usage": "3 boletos",
    "title": "Paquete de 3 Talleres",
    "choose": "Elegir fechas"
  },
  "oleo-masaje": {
    "cat": "corporal",
    "price": 150,
    "priceLabel": "desde $150 MXN",
    "img": "assets/images/oleo-masaje-35ml-mortero-casa-tapputi.webp",
    "desc": "Aceite de masaje con esencias botánicas. Presentaciones de 35 y 125 ml.",
    "latin": "Olea europaea · Lavandula",
    "usage": "Masaje corporal",
    "title": "Óleo para Masaje",
    "choose": "Elegir tamaño"
  },
  "roll-on": {
    "cat": "corporal",
    "price": 200,
    "priceLabel": "$200 MXN",
    "img": "assets/images/roll-on-anti-estres-casa-tapputi-20261212.webp?v=c1133e51c36d",
    "desc": "Menta, pino y eucalipto en un aplicador de 15 ml.",
    "latin": "Mentha piperita · Pinus",
    "usage": "Respiratorio",
    "title": "Roll-On Anti Estrés",
    "unit": "15 ml",
    "variantId": "variant_01KXKRE4975W7NKDNMH2WCT3S7"
  },
  "miel-melipona": {
    "cat": "corporal",
    "price": 500,
    "priceLabel": "$500 MXN",
    "quoteOnly": true,
    "img": "assets/images/miel-melipona.webp",
    "desc": "Miel de abeja sin aguijón. Frasco de 15 ml.",
    "latin": "Melipona beecheii",
    "usage": "Nutritivo",
    "title": "Miel Melipona"
  },
  "friega-cannabis": {
    "cat": "corporal",
    "price": 250,
    "priceLabel": "125 ml · $250 MXN",
    "quoteOnly": true,
    "img": "assets/images/friega-casa-tapputi-125ml-grafito-20261220.webp",
    "desc": "Preparación herbal de uso corporal para aplicaciones locales. Frasco de 125 ml.",
    "latin": "Cannabis sativa",
    "usage": "Cuidado corporal",
    "title": "Friega Herbal Intensiva"
  },
  "chilcuague": {
    "cat": "corporal",
    "price": 100,
    "priceLabel": "$100 MXN",
    "img": "assets/images/chilcuague-editorial-casa-tapputi-20261212.webp?v=f197a49bf960",
    "desc": "Spray oral de raíz medicinal. Acción antibacteriana y antiinflamatoria sobre encías, mucosas y tejidos orales. 30 ml.",
    "latin": "Heliopsis longipes",
    "usage": "Salud bucal",
    "title": "Chilcuague",
    "unit": "30 ml",
    "variantId": "variant_01KXKRE4H2DTK101K0PE20KPRC"
  },
  "jabones": {
    "cat": "corporal",
    "price": 80,
    "priceLabel": "desde $80 MXN",
    "quoteOnly": true,
    "img": "assets/images/jabones-herbales-editorial-20261212.webp?v=ca1a41fb4f19",
    "desc": "Cuatro variedades con aceite de coco. Elige una pieza o combina aromas en paquetes de 6 o 12.",
    "latin": "(Species variae)",
    "usage": "Limpieza corporal",
    "title": "Jabones Herbales",
    "choose": "Elegir jabones"
  },
  "agua-rosas": {
    "cat": "facial",
    "price": 150,
    "priceLabel": "$150 MXN",
    "img": "assets/images/agua-de-rosas-casa-tapputi-20261212.webp?v=76d1c4855f09",
    "desc": "Tónico natural de pétalos frescos. Calma, hidrata y equilibra la piel. Sin alcohol ni químicos agresivos. 30 ml.",
    "latin": "Rosa damascena",
    "usage": "Tónico facial",
    "title": "Agua de Rosas",
    "unit": "30 ml",
    "variantId": "variant_01KXKRE4PR4AKS1G2XQZ963KRR"
  },
  "gel-rosas": {
    "cat": "facial",
    "price": 150,
    "priceLabel": "$150 MXN",
    "img": "assets/images/gel-de-rosas-casa-tapputi-20261212.webp?v=58cee203b953",
    "desc": "Hidratante con extracto de pétalos frescos. Textura ligera de rápida absorción. Propiedades antioxidantes. 100 ml.",
    "latin": "Rosa damascena",
    "usage": "Hidratante facial",
    "title": "Gel de Rosas",
    "unit": "100 ml",
    "variantId": "variant_01KXKRE4T1WVW6DCMJC6PBMY2H"
  },
  "gel-cafe": {
    "cat": "facial",
    "price": 150,
    "priceLabel": "$150 MXN",
    "img": "assets/images/gel-de-cafe-casa-tapputi-20261212.webp?v=922bcbd74b47",
    "desc": "Gel facial con cafeína de café orgánico. Textura ligera en presentación de 30 ml.",
    "latin": "Coffea arabica",
    "usage": "Revitalizante facial",
    "title": "Gel de Café",
    "unit": "30 ml",
    "variantId": "variant_01KXKRE4WAFYVHCPZP65K62X5C"
  },
  "pomada-calendula": {
    "cat": "facial",
    "price": 100,
    "priceLabel": "desde $100 MXN",
    "img": "assets/images/pomada-calendula-casa-tapputi-20261212.webp?v=148874aef180",
    "desc": "Cera de abeja y lípido vegetal. Antiinflamatoria y cicatrizante para heridas menores, quemaduras leves e irritaciones.",
    "latin": "Calendula officinalis",
    "usage": "Cicatrizante",
    "title": "Pomada de Caléndula",
    "choose": "Elegir tamaño"
  },
  "pomada-arnica": {
    "cat": "corporal",
    "price": 200,
    "priceLabel": "$200 MXN",
    "img": "assets/images/pomada-arnica-editorial-casa-tapputi-20261212.webp?v=450d86c61b2e",
    "desc": "Árnica mexicana en cera de abeja y aceites vegetales. Ayuda a regenerar la piel; para golpes, moretones y dolor muscular. 50 gr.",
    "latin": "Heterotheca inuloides",
    "usage": "Regenerador de piel",
    "title": "Pomada de Árnica",
    "unit": "50 g"
  },
  "pomada-cannabis": {
    "cat": "corporal",
    "price": 200,
    "priceLabel": "50 g · $200 MXN",
    "quoteOnly": true,
    "img": "assets/images/pomada-herbal-intensiva-casa-tapputi-20261212.webp?v=277b28e60ed2",
    "desc": "Pomada de uso corporal elaborada con plantas medicinales. Lata de 50 g.",
    "latin": "Cannabis sativa",
    "usage": "Cuidado corporal",
    "title": "Pomada Herbal Intensiva"
  },
  "salsa-matcha": {
    "cat": "cocina",
    "price": 200,
    "priceLabel": "$200 MXN / pz",
    "img": "assets/images/salsas-macha-casa-tapputi-20261212.webp?v=b9df33db2390",
    "desc": "4 variedades con semillas, chiles secos e ingredientes de temporada: Chapulines, Frutos Rojos, Ajo y Habanero.",
    "latin": "",
    "usage": "Chiles y semillas",
    "title": "Salsas Matcha",
    "choose": "Elegir variedad"
  },
  "tisanas": {
    "cat": "cocina",
    "price": 1300,
    "priceLabel": "$1,300 MXN / kg",
    "img": "assets/images/tisanas-herbales-casa-tapputi-20261212.webp?v=9bc61afa25d0",
    "desc": "Mezclas con ingredientes naturales y orgánicos del jardín medicinal de Huerto Roma Verde. Sin aditivos. 1 kg.",
    "latin": "(Species variae)",
    "usage": "Infusión medicinal",
    "title": "Tisanas Herbales",
    "unit": "1 kg",
    "variantId": "variant_01KXKRE56DYNDRNDHC1MA4HWDD"
  },
  "leche-dorada": {
    "cat": "cocina",
    "price": 1800,
    "priceLabel": "1 kg · $1,800 MXN",
    "quoteOnly": true,
    "img": "assets/images/leche-dorada-casa-tapputi-20261212.webp?v=f0db7e8d5d1e",
    "desc": "Mezcla ancestral de cúrcuma, pimienta negra, clavo y especias. Potente antiinflamatoria y reconfortante. 1 kg.",
    "latin": "Curcuma longa",
    "usage": "Antiinflamatorio",
    "title": "Leche Dorada"
  },
  "terrarios": {
    "cat": "hogar",
    "price": 0,
    "priceLabel": "A cotizar",
    "quoteOnly": true,
    "img": "assets/images/terrarios-de-vidrio-casa-tapputi-20261212.webp?v=ef0051bb83dc",
    "desc": "Piezas decorativas de vidrio en medidas personalizadas: candeleros, joyeros, aparadores y mostradores.",
    "latin": "Vitrum arte",
    "usage": "Decoración",
    "title": "Terrarios"
  },
  "talabarteria": {
    "cat": "estilo",
    "price": 0,
    "priceLabel": "$3,200 – $13,600 MXN",
    "img": "assets/images/talabarteria/ficha-01.webp",
    "desc": "Nueve modelos de calzado artesanal en piel recuperada, hechos por encargo.",
    "latin": "",
    "usage": "Calzado",
    "title": "Talabartería",
    "choose": "Ver modelos"
  },
  "blucher-cocodrilo-vino": {
    "cat": "estilo",
    "price": 0,
    "priceLabel": "$13,600 MXN",
    "img": "assets/images/talabarteria/zapato-9.webp",
    "desc": "Blucher de 4 ojillos en cola de cocodrilo color vino con ribete en hueso. La pieza más exclusiva de la colección.",
    "latin": "Cocodrilo vino · 4 ojillos",
    "usage": "Calzado artesanal",
    "title": "Blucher Cocodrilo Vino"
  },
  "blucher-cordoban-nocturno": {
    "cat": "estilo",
    "price": 0,
    "priceLabel": "$3,500 MXN",
    "img": "assets/images/talabarteria/zapato-1.webp",
    "desc": "Blucher de cordobán negro, horma Bolaños y suela volada. Pieza de vestir hecha para durar generaciones.",
    "latin": "Cordobán negro · Horma Bolaños",
    "usage": "Calzado artesanal",
    "title": "Blucher Cordobán Nocturno"
  },
  "botin-charro-avestruz-miel": {
    "cat": "estilo",
    "price": 0,
    "priceLabel": "$7,200 MXN",
    "img": "assets/images/talabarteria/zapato-2.webp",
    "desc": "Botín charro en piel de avestruz color miel. Textura de perlas irregulares en tono ámbar, resorte lateral y suela voladita.",
    "latin": "Avestruz miel · Resorte lateral",
    "usage": "Calzado artesanal",
    "title": "Botín Charro Avestruz Miel"
  },
  "botin-charro-becerro-vino": {
    "cat": "estilo",
    "price": 0,
    "priceLabel": "$3,800 MXN",
    "img": "assets/images/talabarteria/zapato-5.webp",
    "desc": "Botín charro en becerro café/vino. Piel flexible de grano fino, horma oval y resorte lateral. Talla 6½.",
    "latin": "Becerro vino · Horma oval",
    "usage": "Calzado artesanal",
    "title": "Botín Charro Becerro Vino"
  },
  "botin-charro-canela": {
    "cat": "estilo",
    "price": 0,
    "priceLabel": "$3,800 MXN",
    "img": "assets/images/talabarteria/zapato-4.webp",
    "desc": "Botín charro en piel de vaca color canela, curtida para envejecer bien. Resorte lateral y suela voladita. Talla 6.",
    "latin": "Vaca canela · Suela voladita",
    "usage": "Calzado artesanal",
    "title": "Botín Charro Canela"
  },
  "estilo-100-cocodrilo-gris": {
    "cat": "estilo",
    "price": 0,
    "priceLabel": "$12,400 MXN",
    "img": "assets/images/talabarteria/zapato-8.webp",
    "desc": "Panza de cocodrilo gris verdoso, 5 ojillos, horma cuadrada Bolaños, suela contraste y forro de piel completo.",
    "latin": "Cocodrilo gris-verdoso · Horma cuadrada",
    "usage": "Calzado artesanal",
    "title": "Estilo 100 Cocodrilo Gris-Verdoso"
  },
  "mocasin-lagarto-azul": {
    "cat": "estilo",
    "price": 0,
    "priceLabel": "$4,800 MXN",
    "img": "assets/images/talabarteria/zapato-7.webp",
    "desc": "Mocasín de hebilla en lagarto azul con escamas irregulares únicas. Piel recuperada ecológica. Talla 5½.",
    "latin": "Lagarto azul · Hebilla",
    "usage": "Calzado artesanal",
    "title": "Mocasín Lagarto Azul"
  },
  "mocasin-ternera-bolanos": {
    "cat": "estilo",
    "price": 0,
    "priceLabel": "$3,200 MXN",
    "img": "assets/images/talabarteria/zapato-6.webp",
    "desc": "Mocasín en piel de ternera, suave desde el primer uso. Horma Bolaños con cerco fingido y resorte lateral. Talla 8.",
    "latin": "Ternera · Horma Bolaños",
    "usage": "Calzado artesanal",
    "title": "Mocasín Ternera Bolaños"
  },
  "modelo-102-beige-miel": {
    "cat": "estilo",
    "price": 0,
    "priceLabel": "$4,000 MXN",
    "img": "assets/images/talabarteria/zapato-3.webp",
    "desc": "Cinco piezas de piel en juego beige y miel con perforaciones de precisión. Cerco cosido a mano.",
    "latin": "Beige-miel · Cerco cosido a mano",
    "usage": "Calzado artesanal",
    "title": "Modelo 102 Beige-Miel"
  },
  "muestra-de-regalo": {
    "cat": "esencias",
    "price": 10,
    "priceLabel": "$10 MXN",
    "img": "assets/images/esencias-amber.webp",
    "desc": "Producto simbólico para verificar el flujo de compra del carrito."
  }
};

let _catalog = null; async function catalogFetch(path, opts = {}) { const controller = new AbortController(); const timeoutId = setTimeout(() => controller.abort(), 3500); try { const res = await fetch(`${CATALOG_URL}${path}`, { ...opts, signal: controller.signal, headers: { 'Content-Type': 'application/json', 'x-publishable-api-key': CATALOG_KEY, ...(opts.headers || {}) } }); clearTimeout(timeoutId); if (!res.ok) { const err = await res.text().catch(() => ''); throw new Error(`API ${res.status}: ${err}`); } return res.json(); } catch (e) { clearTimeout(timeoutId); throw e; } } 
function getFallbackCatalog() {
  return Object.entries(PRODUCT_META).filter(([, m]) => m.title).map(([handle, m]) =>
    ({handle, title: m.title, description: m.desc, thumbnail: '/' + m.img, variants: []}));
}

// The detail page defines the name, displayed price and options, including offline.
function publicCatalog(products) {
  const list = getFallbackCatalog();
  const available = new Map(list.map(p => [p.handle,p]));
  for (const p of products) {
    const key = p.handle || '';
    const h = available.has(key) ? key : list.find(x => key.startsWith(x.handle + '-'))?.handle;
    if (!h) continue;
    const item = available.get(h);
    if (!item.id || key === h) available.set(h, {...p, ...item, id: p.id, variants: h === "esencia-miel" ? (p.variants || []).filter(v=>v.id!=="variant_01KY8YPYFRVB5281NN2MXG7SX8") : p.variants || []});
  }
  return [...available.values()];
}
async function fetchCatalog(force = false) { if (_catalog && !force && _catalog.length >= 18) return _catalog; let cachedData = null; try { const raw = localStorage.getItem(CATALOG_CACHE_KEY) || sessionStorage.getItem(CATALOG_CACHE_KEY); if (raw) { const { data, ts } = JSON.parse(raw); if (Array.isArray(data) && data.length >= 18) { cachedData = data; if (!force && (Date.now() - ts < CATALOG_CACHE_TTL)) { _catalog = cachedData; return _catalog; } } } } catch (e) { } let medusaProducts = []; try { const data = await catalogFetch('/store/products?limit=100'); medusaProducts = (data.products || []).filter(p => !p.handle || (!p.handle.includes('prueba') && !/^(taller-|ciclo-completo)/.test(p.handle))); } catch (e) { console.warn('Medusa API no disponible o timeout (522/Cloudflare). Usando caché previa o local:', e.message); if (cachedData) { _catalog = cachedData; return _catalog; } } _catalog = publicCatalog(medusaProducts);
try { localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify({ data: _catalog, ts: Date.now() })); } catch (e) { } return _catalog; } function enrichProduct(p) { const meta = PRODUCT_META[p.handle]; const variants = p.variants || []; const single = variants.length === 1; const firstVariant = variants[0] || {}; return { id: p.handle, title: p.title, handle: p.handle, description: p.description || meta.desc || '', subtitle: p.subtitle || '', thumbnail: p.thumbnail || '', localImg: meta.img || '', cat: meta.cat || 'todos', price: meta.price || 0, priceLabel: meta.priceLabel || 'Consultar precio', variants: variants, single: single, unit: meta.unit || '', defaultVariantId: meta.quoteOnly ? '' : (firstVariant.id || meta.variantId || ''), quoteOnly: Boolean(meta.quoteOnly), choose:meta.choose, detailUrl: 'productos/' + p.handle + '/', _meta: { latin: meta.latin || '', usage: meta.usage || '' } }; } function assetPath() { if (window.location.pathname.includes('/productos/') && !window.location.pathname.endsWith('/productos/')) { return '../../assets/'; } if (window.location.pathname.includes('/productos')) { return '../assets/'; } return 'assets/'; } const HANDLES_TALABARTERIA = [ 'blucher-cocodrilo-vino', 'blucher-cordoban-nocturno', 'botin-charro-avestruz-miel', 'botin-charro-becerro-vino', 'botin-charro-canela', 'estilo-100-cocodrilo-gris', 'mocasin-lagarto-azul', 'mocasin-ternera-bolanos', 'modelo-102-beige-miel', ]; function productoUrl(handle) { const sub = HANDLES_TALABARTERIA.indexOf(handle) !== -1 ? 'talabarteria/' : ''; return '/productos/' + sub + handle + '/'; } function renderShopCard(p, assets) { const hasVariants = p.choose || p.variants.length > 1; const variantId = p.defaultVariantId; const localSrc = p.localImg ? assets + p.localImg.replace(/^assets\//, '') : ''; const originalImg = localSrc || p.thumbnail || (assets + 'images/casa-tapputi-logo.webp'); const img = originalImg.replace(/\/talabarteria\/zapato-([1-9])\.webp$/, (_, n) => '/talabarteria/ficha-0' + n + '.webp').replace(/\/images\/talabarteria\.webp$/, '/images/talabarteria/ficha-01.webp'); const dataImg = img; const latinName = (p._meta && p._meta.latin) || ''; const usageTag = (p._meta && p._meta.usage) || ''; let actionHtml; if (p.quoteOnly) { actionHtml = `<a href="${productoUrl(p.handle)}" class="btn btn-add-cart specimen-cta">Ver detalles</a>`; } else if (hasVariants) { actionHtml = `<a href="${productoUrl(p.handle)}" class="btn btn-add-cart specimen-cta">${p.choose || 'Ver opciones'}</a>`; } else if (!p.price || p.price <= 0) { actionHtml = `<a href="${productoUrl(p.handle)}" class="btn btn-add-cart specimen-cta">Ver detalles</a>`; } else { actionHtml = `<div class="catalog-cart-row">
      <div class="qty-stepper qty-stepper-sm">
        <button type="button" aria-label="Restar" onclick="stepperChange(this,-1)">−</button>
        <input type="number" class="catalog-qty" value="1" min="1" aria-label="Cantidad" readonly>
        <button type="button" aria-label="Sumar" onclick="stepperChange(this,1)">+</button>
      </div>
      <button class="btn btn-add-cart specimen-cta"
      data-product-id="${p.id}"
      onclick="addToCart(getProductData(this))">Agregar</button>
    </div>`; } return `
    <article class="specimen-card"
      data-cat="${p.cat}"
      data-product-id="${p.id}"
      ${variantId ? `data-variant-id="${variantId}"` : ''}
      data-product-name="${p.title}${p.unit ? ' · ' + p.unit : ''}"
      data-product-price="${p.price}"
      data-product-price-label="${p.priceLabel}"
      data-product-image="${dataImg}">
      ${latinName ? `<p class="specimen-latin">${latinName}</p>` : ''}
      <div class="specimen-line"></div>
      <h3><a href="${productoUrl(p.handle)}">${p.title}</a></h3>
      <div class="specimen-img-wrap">
        <a href="${productoUrl(p.handle)}" tabindex="-1" aria-hidden="true">
        <img src="${img}" alt="${p.title}" loading="lazy" decoding="async"
             onerror="this.onerror=null;this.src='${dataImg}'">
        </a>
      </div>
      <div class="specimen-tags">
        ${usageTag ? `<span class="specimen-usage">${usageTag}</span>` : ''}
      </div>
      <span class="specimen-price">${p.priceLabel}</span>
      ${p.description ? `<p class="specimen-desc">${p.description}</p>` : ''}
      ${actionHtml}
    </article>`; } async function renderShopGrid(containerId) { const grid = document.getElementById(containerId || 'shopGrid'); if (!grid) return; const hasSkeleton = grid.querySelector('.skeleton-specimen'); if (!hasSkeleton) { grid.innerHTML = '<div class="catalog-loading" style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--clay)">Cargando catálogo…</div>'; } const products = getFallbackCatalog();
const assets = assetPath(); const enriched = products.map(enrichProduct); enriched.sort((a, b) => { const order = ['esencias','corporal','facial','cocina','hogar','estilo','todos']; return order.indexOf(a.cat) - order.indexOf(b.cat); }); grid.innerHTML = enriched.map(p => renderShopCard(p, assets)).join(''); if (typeof window.initReveal === 'function') window.initReveal(grid);
  const remote = await fetchCatalog();
  const cards = new Map(Array.from(grid.querySelectorAll('.specimen-card'), card => [card.dataset.productId, card]));
  for (const p of remote.map(enrichProduct)) {
    const card = cards.get(p.id);
    if (!card || p.choose || p.quoteOnly) continue;
    if (p.single && p.defaultVariantId) card.dataset.variantId = p.defaultVariantId;
    else if (p.variants.length > 1) {
      const link = document.createElement('a');
      link.href = productoUrl(p.handle);
      link.className = 'btn btn-add-cart specimen-cta';
      link.textContent = 'Ver opciones';
      card.querySelector('.catalog-cart-row')?.replaceWith(link);
    }
  }
 } async function renderMarquee(containerSelector) { const inner = document.querySelector(containerSelector || '.marquee-inner'); if (!inner) return; const products = await fetchCatalog(); if (!products.length) { console.warn('Catálogo no disponible para el carrusel'); return; } const assets = assetPath(); const enriched = products.map(enrichProduct); function cardHTML(p, isFirstLoop, index) { const localSrc = p.localImg ? assets + p.localImg.replace(/^assets\//, '') : ''; const originalImg = localSrc || p.thumbnail || (assets + 'images/casa-tapputi-logo.webp'); const img = originalImg.replace(/\/talabarteria\/zapato-([1-9])\.webp$/, (_, n) => '/talabarteria/ficha-0' + n + '.webp').replace(/\/images\/talabarteria\.webp$/, '/images/talabarteria/ficha-01.webp'); const dataImg = img; const vid = p.defaultVariantId; const btnAttrs = ` data-product-id="${p.id}" data-variant-id="${vid}" data-product-name="${p.title}${p.unit ? ' · ' + p.unit : ''}" data-product-price="${p.price}" data-product-price-label="${p.priceLabel}" data-product-image="${dataImg}"`; const hasPrice = !p.choose && !p.quoteOnly && p.handle !== 'salsa-matcha' && p.price && p.price > 0; const btn = hasPrice ? `<button class="marquee-add" onclick="addToCart(getProductData(this));event.preventDefault();event.stopPropagation()" aria-label="Agregar al carrito">+</button>` : ''; const accessibilityAttrs = isFirstLoop ? '' : ' tabindex="-1"'; const isPriority = isFirstLoop && index < 4; const loadingAttr = isPriority ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'; return `<a href="${productoUrl(p.handle)}" class="marquee-card"${btnAttrs}${accessibilityAttrs}><img src="${img}" alt="${p.title}" ${loadingAttr} decoding="async" class="loaded"><span>${p.title}${btn}</span></a>`; } inner.innerHTML = enriched.map((p, idx) => cardHTML(p, true, idx)).join('') + enriched.map((p, idx) => cardHTML(p, false, idx)).join(''); if (typeof window.initReveal === 'function') { window.initReveal(inner); } inner.querySelectorAll('.marquee-card img').forEach(img => { if (img.complete) { img.classList.add('loaded'); } else { img.addEventListener('load', () => img.classList.add('loaded')); img.addEventListener('error', () => img.classList.add('loaded')); } }); } async function initCatalog() { const path = window.location.pathname; if (document.getElementById('shopGrid')) { await renderShopGrid('shopGrid'); } const marquee = document.querySelector('.marquee-inner'); const marqueeTrack = document.getElementById('home-catalog'); if (marquee && marqueeTrack && 'IntersectionObserver' in window) { const loadMarquee = () => { renderMarquee('.marquee-inner'); marqueeObserver.disconnect(); }; const marqueeObserver = new IntersectionObserver((entries) => { if (entries.some(entry => entry.isIntersecting)) loadMarquee(); }, { rootMargin: '500px 0px' }); marqueeObserver.observe(marqueeTrack); } else if (marquee) { await renderMarquee('.marquee-inner'); } } if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', initCatalog, { once: true }); } else { initCatalog(); }