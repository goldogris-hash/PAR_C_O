// =========================================================================
// 1. CONFIGURACIÓN DE SUPABASE
// =========================================================================
const SUPABASE_URL = 'https://zajkjffzopvbhubprico.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_C9f5B8ZJoDsW_ZvmWPLyQA_xGWAGLUj';
const WHATSAPP_NUMBER = '527443146913';
const ADMIN_PIN = '1234'; // Cambia este PIN si deseas

let supabaseClient = null;
if (SUPABASE_URL.startsWith('https://') && !SUPABASE_ANON_KEY.includes('PEGA_AQUI')) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// =========================================================================
// 2. DATOS DE RESPALDO (Se muestran mientras conectas la key o si está vacío)
// =========================================================================
const DEMO_PRODUCTS = [
  {
    id: 'demo-1',
    nombre: 'Air Jordan 1 Retro High OG "Lost & Found"',
    marca: 'Jordan',
    categoria: 'premium',
    precio: 4850,
    precio_anterior: 5600,
    stock: 3,
    tallas: '26, 26.5, 27, 28',
    descripcion: 'Acabado vintage craquelado en piel premium con caja especial de colección.',
    imagen_url: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'demo-2',
    nombre: 'Nike Dunk Low "Panda" Edición Clásica',
    marca: 'Nike',
    categoria: 'estandar',
    precio: 2390,
    precio_anterior: null,
    stock: 8,
    tallas: '24, 25, 26, 27, 28',
    descripcion: 'El básico indispensable en contraste blanco y negro. Comodidad versátil.',
    imagen_url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'demo-3',
    nombre: 'New Balance 550 "White Green"',
    marca: 'New Balance',
    categoria: 'ofertas',
    precio: 2150,
    precio_anterior: 2890,
    stock: 4,
    tallas: '25.5, 26, 27',
    descripcion: 'Estética retro-basketball de los años 80 con piel perforada de alta durabilidad.',
    imagen_url: 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'demo-4',
    nombre: 'Adidas Samba OG "Cloud White"',
    marca: 'Adidas',
    categoria: 'premium',
    precio: 2790,
    precio_anterior: null,
    stock: 5,
    tallas: '24, 25, 26, 27.5',
    descripcion: 'Puntera en T de gamuza suave y suela de goma color caramelo.',
    imagen_url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'demo-5',
    nombre: 'Nike Air Force 1 \'07 Triple White',
    marca: 'Nike',
    categoria: 'estandar',
    precio: 2290,
    precio_anterior: null,
    stock: 12,
    tallas: '25, 26, 27, 28, 29',
    descripcion: 'Silueta icónica con amortiguación Nike Air encapsulada.',
    imagen_url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'demo-6',
    nombre: 'Yeezy Boost 350 V2 "Bone"',
    marca: 'Adidas',
    categoria: 'ofertas',
    precio: 3400,
    precio_anterior: 4500,
    stock: 2,
    tallas: '26.5, 27.5',
    descripcion: 'Tejido Primeknit translúcido con mediasuela Boost de retorno de energía.',
    imagen_url: 'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?auto=format&fit=crop&w=800&q=80'
  }
];

// Productos "No existentes / Próximos Drops" para el carrusel conceptual
const UPCOMING_DROPS = [
  {
    nombre: 'Travis Scott x Air Jordan 1 Low "Velvet Brown"',
    fecha: 'Próximo Drop • Bajo Pedido',
    img: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80'
  },
  {
    nombre: 'Nike SB Dunk Low "Jarritos" Edición Archivo',
    fecha: 'Agotado • Solicitar Búsqueda',
    img: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80'
  },
  {
    nombre: 'New Balance 9060 "Sea Salt"',
    fecha: 'En Tránsito • Reserva VIP',
    img: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=80'
  },
  {
    nombre: 'Off-White x Nike Air Presto "The Ten"',
    fecha: 'Pieza de Colección • Por Encargo',
    img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'
  }
];

let allProducts = [];
let cart = JSON.parse(localStorage.getItem('atelier_cart')) || [];
let selectedSize = '';
let activeModalProduct = null;

