const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const url = require('url');
const https = require('https');

const PORT = 3001;
const DB_PATH = path.join(__dirname, 'tickets.json');
const DISCOUNTS_PATH = path.join(__dirname, 'discounts.json');
const TOKEN_BYTES = 16;

// Supabase Postgres sync (Proyecto Barrera ca-central-1)
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

async function syncTicketToSupabase(ticketData) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return;
  try {
    const payload = {
      evento: ticketData.event || ticketData.evento || 'taller',
      token_hash: ticketData.token_hash,
      short_code: ticketData.short_code,
      nombre: ticketData.name || ticketData.nombre || '',
      apellido: ticketData.last_name || ticketData.apellido || '',
      whatsapp: ticketData.whatsapp || '',
      usado: !!ticketData.usado
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/tickets`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const txt = await res.text();
      console.warn('[supabase-sync] Error insertando ticket:', res.status, txt);
    } else {
      console.log('[supabase-sync] Ticket sincronizado en Supabase:', ticketData.short_code);
    }
  } catch (err) {
    console.warn('[supabase-sync] Fallo de red Supabase:', err.message);
  }
}

async function markTicketUsedInSupabase(tokenHash, usedAt) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/tickets?token_hash=eq.${encodeURIComponent(tokenHash)}`, {
      method: 'PATCH',
      headers: {
        'apikey': SUPABASE_SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        usado: true,
        usado_en: usedAt || new Date().toISOString()
      })
    });
    if (!res.ok) {
      const txt = await res.text();
      console.warn('[supabase-sync] Error actualizando ticket usado:', res.status, txt);
    }
  } catch (err) {
    console.warn('[supabase-sync] Fallo de red Supabase:', err.message);
  }
}

// MercadoPago — token en variable de entorno (nunca hardcodeado)
const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN || '';

/* Medusa corre en el mismo servidor. Se consulta por localhost: no hace falta
   salir a internet ni depender del DNS. La publishable key es publica (va en el
   navegador), asi que no es un secreto que este aqui. */
const MEDUSA_URL = process.env.MEDUSA_URL || 'http://localhost:9000';
const MEDUSA_PK = process.env.MEDUSA_PK ||
  'pk_377afadbf71f64f6027bdb8b13691017648b70f6270ff38e4d9d3961585d2c62';
const MEDUSA_PAYMENT_PROVIDER = 'pp_mercadopago_mercadopago';
const MEDUSA_PAYMENT_PROVIDER_MX = 'pp_mercadopago-mx_mercadopago-mx';

/* Deriva del carrito lo que NO se le puede creer al cliente: cuanto cobrar y
   contra que sesion de pago. Este endpoint es publico, asi que aceptar el monto
   del navegador significaba que cualquiera podia pagar lo que quisiera. */
async function datosDelCarrito(cartId, providerId) {
  const res = await fetch(MEDUSA_URL + '/store/carts/' + encodeURIComponent(cartId), {
    headers: { 'x-publishable-api-key': MEDUSA_PK },
  });
  if (!res.ok) throw new Error('Medusa respondio ' + res.status);
  const { cart } = await res.json();
  if (!cart) throw new Error('carrito no encontrado');

  const target = providerId || MEDUSA_PAYMENT_PROVIDER;
  const sesiones = ((cart.payment_collection || {}).payment_sessions || [])
    .filter(function (s) { return s.provider_id === target; })
    .sort(function (a, b) { return new Date(b.created_at) - new Date(a.created_at); });
  if (!sesiones.length) throw new Error('el carrito no tiene sesion de pago abierta');
  if (!cart.total || cart.total <= 0) throw new Error('el carrito no tiene importe');

  return { total: cart.total, sessionId: sesiones[0].id };
}
// Admin API key — la teclea el operador en admin.html / validar.html.
// NUNCA debe incrustarse en esas páginas: son públicas (GitHub Pages).
const ADMIN_API_KEY = process.env.ADMIN_API_KEY || '';