// =========================================================================
// 3. INICIALIZACIÓN Y ANIMACIONES DE SCROLL / TEMA
// =========================================================================
document.addEventListener('DOMContentLoaded', async () => {
  lucide.createIcons();
  initScrollReveal();
  initTheme();
  initMenuDrawer();
  renderUpcomingCarousel();
  await loadProducts();
  updateCartUI();

  document.getElementById('search-input').addEventListener('input', applyFilters);
  document.getElementById('search-input-mobile').addEventListener('input', applyFilters);
  document.getElementById('filter-category').addEventListener('change', applyFilters);
  document.getElementById('filter-brand').addEventListener('change', applyFilters);
  document.getElementById('admin-form').addEventListener('submit', handleCreateProduct);
});

function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function initTheme() {
  const html = document.documentElement;
  const saved = localStorage.getItem('atelier_theme') || 'light';
  html.classList.toggle('dark', saved === 'dark');
  html.classList.toggle('light', saved === 'light');

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const wave = document.getElementById('theme-wave');
    wave.classList.remove('theme-animating');
    void wave.offsetWidth;
    wave.classList.add('theme-animating');

    const isDark = html.classList.contains('dark');
    html.classList.toggle('dark', !isDark);
    html.classList.toggle('light', isDark);
    localStorage.setItem('atelier_theme', !isDark ? 'dark' : 'light');
  });
}

function initMenuDrawer() {
  const menu = document.getElementById('side-menu');
  const backdrop = document.getElementById('side-menu-backdrop');

  document.getElementById('menu-btn').addEventListener('click', () => {
    backdrop.classList.remove('hidden');
    setTimeout(() => backdrop.classList.remove('opacity-0'), 10);
    menu.classList.remove('-translate-x-full');
  });

  const close = () => {
    backdrop.classList.add('opacity-0');
    menu.classList.add('-translate-x-full');
    setTimeout(() => backdrop.classList.add('hidden'), 300);
  };

  document.getElementById('close-menu-btn').addEventListener('click', close);
  backdrop.addEventListener('click', close);
  window.closeMenu = close;
}

// =========================================================================
// 4. CARGA DE DATOS Y UBICACIÓN VARIADA (SHUFFLE)
// =========================================================================
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

async function loadProducts() {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('tenis')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      allProducts = shuffleArray(data);
    } else {
      allProducts = shuffleArray(DEMO_PRODUCTS);
    }
  } else {
    allProducts = shuffleArray(DEMO_PRODUCTS);
  }

  populateBrandFilter();
  renderHeroCarousel();
  applyFilters();
  renderAdminPanel();
}

function shuffleCatalog() {
  allProducts = shuffleArray(allProducts);
  applyFilters();
  showToast('Exhibición reordenada dinámicamente');
}

function populateBrandFilter() {
  const select = document.getElementById('filter-brand');
  const brands = [...new Set(allProducts.map(p => p.marca))];
  select.innerHTML = '<option value="all">Todas las Marcas</option>';
  brands.forEach(b => {
    select.innerHTML += `<option value="${b}">${b}</option>`;
  });
}

// =========================================================================
// 5. RENDERIZADO DE CARRUSELES Y ZONAS (PREMIUM, OFERTAS, ESTÁNDAR)
// =========================================================================
function renderHeroCarousel() {
  const container = document.getElementById('hero-carousel');
  if (!allProducts.length) return;
  let index = 0;

  const updateSlide = () => {
    const p = allProducts[index % allProducts.length];
    container.innerHTML = `
      <div class="w-full h-full relative group cursor-pointer" onclick="openProductModal('${p.id}')">
        <img src="${p.imagen_url}" alt="${p.nombre}" class="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
          <span class="text-[11px] uppercase tracking-widest text-gold font-bold">${p.marca} • ${p.categoria}</span>
          <h3 class="font-serif text-2xl sm:text-3xl mt-1">${p.nombre}</h3>
          <div class="flex items-center justify-between mt-3">
            <span class="text-xl font-bold">$${Number(p.precio).toLocaleString('es-MX')} MXN</span>
            <span class="text-xs underline">Ver detalles →</span>
          </div>
        </div>
      </div>
    `;
    index++;
  };

  updateSlide();
  setInterval(updateSlide, 4500);
}

function applyFilters() {
  const query = (document.getElementById('search-input').value || document.getElementById('search-input-mobile').value).toLowerCase();
  const cat = document.getElementById('filter-category').value;
  const brand = document.getElementById('filter-brand').value;

  const filtered = allProducts.filter(p => {
    const matchText = p.nombre.toLowerCase().includes(query) || p.marca.toLowerCase().includes(query);
    const matchCat = cat === 'all' || p.categoria === cat;
    const matchBrand = brand === 'all' || p.marca === brand;
    return matchText && matchCat && matchBrand;
  });

  renderZone('premium', filtered.filter(p => p.categoria === 'premium'));
  renderZone('ofertas', filtered.filter(p => p.categoria === 'ofertas'));
  renderZone('estandar', filtered.filter(p => p.categoria === 'estandar'));
  lucide.createIcons();
}