function requireAdmin(req) {
  const key = (req.headers['x-admin-key'] || '').trim();
  if (!ADMIN_API_KEY || !key) return false;
  // Comparación en tiempo constante: evita distinguir la clave por latencia.
  const a = Buffer.from(key);
  const b = Buffer.from(ADMIN_API_KEY);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* ── Límite de intentos ──────────────────────────────────────────────────────
   El código de boleto es de 4 dígitos y validarlo MARCA el boleto como usado.
   Sin límite, recorrer las 10 000 combinaciones quema todos los boletos de un
   evento en minutos. Ventana deslizante por IP con bloqueo progresivo; un
   acierto limpia el historial de fallos. En memoria: el servidor es un solo
   proceso, y si se reinicia el peor caso es olvidar bloqueos, no aplicarlos de más. */
const VENTANA_MS = 10 * 60 * 1000;
const MAX_FALLOS = 10;
const CASTIGOS_MS = [60e3, 5 * 60e3, 15 * 60e3, 60 * 60e3];
const buckets = new Map();

/* El dominio está detrás de Cloudflare y de un proxy local, así que
   socket.remoteAddress es la IP del proxy, no la del visitante: sin esto todo
   el tráfico caería en un solo bucket. Se prefiere CF-Connecting-IP, que
   Cloudflare fija y sobrescribe en cada petición; X-Forwarded-For queda como
   respaldo y sólo se toma el primer valor.

   OJO: estas cabeceras son falsificables si alguien alcanza el origen sin pasar
   por Cloudflare. Conviene que el origen sólo acepte tráfico de Cloudflare
   (firewall o Authenticated Origin Pulls) — anotado como pendiente. */
function clientIP(req) {
  const cf = (req.headers['cf-connecting-ip'] || '').trim();
  if (cf) return cf;
  const fwd = (req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || (req.socket && req.socket.remoteAddress) || 'desconocida';
}

function limiteAlcanzado(ip) {
  const b = buckets.get(ip);
  if (!b) return 0;
  const ahora = Date.now();
  if (b.bloqueadoHasta > ahora) return Math.ceil((b.bloqueadoHasta - ahora) / 1000);
  return 0;
}

function registrarFallo(ip) {
  const ahora = Date.now();
  const b = buckets.get(ip) || { fallos: [], castigos: 0, bloqueadoHasta: 0 };
  b.fallos = b.fallos.filter(t => ahora - t < VENTANA_MS);
  b.fallos.push(ahora);
  if (b.fallos.length >= MAX_FALLOS) {
    const castigo = CASTIGOS_MS[Math.min(b.castigos, CASTIGOS_MS.length - 1)];
    b.bloqueadoHasta = ahora + castigo;
    b.castigos += 1;
    b.fallos = [];
    console.warn(`[rate-limit] ${ip} bloqueada ${castigo / 1000}s (castigo #${b.castigos})`);
  }
  buckets.set(ip, b);
}

function registrarExito(ip) {
  const b = buckets.get(ip);
  if (b) { b.fallos = []; buckets.set(ip, b); }
}

// Purga periódica para que el Map no crezca sin límite.
setInterval(() => {
  const ahora = Date.now();
  for (const [ip, b] of buckets) {
    const inactiva = (!b.fallos.length || ahora - b.fallos[b.fallos.length - 1] > VENTANA_MS);
    if (inactiva && b.bloqueadoHasta < ahora) buckets.delete(ip);
  }
}, VENTANA_MS).unref();

function loadDB() {
  try { return JSON.parse(fs.readFileSync(DB_PATH, 'utf8')); } catch { return []; }
}

/* Código de 4 dígitos único entre los boletos VIGENTES (los ya canjeados
   pueden repetirlo sin causar ambigüedad). Se sortea con crypto, no con
   Math.random. Si el espacio se saturara, se avisa en vez de fallar en
   silencio: el canje por código detecta el duplicado y pide el QR. */
function generarShortCode(db) {
  const ocupados = new Set(db.filter(t => t && !t.usado).map(t => t.short_code));
  for (let i = 0; i < 200; i++) {
    const c = String(1000 + crypto.randomInt(9000));
    if (!ocupados.has(c)) return c;
  }
  console.warn('[short-code] espacio de 4 dígitos saturado; se emite uno repetido');
  return String(1000 + crypto.randomInt(9000));
}

function saveDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function loadDiscounts() {
  try { return JSON.parse(fs.readFileSync(DISCOUNTS_PATH, 'utf8')); } catch { return []; }
}

function saveDiscounts(discounts) {
  fs.writeFileSync(DISCOUNTS_PATH, JSON.stringify(discounts, null, 2), 'utf8');
}

function json(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': 'https://casatapputi.com.mx',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Key',
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try { resolve(JSON.parse(body)); } catch { resolve(null); }
    });
  });
}