function createCardHTML(p, isCarousel = false) {
  const badgeColor = p.categoria === 'premium' ? 'bg-gold text-black' :
                     p.categoria === 'ofertas' ? 'bg-emerald-600 text-white' : 'bg-zinc-900 text-white dark:bg-zinc-200 dark:text-black';

  const aspectClass = (p.nombre.length % 2 === 0 && !isCarousel) ? 'aspect-[4/4.3]' : 'aspect-square';

  return `
    <article class="sneaker-card ${isCarousel ? 'min-w-[270px] sm:min-w-[300px]' : ''} bg-white dark:bg-zinc-900/90 rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800 flex flex-col justify-between group cursor-pointer"
             onclick="openProductModal('${p.id}')">
      <div>
        <div class="relative ${aspectClass} bg-zinc-100 dark:bg-zinc-800/70 overflow-hidden">
          <img src="${p.imagen_url}" alt="${p.nombre}" loading="lazy" class="w-full h-full object-cover" />
          <span class="absolute top-3 left-3 text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full font-bold ${badgeColor}">
            ${p.categoria}
          </span>
          ${p.stock <= 2 ? `<span class="absolute bottom-3 left-3 text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-md font-semibold">¡Últimos ${p.stock}!</span>` : ''}
        </div>
        <div class="p-4">
          <p class="text-[11px] uppercase tracking-wider text-zinc-400">${p.marca}</p>
          <h4 class="font-medium text-base mt-0.5 line-clamp-1 group-hover:text-gold transition-colors">${p.nombre}</h4>
        </div>
      </div>

      <div class="px-4 pb-4 flex items-center justify-between">
        <div>
          <span class="font-bold text-lg">$${Number(p.precio).toLocaleString('es-MX')}</span>
          ${p.precio_anterior ? `<span class="text-xs text-zinc-400 line-through ml-1.5">$${Number(p.precio_anterior).toLocaleString('es-MX')}</span>` : ''}
        </div>
        <button onclick="event.stopPropagation(); quickAddToCart('${p.id}', this)"
                class="p-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-gold hover:text-black transition-colors" title="Agregar rápido">
          <i data-lucide="plus" class="w-4 h-4"></i>
        </button>
      </div>
    </article>
  `;
}

function renderZone(zoneName, items) {
  const section = document.getElementById(`sec-${zoneName}`);
  const carousel = document.getElementById(`carousel-${zoneName}`);
  const grid = document.getElementById(`grid-${zoneName}`);

  if (items.length === 0) {
    section.classList.add('hidden');
    return;
  }
  section.classList.remove('hidden');

  carousel.innerHTML = shuffleArray(items).map(p => createCardHTML(p, true)).join('');
  grid.innerHTML = items.map(p => createCardHTML(p, false)).join('');
}

function renderUpcomingCarousel() {
  const container = document.getElementById('carousel-upcoming');
  container.innerHTML = UPCOMING_DROPS.map(item => `
    <div class="min-w-[290px] sm:min-w-[330px] rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 group">
      <div class="aspect-[4/3] overflow-hidden relative">
        <img src="${item.img}" alt="${item.nombre}" class="w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-700" />
        <span class="absolute top-3 left-3 text-[10px] uppercase tracking-widest px-3 py-1 rounded-full bg-black/80 text-gold border border-gold/40">
          ${item.fecha}
        </span>
      </div>
      <div class="p-5 flex items-center justify-between gap-3">
        <h4 class="font-serif text-lg leading-snug">${item.nombre}</h4>
        <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola, me interesa encargar el modelo próximo: ' + item.nombre)}" target="_blank"
           class="shrink-0 text-xs uppercase tracking-wider px-3.5 py-2 rounded-full border border-gold text-gold hover:bg-gold hover:text-black transition">
          Pedir
        </a>
      </div>
    </div>
  `).join('');
}

function scrollRow(id, amount) {
  document.getElementById(id).scrollBy({ left: amount, behavior: 'smooth' });
}