function mpRequest(method, endpoint, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'api.mercadopago.com',
      path: endpoint,
      method: method,
      headers: {
        'Authorization': 'Bearer ' + MP_ACCESS_TOKEN,
        'Content-Type': 'application/json',
      }
    };
    const req = https.request(options, (res) => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        try { resolve(JSON.parse(raw)); } catch { resolve(null); }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

/* ── Autorización para emitir boletos ────────────────────────────────────────
   Emitir un boleto vale dinero, así que `generate` exige una de tres vías y
   ninguna la puede fabricar el visitante:

   A) El operador, con `X-Admin-Key` — emisión manual.
   B) Un cliente que ya pagó, comprobando el pago CONTRA MercadoPago.
   C) Un cupón de cortesía del 100%, comprobado CONTRA discounts.json.

   Lo que NO sirve como prueba de pago es el `status=approved` de la URL de
   retorno: lo teclea cualquiera. Antes bastaba con eso, y ni siquiera hacía
   falta — `generate` no pedía nada en absoluto.

   Si faltara `MP_ACCESS_TOKEN`, la vía B queda CERRADA (503), no abierta. */
function cupoDelPago(pago) {
  // Cuántos boletos ampara este pago. Sale del pago real, no del navegador:
  // así un `payment_id` legítimo no puede emitir boletos ilimitados.
  const items = (pago && pago.additional_info && pago.additional_info.items) || [];
  const total = items.reduce((n, it) => n + (parseInt(it.quantity, 10) || 0), 0);
  return total > 0 ? total : 1;
}

// Tope de boletos que puede emitir un mismo cupón de cortesía. Existe porque el
// cupón no dice a cuántas personas ampara: sin tope, un código de 100% filtrado
// emitiría boletos sin fin. 10 cubre de sobra el pack más grande (5).
const MAX_BOLETOS_POR_CORTESIA = 10;

// Antifraude de emisión (H-03): precios mínimos por external_reference de evento.
// Apagado si EVENTOS_PRECIO_MIN no está definido. Si está definido pero mal
// formado, falla cerrado (no se emiten boletos de evento) en vez de ignorarlo.
function cargarPreciosMinimosEvento() {
  const raw = String(process.env.EVENTOS_PRECIO_MIN || '').trim();
  if (!raw) return { configurado: false, precios: {} };
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { configurado: true, error: 'EVENTOS_PRECIO_MIN debe ser un objeto JSON' };
    }
    const precios = {};
    for (const [clave, valor] of Object.entries(parsed)) {
      const n = Number(valor);
      if (!Number.isFinite(n) || n <= 0) {
        return { configurado: true, error: 'EVENTOS_PRECIO_MIN tiene un precio inválido para ' + clave };
      }
      precios[String(clave)] = n;
    }
    return { configurado: true, precios };
  } catch (e) {
    return { configurado: true, error: 'EVENTOS_PRECIO_MIN no es JSON válido' };
  }
}
const PRECIOS_MIN_EVENTO = cargarPreciosMinimosEvento();

async function autorizarEmision(req, body, db) {
  if (requireAdmin(req)) return { ok: true, via: 'admin', paymentId: '', discountCode: '' };

  // Vía C: cortesía. El cupón de 100% se valida CONTRA discounts.json en el
  // servidor — ya no basta con que el navegador diga que lo aplicó. Los códigos
  // dejaron de ser públicos el 2026-08-07 (rotados y fuera del repo).
  const discountCode = String((body && body.discount_code) || '').toUpperCase().trim();
  if (discountCode) {
    const cupon = loadDiscounts().find(d => d.code === discountCode);
    if (!cupon) return { ok: false, code: 404, error: 'Código no válido' };
    if (!(cupon.type === 'percent' && cupon.value === 100)) {
      return { ok: false, code: 402, error: 'Ese código no cubre el total; completa el pago' };
    }
    const emitidosCortesia = db.filter(t => t.discount_code === discountCode).length;
    if (emitidosCortesia >= MAX_BOLETOS_POR_CORTESIA) {
      return { ok: false, code: 409, error: 'Este código de cortesía agotó sus boletos' };
    }
    return { ok: true, via: 'cortesia', paymentId: '', discountCode };
  }

  const paymentId = String((body && body.payment_id) || '').trim();
  if (!paymentId) {
    return { ok: false, code: 401, error: 'Se requiere payment_id de MercadoPago, código de cortesía o clave de administrador' };
  }
  if (!MP_ACCESS_TOKEN) {
    return { ok: false, code: 503, error: 'Verificacion de pagos no disponible; solicita tu boleto a Casa Tapputi' };
  }

  let pago;
  try {
    pago = await mpRequest('GET', '/v1/payments/' + encodeURIComponent(paymentId), null);
  } catch {
    return { ok: false, code: 502, error: 'No se pudo verificar el pago con MercadoPago' };
  }
  if (!pago || pago.status !== 'approved') {
    return { ok: false, code: 402, error: 'El pago no esta aprobado' };
  }

  // ── Antifraude de emisión (H-03) ───────────────────────────────────────────
  // Si EVENTOS_PRECIO_MIN está configurado, para emitir un boleto de evento el
  // pago real de MercadoPago debe referirse a un evento conocido, cubrir su
  // precio mínimo y corresponder al evento solicitado. Las compras de tienda
  // (external_reference que empieza con 'payses_') se validan por el webhook
  // de Medusa y quedan exentas de esta comprobación.
  const refPago = String(pago.external_reference || '');
  const esCompraTienda = refPago.indexOf('payses_') === 0;
  if (!esCompraTienda && PRECIOS_MIN_EVENTO.configurado) {
    if (PRECIOS_MIN_EVENTO.error) {
      console.error('[antifraude]', PRECIOS_MIN_EVENTO.error);
      return { ok: false, code: 503, error: 'Configuración de precios de eventos inválida' };
    }
    const minimo = PRECIOS_MIN_EVENTO.precios[refPago];
    if (minimo == null) {
      return { ok: false, code: 402, error: 'El pago no corresponde a un evento válido' };
    }
    const montoPagado = Number(pago.transaction_amount || 0);
    if (!Number.isFinite(montoPagado) || montoPagado < minimo) {
      return { ok: false, code: 402, error: 'El pago no cubre el precio del boleto' };
    }
    const eventoPedido = String((body && body.event) || '').trim();
    if (!eventoPedido) {
      return { ok: false, code: 402, error: 'Falta indicar el evento del boleto' };
    }
    if (eventoPedido !== refPago) {
      return { ok: false, code: 402, error: 'El pago no corresponde al evento solicitado' };
    }
  }

  const emitidos = db.filter(t => t.payment_id === paymentId).length;
  if (emitidos >= cupoDelPago(pago)) {
    return { ok: false, code: 409, error: 'Este pago ya tiene todos sus boletos emitidos' };
  }
  return { ok: true, via: 'mercadopago', paymentId, discountCode: '' };
}