// =========================================================================
// 6. MODAL ANIMADO AL ABRIR UN TENIS
// =========================================================================
function openProductModal(id) {
  const p = allProducts.find(item => item.id === id);
  if (!p) return;
  activeModalProduct = p;

  document.getElementById('modal-img').src = p.imagen_url;
  document.getElementById('modal-badge').textContent = p.categoria;
  document.getElementById('modal-brand').textContent = p.marca;
  document.getElementById('modal-title').textContent = p.nombre;
  document.getElementById('modal-price').textContent = `$${Number(p.precio).toLocaleString('es-MX')} MXN`;
  document.getElementById('modal-old-price').textContent = p.precio_anterior ? `$${Number(p.precio_anterior).toLocaleString('es-MX')}` : '';
  document.getElementById('modal-desc').textContent = p.descripcion || 'Calzado seleccionado con garantía de calidad.';
  document.getElementById('modal-stock').textContent = `Disponibles: ${p.stock} pares`;

  const sizes = (p.tallas || '26, 27, 28').split(',').map(s => s.trim());
  selectedSize = sizes[0];
  const sizesContainer = document.getElementById('modal-sizes');
  sizesContainer.innerHTML = sizes.map((s, idx) => `
    <button type="button" onclick="selectSize(this, '${s}')"
      class="size-pill px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition ${idx === 0 ? 'border-gold bg-gold text-black' : 'border-zinc-300 dark:border-zinc-700'}">
      ${s} MX
    </button>
  `).join('');

  document.getElementById('modal-add-btn').onclick = () => {
    animateFlyToCart(document.getElementById('modal-img'));
    addToCart(p, selectedSize);
    closeProductModal();
  };

  const modal = document.getElementById('product-modal');
  const card = document.getElementById('product-modal-card');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  setTimeout(() => {
    card.classList.remove('scale-90', 'opacity-0');
    card.classList.add('scale-100', 'opacity-100');
  }, 15);
}

function selectSize(btn, size) {
  selectedSize = size;
  document.querySelectorAll('.size-pill').forEach(el => {
    el.classList.remove('border-gold', 'bg-gold', 'text-black');
    el.classList.add('border-zinc-300', 'dark:border-zinc-700');
  });
  btn.classList.add('border-gold', 'bg-gold', 'text-black');
}

function closeProductModal() {
  const modal = document.getElementById('product-modal');
  const card = document.getElementById('product-modal-card');
  card.classList.add('scale-90', 'opacity-0');
  card.classList.remove('scale-100', 'opacity-100');
  setTimeout(() => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }, 250);
}

// =========================================================================
// 7. CARRITO, ANIMACIÓN DE VUELO Y ENVÍO A WHATSAPP CON SERPENTINAS
// =========================================================================
function animateFlyToCart(sourceEl) {
  if (!sourceEl) return;
  const rect = sourceEl.getBoundingClientRect();
  const cartBtn = document.getElementById('cart-badge').getBoundingClientRect();

  const flyer = document.createElement('img');
  flyer.src = sourceEl.src || activeModalProduct?.imagen_url;
  flyer.className = 'fly-item';
  flyer.style.width = '60px';
  flyer.style.height = '60px';
  flyer.style.left = `${rect.left + rect.width / 2 - 30}px`;
  flyer.style.top = `${rect.top + rect.height / 2 - 30}px`;
  document.body.appendChild(flyer);

  requestAnimationFrame(() => {
    flyer.style.left = `${cartBtn.left}px`;
    flyer.style.top = `${cartBtn.top}px`;
    flyer.style.width = '16px';
    flyer.style.height = '16px';
    flyer.style.opacity = '0.2';
  });

  setTimeout(() => flyer.remove(), 750);
}

function quickAddToCart(id, btnEl) {
  const p = allProducts.find(item => item.id === id);
  if (!p) return;
  const imgEl = btnEl.closest('article').querySelector('img');
  animateFlyToCart(imgEl);
  const defaultSize = (p.tallas || '27').split(',')[0].trim();
  addToCart(p, defaultSize);
}

function addToCart(product, size) {
  const key = `${product.id}-${size}`;
  const existing = cart.find(item => item.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      key,
      id: product.id,
      nombre: product.nombre,
      marca: product.marca,
      precio: Number(product.precio),
      imagen_url: product.imagen_url,
      talla: size,
      qty: 1
    });
  }
  saveCart();
  showToast(`"${product.nombre}" (Talla ${size}) agregado`);
}

function updateCartQty(key, delta) {
  const idx = cart.findIndex(i => i.key === key);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart();
}