const server = http.createServer(async (req, res) => {
 try {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': 'https://casatapputi.com.mx',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Key',
    });
    return res.end();
  }

  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  // POST /tickets/create-preference
  if (req.method === 'POST' && pathname === '/tickets/create-preference') {
    const body = await parseBody(req);
    if (!body || !body.amount || !body.quantity) {
      return json(res, 400, { error: 'amount and quantity required' });
    }
    // Validación de tipos: montos y cantidades deben ser números positivos y
    // 'attendees', si viene, un arreglo. Evita que un cuerpo malformado
    // (string donde se espera número/lista) rompa el manejo de la petición.
    const montoPedido = Number(body.amount);
    const cantPedida = parseInt(body.quantity, 10);
    if (!Number.isFinite(montoPedido) || montoPedido <= 0 ||
        !Number.isInteger(cantPedida) || cantPedida <= 0) {
      return json(res, 400, { error: 'amount y quantity deben ser números positivos' });
    }
    if (body.attendees != null && !Array.isArray(body.attendees)) {
      return json(res, 400, { error: 'attendees debe ser una lista' });
    }

    // Título del cobro. La tienda manda el suyo; los talleres y eventos
    // siguen construyendo el de boletos con los nombres de los asistentes.
    let title = String(body.title || '').trim();
    if (!title) {
      title = 'Florecer 5ª Edición — ' + cantPedida + ' boleto(s)';
      if (body.attendees && body.attendees.length > 0) {
        const names = body.attendees.map(a => (a && a.name) || '').join(', ');
        title += ' — ' + names;
      }
    }

    /* A dónde vuelve el comprador tras pagar. Antes estaba fijo en la página de
       florecer-5, así que quien pagaba un taller aterrizaba en el evento
       equivocado y sus boletos nunca se emitían (los datos del taller quedaban
       en el sessionStorage de OTRA página).
       Sólo se acepta una URL del propio sitio: si no, esto sería un redirect
       abierto y MercadoPago mandaría a los compradores a donde pidiera quien
       llamara al endpoint. */
    const BASE_SITIO = 'https://casatapputi.com.mx/';
    const pedida = String(body.return_url || '');
    const destino = pedida.startsWith(BASE_SITIO)
      ? pedida.split('?')[0]
      : BASE_SITIO + 'eventos/florecer-5/';

    /* Compras de la tienda: el monto y la referencia los pone Medusa a partir
       del cart_id, no el navegador. Si el cliente manda otro cart_id, pagara el
       total de ESE carrito y sera ese el que se cierre como orden: sigue siendo
       coherente. Boletos de talleres y eventos conservan el camino de siempre. */
    let extRef = String(body.external_reference || body.event || 'florecer-5');
    let monto = montoPedido;
    if (body.cart_id) {
      try {
        const datos = await datosDelCarrito(String(body.cart_id));
        monto = datos.total;
        extRef = datos.sessionId;
      } catch (e) {
        console.error('create-preference: carrito invalido:', e.message);
        return json(res, 400, { error: 'No se pudo confirmar tu carrito. Recárgalo e intenta de nuevo.' });
      }
    } else if (extRef.indexOf('payses_') === 0) {
      // El prefijo payses_ está reservado para payment sessions de Medusa, que
      // eximen del antifraude de eventos. No se acepta desde el navegador.
      return json(res, 400, { error: 'external_reference no válido' });
    }

    const pref = {
      items: [{
        title: title,
        quantity: 1,
        unit_price: monto,
        currency_id: 'MXN',
      }],
      back_urls: {
        success: destino + '?status=approved',
        failure: destino + '?status=rejected',
        pending: destino + '?status=pending',
      },
      auto_return: 'approved',
      external_reference: extRef,
    };

    // Las compras de la tienda mandan como external_reference una payment session
    // de Medusa (payses_...). Para esas, MercadoPago debe notificar al webhook
    // nativo de Medusa: es el que cierra el carrito como orden. La URL se fija
    // aqui, no se acepta del cliente: este endpoint es publico.
    // Los boletos de talleres y eventos no pasan por Medusa y no la llevan.
    if (extRef.startsWith('payses_')) {
      pref.notification_url = 'https://medusa.casatapputi.com.mx/hooks/payment/mercadopago_mercadopago';
    }

    /* Politica de meses sin intereses (decision del 2026-08-08): 3 MSI solo a
       partir de $40,000 MXN, con el negocio absorbiendo la comision.
       MercadoPago cobra 4.69% extra sobre el 3.50% de tarjeta por ofrecer hasta
       3 MSI: 8.19% en total. Checkout Pro los ofrecia solos en CUALQUIER monto,
       asi que cada venta a meses pagaba esa comision sin que nadie lo decidiera.
       Por debajo del umbral se cobra a un solo pago. */
    pref.payment_methods = {
      installments: monto >= 40000 ? 3 : 1,
    };

    try {
      const preference = await mpRequest('POST', '/checkout/preferences', pref);

      if (preference && preference.init_point) {
        return json(res, 200, { checkout_url: preference.init_point, preference_id: preference.id });
      } else {
        console.error('MP preference error:', JSON.stringify(preference));
        return json(res, 500, { error: 'No se pudo crear la preferencia de pago' });
      }
    } catch(e) {
      console.error('MP create-preference error:', e);
      return json(res, 500, { error: 'Error al conectar con MercadoPago' });
    }
  }

  // POST /tickets/create-oxxo-spei — pago asíncrono OXXO (cupón) o SPEI (CLABE)
  // vía Payment API de MercadoPago. A diferencia de /create-preference (Checkout
  // Pro, tarjeta), aquí NO hay checkout_url: se devuelve el ticket_url (OXXO) o
  // los datos de la CLABE (SPEI). El monto y la referencia salen del carrito en
  // Medusa (provider mercadopago-mx), nunca del navegador — mismo criterio que
  // el pago con tarjeta.
  if (req.method === 'POST' && pathname === '/tickets/create-oxxo-spei') {
    const body = await parseBody(req);
    const method = String((body && body.payment_method) || '').toLowerCase();
    if (!body || !body.cart_id || (method !== 'oxxo' && method !== 'spei')) {
      return json(res, 400, { error: 'cart_id and payment_method (oxxo|spei) required' });
    }

    const email = String((body && body.email) || '').trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json(res, 400, { error: 'email required' });
    }

    let datos;
    try {
      datos = await datosDelCarrito(String(body.cart_id), MEDUSA_PAYMENT_PROVIDER_MX);
    } catch (e) {
      console.error('create-oxxo-spei: carrito invalido:', e.message);
      return json(res, 400, { error: 'No se pudo confirmar tu carrito. Recárgalo e intenta de nuevo.' });
    }

    const title = String(body.title || '').trim() ||
      'Casa Tapputi — ' + (method === 'oxxo' ? 'OXXO' : 'SPEI');

    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + 7);

    const paymentBody = {
      transaction_amount: datos.total,
      description: title,
      payment_method_id: method,
      external_reference: datos.sessionId,
      payer: { email: email },
      date_of_expiration: expirationDate.toISOString(),
      notification_url: 'https://medusa.casatapputi.com.mx/hooks/payment/mercadopago-mx_mercadopago-mx',
    };

    try {
      const payment = await mpRequest('POST', '/v1/payments', paymentBody);

      if (payment && payment.id) {
        const poi = payment.point_of_interaction || {};
        const txData = poi.transaction_data || {};
        const txDetails = payment.transaction_details || {};
        return json(res, 200, {
          payment_id: payment.id,
          status: payment.status || 'pending',
          payment_method: method,
          ticket_url: txData.ticket_url || txDetails.ticket_url || null,
          clabe: txDetails.payment_method_reference_id || null,
          external_resource_url: txDetails.external_resource_url || null,
          bank_info: txDetails.bank_info || null,
          date_of_expiration: payment.date_of_expiration || expirationDate.toISOString(),
        });
      } else {
        console.error('MP create-oxxo-spei error:', JSON.stringify(payment));
        return json(res, 500, { error: 'No se pudo crear el pago OXXO/SPEI' });
      }
    } catch (e) {
      console.error('MP create-oxxo-spei error:', e);
      return json(res, 500, { error: 'Error al conectar con MercadoPago' });
    }
  }

  // GET /tickets/all — admin endpoint (requiere X-Admin-Key)
  if (req.method === 'GET' && pathname === '/tickets/all') {
    {
      // El bloqueo pesa sobre quien NO se autentica; una clave válida nunca
      // queda atrapada por los intentos fallidos de un tercero en la misma IP.
      const ip = clientIP(req);
      if (!requireAdmin(req)) {
        const espera = limiteAlcanzado(ip);
        if (espera) {
          res.setHeader('Retry-After', String(espera));
          return json(res, 429, { error: 'Demasiados intentos. Espera un momento.', retry_after: espera });
        }
        registrarFallo(ip);
        return json(res, 401, { error: 'No autorizado' });
      }
      registrarExito(ip);
    }
    const db = loadDB();
    const safe = db.map(t => ({
      id: t.id,
      order_id: t.order_id,
      name: t.name || '',
      last_name: t.last_name || '',
      whatsapp: t.whatsapp || '',
      short_code: t.short_code || '',
      usado: t.usado,
      creado_en: t.creado_en,
      usado_en: t.usado_en || null,
    }));
    return json(res, 200, safe);
  }

  // POST /tickets/verify-code/:code — canjear por código de 4 dígitos.
  // Operación DESTRUCTIVA (marca el boleto usado): exige clave de staff y
  // está sujeta al límite de intentos.
  const codeMatch = pathname.match(/^\/tickets\/verify-code\/(\d{4})$/);
  if (req.method === 'POST' && codeMatch) {
    const ip = clientIP(req);
    // El bloqueo pesa sobre quien NO se autentica. Si se evaluara antes de la
    // clave, un atacante en la misma IP saliente que el staff (misma red del
    // recinto) dejaría al staff sin poder validar en plena puerta.
    if (!requireAdmin(req)) {
      const espera = limiteAlcanzado(ip);
      if (espera) {
        res.setHeader('Retry-After', String(espera));
        return json(res, 429, { error: 'Demasiados intentos. Espera un momento.', retry_after: espera });
      }
      registrarFallo(ip);
      return json(res, 401, { error: 'No autorizado' });
    }
    registrarExito(ip);

    const shortCode = codeMatch[1];
    const db = loadDB();

    // Sólo compiten los boletos vigentes: un código reutilizado por uno ya
    // canjeado no debe estorbar.
    const candidatos = db.filter(t => t.short_code === shortCode && !t.usado);

    if (candidatos.length === 0) {
      const yaUsado = db.find(t => t.short_code === shortCode && t.usado);
      registrarFallo(ip);
      if (yaUsado) return json(res, 409, { error: 'Este ticket ya fue usado', usado_en: yaUsado.usado_en });
      return json(res, 404, { error: 'Código no encontrado' });
    }

    // Códigos históricos generados sin garantía de unicidad: canjear "el
    // primero que coincida" podría consumir el boleto de otra persona.
    if (candidatos.length > 1) {
      res.setHeader('X-Motivo', 'codigo-duplicado');
      return json(res, 409, {
        error: 'Hay más de un boleto vigente con ese código. Escanea el QR para validar el correcto.',
        duplicados: candidatos.length,
      });
    }

    const ticket = candidatos[0];
    ticket.usado = true;
    ticket.usado_en = new Date().toISOString();
    saveDB(db);
    markTicketUsedInSupabase(ticket.token_hash, ticket.usado_en);
    registrarExito(ip);
    return json(res, 200, { valido: true, usado: true, usado_en: ticket.usado_en, name: ticket.name || '', last_name: ticket.last_name || '' });
  }

  // GET /tickets/stats (requiere X-Admin-Key)
  if (req.method === 'GET' && pathname === '/tickets/stats') {
    {
      // El bloqueo pesa sobre quien NO se autentica; una clave válida nunca
      // queda atrapada por los intentos fallidos de un tercero en la misma IP.
      const ip = clientIP(req);
      if (!requireAdmin(req)) {
        const espera = limiteAlcanzado(ip);
        if (espera) {
          res.setHeader('Retry-After', String(espera));
          return json(res, 429, { error: 'Demasiados intentos. Espera un momento.', retry_after: espera });
        }
        registrarFallo(ip);
        return json(res, 401, { error: 'No autorizado' });
      }
      registrarExito(ip);
    }
    const db = loadDB();
    const total = db.length;
    const usados = db.filter(t => t.usado).length;
    return json(res, 200, { total, usados });
  }

  // POST /tickets/validate-discount
  if (req.method === 'POST' && pathname === '/tickets/validate-discount') {
    // Límite por IP: un código inválido cuenta como fallo; probar la lista a
    // ciegas (enumeración) bloquea la IP tras MAX_FALLOS. Un código válido
    // limpia el historial, así que un comprador legítimo nunca queda atrapado.
    const ip = clientIP(req);
    const espera = limiteAlcanzado(ip);
    if (espera) {
      res.setHeader('Retry-After', String(espera));
      return json(res, 429, { error: 'Demasiados intentos. Espera un momento.', retry_after: espera });
    }
    const body = await parseBody(req);
    // El código DEBE ser texto. Antes, un valor numérico ({"code":123}) hacía
    // estallar body.code.toUpperCase() con una excepción no capturada que
    // tumbaba el servidor entero sin necesidad de clave (DoS de 1 petición).
    if (!body || typeof body.code !== 'string' || !body.code.trim()) {
      return json(res, 400, { error: 'code required' });
    }
    const code = body.code.toUpperCase().trim();
    const discounts = loadDiscounts();
    const discount = discounts.find(d => d.code === code);
    if (!discount) { registrarFallo(ip); return json(res, 404, { error: 'Código no válido' }); }
    if (discount.used) return json(res, 409, { error: 'Este código ya fue usado', usado_en: discount.usado_en });
    registrarExito(ip);
    // No marcar como usado todavía — se marca al completar la compra
    return json(res, 200, {
      valid: true,
      type: discount.type,
      value: discount.value,
      desc: discount.desc
    });
  }

  // POST /tickets/apply-discount — marcar código como usado tras compra exitosa
  if (req.method === 'POST' && pathname === '/tickets/apply-discount') {
    // Mismo límite por IP que validate-discount: frena el abuso de "quemar"
    // códigos en masa. NOTA (pendiente de rediseño, ver informe H-04): este
    // endpoint sigue sin exigir prueba de pago; lo correcto es marcar el código
    // como usado SÓLO dentro de la emisión autorizada (autorizarEmision), no en
    // una llamada suelta del navegador. El límite reduce el daño mientras tanto.
    const ip = clientIP(req);
    const espera = limiteAlcanzado(ip);
    if (espera) {
      res.setHeader('Retry-After', String(espera));
      return json(res, 429, { error: 'Demasiados intentos. Espera un momento.', retry_after: espera });
    }
    const body = await parseBody(req);
    if (!body || typeof body.code !== 'string' || !body.code.trim()) {
      return json(res, 400, { error: 'code required' });
    }
    const code = body.code.toUpperCase().trim();
    const discounts = loadDiscounts();
    const discount = discounts.find(d => d.code === code);
    if (!discount) { registrarFallo(ip); return json(res, 404, { error: 'Código no encontrado' }); }
    if (discount.used) return json(res, 409, { error: 'Este código ya fue usado', usado_en: discount.usado_en });
    registrarExito(ip);
    discount.used = true;
    discount.usado_en = new Date().toISOString();
    saveDiscounts(discounts);
    return json(res, 200, { applied: true, code: discount.code });
  }

  // GET /tickets/discounts — admin endpoint (requiere X-Admin-Key)
  if (req.method === 'GET' && pathname === '/tickets/discounts') {
    {
      // El bloqueo pesa sobre quien NO se autentica; una clave válida nunca
      // queda atrapada por los intentos fallidos de un tercero en la misma IP.
      const ip = clientIP(req);
      if (!requireAdmin(req)) {
        const espera = limiteAlcanzado(ip);
        if (espera) {
          res.setHeader('Retry-After', String(espera));
          return json(res, 429, { error: 'Demasiados intentos. Espera un momento.', retry_after: espera });
        }
        registrarFallo(ip);
        return json(res, 401, { error: 'No autorizado' });
      }
      registrarExito(ip);
    }
    const discounts = loadDiscounts();
    // Agrupar por tipo de descuento para mejor visibilidad
    const summary = {
      total: discounts.length,
      usados: discounts.filter(d => d.used).length,
      disponibles: discounts.filter(d => !d.used).length,
      codigos: discounts.map(d => ({
        code: d.code,
        type: d.type,
        value: d.value,
        desc: d.desc,
        used: d.used,
        usado_en: d.usado_en || null
      }))
    };
    return json(res, 200, summary);
  }

  // POST /tickets/generate
  if (req.method === 'POST' && pathname === '/tickets/generate') {
    const body = await parseBody(req);
    if (!body || !body.order_id) {
      return json(res, 400, { error: 'order_id required' });
    }
    const db = loadDB();
    const auth = await autorizarEmision(req, body, db);
    if (!auth.ok) {
      return json(res, auth.code, { error: auth.error });
    }
    const rawToken = crypto.randomBytes(TOKEN_BYTES).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    // Short code: 4 dígitos para ingreso manual si el QR no escanea.
    // Debe ser único ENTRE LOS VIGENTES: antes se sorteaba sin comprobar nada y,
    // por la paradoja del cumpleaños, con ~118 boletos ya había 50% de colisión
    // en 9 000 valores — y el canje consumía "el primero que coincidiera".
    const shortCode = generarShortCode(db);
    const newTicket = {
      id: db.length + 1,
      order_id: body.order_id,
      // Pago que ampara el boleto (vacío si lo emitió el operador). Es lo que
      // permite contar cuántos boletos lleva emitidos un mismo pago.
      payment_id: auth.paymentId,
      discount_code: auth.discountCode,
      emitido_por: auth.via,
      event: body.event || body.title || 'taller',
      email: body.email || '',
      name: body.name || '',
      last_name: body.last_name || '',
      whatsapp: body.whatsapp || '',
      token_hash: tokenHash,
      // El token crudo NO se persiste: se entrega una sola vez en la respuesta.
      // Guardarlo junto al hash anulaba el propósito del hash — quien leyera
      // tickets.json obtenía todos los boletos válidos. Consecuencia asumida:
      // un token perdido no se puede recuperar, sólo reemitir.
      short_code: shortCode,
      usado: false,
      creado_en: new Date().toISOString(),
    };
    db.push(newTicket);
    saveDB(db);
    syncTicketToSupabase(newTicket);
    return json(res, 200, { ticket_id: db.length, token: rawToken, short_code: shortCode });
  }

  // GET /tickets/verify/:token
  const verifyMatch = pathname.match(/^\/tickets\/verify\/([a-f0-9]+)$/);
  if (req.method === 'GET' && verifyMatch) {
    const rawToken = verifyMatch[1];
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const db = loadDB();
    const ticket = db.find(t => t.token_hash === tokenHash);
    if (!ticket) return json(res, 404, { error: 'Token no encontrado' });
    return json(res, 200, {
      valido: true,
      usado: ticket.usado,
      order_id: ticket.order_id,
      creado_en: ticket.creado_en,
      usado_en: ticket.usado_en || null,
      name: ticket.name || '',
      last_name: ticket.last_name || '',
      short_code: ticket.short_code || '',
    });
  }

  // POST /tickets/use/:token
  const useMatch = pathname.match(/^\/tickets\/use\/([a-f0-9]+)$/);
  if (req.method === 'POST' && useMatch) {
    const rawToken = useMatch[1];
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const db = loadDB();
    const ticket = db.find(t => t.token_hash === tokenHash);
    if (!ticket) return json(res, 404, { error: 'Token no encontrado' });
    if (ticket.usado) return json(res, 409, { error: 'Este ticket ya fue usado', usado_en: ticket.usado_en });
    ticket.usado = true;
    ticket.usado_en = new Date().toISOString();
    saveDB(db);
    markTicketUsedInSupabase(ticket.token_hash, ticket.usado_en);
    return json(res, 200, { valido: true, usado: true, usado_en: ticket.usado_en });
  }

  json(res, 404, { error: 'Not found' });
 } catch (e) {
    // Red de seguridad: cualquier error no previsto en el manejo de una
    // petición se responde como 500 en vez de derribar el proceso. El error
    // queda en el log para diagnóstico.
    console.error('[handler] error no controlado:', e && e.stack ? e.stack : e);
    try { json(res, 500, { error: 'Error interno del servidor' }); } catch (_) {}
 }
});

// Defensa en profundidad: si algo se escapa del try/catch anterior (p.ej. en un
// callback asíncrono), se registra sin matar el servicio. systemd lo reinicia
// igualmente si el proceso llegara a salir.
process.on('uncaughtException', (e) => {
  console.error('[uncaughtException]', e && e.stack ? e.stack : e);
});
process.on('unhandledRejection', (e) => {
  console.error('[unhandledRejection]', e && e.stack ? e.stack : e);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Tickets API running on port ${PORT}`);
  if (!MP_ACCESS_TOKEN) console.error('FATAL: MP_ACCESS_TOKEN no configurado — MercadoPago no funcionara');
  if (!ADMIN_API_KEY) console.error('FATAL: ADMIN_API_KEY no configurado — /tickets/all rechazara todo');
  if (MP_ACCESS_TOKEN && ADMIN_API_KEY) console.log('MP_ACCESS_TOKEN + ADMIN_API_KEY configurados');
});