function saveCart() {
  localStorage.setItem('atelier_cart', JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const totalQty = cart.reduce((acc, i) => acc + i.qty, 0);
  const totalPrice = cart.reduce((acc, i) => acc + (i.precio * i.qty), 0);

  const badge = document.getElementById('cart-badge');
  badge.textContent = totalQty;
  badge.classList.add('scale-125');
  setTimeout(() => badge.classList.remove('scale-125'), 200);

  document.getElementById('cart-total-qty').textContent = `${totalQty} ${totalQty === 1 ? 'par' : 'pares'}`;
  document.getElementById('cart-total-price').textContent = `$${totalPrice.toLocaleString('es-MX')} MXN`;

  const container = document.getElementById('cart-items');
  if (cart.length === 0) {
    container.innerHTML = `<p class="text-sm text-zinc-500 text-center py-12">Tu carrito está vacío. Explora nuestra colección para agregar pares.</p>`;
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="flex gap-4 items-center bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800">
      <img src="${item.imagen_url}" class="w-16 h-16 rounded-xl object-cover bg-zinc-100" />
      <div class="flex-1 min-w-0">
        <h4 class="text-sm font-semibold truncate">${item.nombre}</h4>
        <p class="text-xs text-zinc-500">Talla: ${item.talla} MX • $${item.precio.toLocaleString('es-MX')}</p>
        <div class="flex items-center gap-3 mt-2">
          <button onclick="updateCartQty('${item.key}', -1)" class="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-800 text-xs font-bold">-</button>
          <span class="text-xs font-bold">${item.qty}</span>
          <button onclick="updateCartQty('${item.key}', 1)" class="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-800 text-xs font-bold">+</button>
        </div>
      </div>
    </div>
  `).join('');
}

function toggleCart(open) {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  if (open) {
    backdrop.classList.remove('hidden');
    setTimeout(() => backdrop.classList.remove('opacity-0'), 10);
    drawer.classList.remove('translate-x-full');
  } else {
    backdrop.classList.add('opacity-0');
    drawer.classList.add('translate-x-full');
    setTimeout(() => backdrop.classList.add('hidden'), 300);
  }
}

function checkoutWhatsApp() {
  if (cart.length === 0) {
    showToast('Agrega al menos un par de tenis primero');
    return;
  }

  confetti({
    particleCount: 130,
    spread: 85,
    origin: { y: 0.6 },
    colors: ['#C5A059', '#10B981', '#FFFFFF', '#18181B']
  });

  showToast('¡Felicidades! Preparando tu pedido para WhatsApp...');

  const totalQty = cart.reduce((acc, i) => acc + i.qty, 0);
  const totalPrice = cart.reduce((acc, i) => acc + (i.precio * i.qty), 0);

  let lines = ['¡Hola! Me gustaría realizar el siguiente pedido desde la web:', ''];
  cart.forEach((item, idx) => {
    lines.push(`${idx + 1}. *${item.nombre}*`);
    lines.push(`   • Talla: ${item.talla} MX | Cantidad: ${item.qty}`);
    lines.push(`   • Subtotal: $${(item.precio * item.qty).toLocaleString('es-MX')} MXN`);
  });
  lines.push('');
  lines.push(`📦 *Cantidad total:* ${totalQty} ${totalQty === 1 ? 'par' : 'pares'}`);
  lines.push(`💰 *Total aproximado:* $${totalPrice.toLocaleString('es-MX')} MXN`);
  lines.push('');
  lines.push('¿Me confirmas disponibilidad y datos de envío?');

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

  setTimeout(() => {
    window.open(url, '_blank');
  }, 1200);
}

// =========================================================================
// 8. ZONA DE ADMINISTRACIÓN (SUPABASE STORAGE + CRUD + ESTADÍSTICAS)
// =========================================================================
function openAdminGate() {
  const pin = prompt('Ingresa el PIN de Administrador:');
  if (pin === ADMIN_PIN) {
    switchView('admin');
  } else if (pin !== null) {
    alert('PIN incorrecto');
  }
}

function switchView(view) {
  const ventas = document.getElementById('view-ventas');
  const admin = document.getElementById('view-admin');
  if (view === 'admin') {
    ventas.classList.add('hidden');
    admin.classList.remove('hidden');
    renderAdminPanel();
  } else {
    admin.classList.add('hidden');
    ventas.classList.remove('hidden');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderAdminPanel() {
  const totalModels = allProducts.length;
  const totalStock = allProducts.reduce((acc, p) => acc + Number(p.stock || 0), 0);
  const totalValue = allProducts.reduce((acc, p) => acc + (Number(p.precio) * Number(p.stock || 0)), 0);

  const countP = allProducts.filter(p => p.categoria === 'premium').length;
  const countO = allProducts.filter(p => p.categoria === 'ofertas').length;
  const countE = allProducts.filter(p => p.categoria === 'estandar').length;

  document.getElementById('stat-total-models').textContent = totalModels;
  document.getElementById('stat-total-stock').textContent = `${totalStock} pares`;
  document.getElementById('stat-total-value').textContent = `$${totalValue.toLocaleString('es-MX')}`;
  document.getElementById('stat-breakdown').textContent = `${countP} Prem / ${countO} Ofer / ${countE} Est`;

  const tbody = document.getElementById('admin-table-body');
  tbody.innerHTML = allProducts.map(p => `
    <tr>
      <td class="py-3.5 pr-3 flex items-center gap-3">
        <img src="${p.imagen_url}" class="w-11 h-11 rounded-lg object-cover bg-zinc-100" />
        <div>
          <p class="font-semibold line-clamp-1">${p.nombre}</p>
          <p class="text-xs text-zinc-500">${p.marca}</p>
        </div>
      </td>
      <td class="py-3.5 capitalize text-xs font-semibold">${p.categoria}</td>
      <td class="py-3.5 font-medium">$${Number(p.precio).toLocaleString('es-MX')}</td>
      <td class="py-3.5">
        <div class="flex items-center gap-2">
          <button onclick="updateProductStock('${p.id}', ${Number(p.stock) - 1})" class="w-6 h-6 rounded bg-zinc-200 dark:bg-zinc-800 font-bold">-</button>
          <span class="font-bold w-6 text-center">${p.stock}</span>
          <button onclick="updateProductStock('${p.id}', ${Number(p.stock) + 1})" class="w-6 h-6 rounded bg-zinc-200 dark:bg-zinc-800 font-bold">+</button>
        </div>
      </td>
      <td class="py-3.5 text-right">
        <button onclick="deleteProduct('${p.id}')" class="text-red-500 hover:underline text-xs font-semibold">Eliminar</button>
      </td>
    </tr>
  `).join('');
}

async function handleCreateProduct(e) {
  e.preventDefault();
  if (!supabaseClient) {
    alert('Pega primero tu SUPABASE_ANON_KEY en app.js para guardar en la nube.');
    return;
  }

  const btn = document.getElementById('adm-submit-btn');
  btn.disabled = true;
  btn.textContent = 'Subiendo imagen y guardando...';

  try {
    const file = document.getElementById('adm-file').files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

    const { error: uploadError } = await supabaseClient.storage
      .from('tenis-img')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabaseClient.storage
      .from('tenis-img')
      .getPublicUrl(fileName);

    const newProduct = {
      nombre: document.getElementById('adm-nombre').value,
      marca: document.getElementById('adm-marca').value,
      categoria: document.getElementById('adm-categoria').value,
      precio: parseFloat(document.getElementById('adm-precio').value),
      precio_anterior: document.getElementById('adm-precio-ant').value ? parseFloat(document.getElementById('adm-precio-ant').value) : null,
      stock: parseInt(document.getElementById('adm-stock').value, 10),
      tallas: document.getElementById('adm-tallas').value,
      descripcion: document.getElementById('adm-desc').value,
      imagen_url: publicUrlData.publicUrl
    };

    const { error: insertError } = await supabaseClient.from('tenis').insert([newProduct]);
    if (insertError) throw insertError;

    e.target.reset();
    showToast('¡Tenis registrado con éxito!');
    await loadProducts();
  } catch (err) {
    console.error(err);
    alert('Error al guardar: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Guardar Tenis en Catálogo';
  }
}

async function updateProductStock(id, newStock) {
  if (newStock < 0) return;
  if (!supabaseClient) return showToast('Conecta tu ANON KEY para editar stock en vivo');

  await supabaseClient.from('tenis').update({ stock: newStock }).eq('id', id);
  await loadProducts();
  showToast('Stock actualizado');
}

async function deleteProduct(id) {
  if (!confirm('¿Seguro que deseas eliminar este modelo del catálogo?')) return;
  if (!supabaseClient) return showToast('Conecta tu ANON KEY para eliminar');

  await supabaseClient.from('tenis').delete().eq('id', id);
  await loadProducts();
  showToast('Modelo eliminado');
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  toast.classList.remove('opacity-0', 'translate-y-6');
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-6');
  }, 2800);
}
