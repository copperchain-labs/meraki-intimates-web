(() => {
  const CART_KEY = 'meraki_intimates_cart_v1';
  const PICKUP_ADDRESS = 'Calle 6 entre 1 y 3, Barrio Lamadrid';
  const CLOUD_URL = (window.MERAKI_CONFIG?.GOOGLE_CLOUD_URL || '').trim();
  const CONFIG_API_BASE = (window.MERAKI_CONFIG?.API_BASE_URL || '').trim().replace(/\/+$/, '');
  const PAGE_SECTION = document.body.dataset.pageSection || 'adultos'; // 'adultos' | 'ninos'

  const FALLBACK_CATALOG = {
    store: {
      name: 'Meraki Intimates',
      tagline: 'Lencería de autor para adultos y ropa interior suave para niños.',
      whatsapp_number: '5493644350481',
    },
    categories: [
      { id: 1, name: 'Lencería', section: 'adultos', discount_percent: 0 },
      { id: 2, name: 'Lencería erótica', section: 'adultos', discount_percent: 0 },
      { id: 3, name: 'Pijamas', section: 'adultos', discount_percent: 0 },
      { id: 4, name: 'Camisones', section: 'adultos', discount_percent: 0 },
      { id: 5, name: 'Importados', section: 'adultos', discount_percent: 0 },
      { id: 6, name: 'Calcetines/medias', section: 'adultos', discount_percent: 0 },
      { id: 7, name: 'Ropa interior Kids', section: 'ninos', discount_percent: 0 },
      { id: 8, name: 'Pijamas Kids', section: 'ninos', discount_percent: 0 },
      { id: 9, name: 'Importados Kids', section: 'ninos', discount_percent: 0 },
      { id: 10, name: 'Calcetines/medias Kids', section: 'ninos', discount_percent: 0 },
      { id: 11, name: 'Conjuntos Kids', section: 'ninos', discount_percent: 0 },
    ],
    products: [],
  };

  const state = {
    mode: 'local',
    apiBase: '',
    store: null,
    allCategories: [],
    allProducts: [],
    categories: [], // filtradas por PAGE_SECTION
    products: [],   // filtrados por PAGE_SECTION
    selectedCategory: 'all',
    onlyOffers: false,
    searchQuery: '',
    sortBy: 'featured',
    cart: loadCart(),
    modalProduct: null,
    modalSize: '',
    modalColor: '',
    modalQty: 1,
    deliveryMethod: 'pickup',
    paymentMethod: 'mercadopago',
  };

  const el = {
    footerYear: document.getElementById('footerYear'),
    openMenuBtn: document.getElementById('openMenuBtn'),
    closeMenuBtn: document.getElementById('closeMenuBtn'),
    menuBackdrop: document.getElementById('menuBackdrop'),
    drawerSearchInput: document.getElementById('drawerSearchInput'),
    sideCollectionsToggle: document.getElementById('sideCollectionsToggle'),
    sideCollectionsList: document.getElementById('sideCollectionsList'),
    sideOffersBtn: document.getElementById('sideOffersBtn'),
    sideAllBtn: document.getElementById('sideAllBtn'),

    toggleSearchBtn: document.getElementById('toggleSearchBtn'),
    notifyBellBtn: document.getElementById('notifyBellBtn'),
    closeSearchBtn: document.getElementById('closeSearchBtn'),
    searchBarDrop: document.getElementById('searchBarDrop'),
    searchInput: document.getElementById('searchInput'),

    collectionsBtn: document.getElementById('collectionsBtn'),
    collectionsMenu: document.getElementById('collectionsMenu'),
    collectionsDynamicList: document.getElementById('collectionsDynamicList'),
    dynamicNavPills: document.getElementById('dynamicNavPills'),
    offersPillBtn: document.getElementById('offersPillBtn'),

    catalogHeading: document.getElementById('catalogHeading'),
    catalogCount: document.getElementById('catalogCount'),
    clearFilterPill: document.getElementById('clearFilterPill'),
    sortSelect: document.getElementById('sortSelect'),
    productGrid: document.getElementById('productGrid'),
    emptyState: document.getElementById('emptyState'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),

    openCartBtn: document.getElementById('openCartBtn'),
    closeCartBtn: document.getElementById('closeCartBtn'),
    cartBackdrop: document.getElementById('cartBackdrop'),
    cartBadge: document.getElementById('cartBadge'),
    cartCountSubtitle: document.getElementById('cartCountSubtitle'),
    cartItemsContainer: document.getElementById('cartItemsContainer'),
    cartGross: document.getElementById('cartGross'),
    cartDiscountRow: document.getElementById('cartDiscountRow'),
    cartDiscount: document.getElementById('cartDiscount'),
    cartTotal: document.getElementById('cartTotal'),
    goToCheckoutBtn: document.getElementById('goToCheckoutBtn'),

    productModalBackdrop: document.getElementById('productModalBackdrop'),
    closeProductModal: document.getElementById('closeProductModal'),
    modalProductImg: document.getElementById('modalProductImg'),
    modalDiscountTag: document.getElementById('modalDiscountTag'),
    modalCategory: document.getElementById('modalCategory'),
    modalTitle: document.getElementById('modalTitle'),
    modalPriceOld: document.getElementById('modalPriceOld'),
    modalPriceFinal: document.getElementById('modalPriceFinal'),
    modalDescription: document.getElementById('modalDescription'),
    modalSizes: document.getElementById('modalSizes'),
    modalColors: document.getElementById('modalColors'),
    modalQtyMinus: document.getElementById('modalQtyMinus'),
    modalQtyPlus: document.getElementById('modalQtyPlus'),
    modalQtyVal: document.getElementById('modalQtyVal'),
    modalStockHint: document.getElementById('modalStockHint'),
    modalAddBtn: document.getElementById('modalAddBtn'),

    checkoutBackdrop: document.getElementById('checkoutBackdrop'),
    closeCheckoutModal: document.getElementById('closeCheckoutModal'),
    checkoutFormView: document.getElementById('checkoutFormView'),
    checkoutSuccessView: document.getElementById('checkoutSuccessView'),
    checkoutForm: document.getElementById('checkoutForm'),
    checkoutItemsList: document.getElementById('checkoutItemsList'),
    chkGross: document.getElementById('chkGross'),
    chkDiscountRow: document.getElementById('chkDiscountRow'),
    chkDiscount: document.getElementById('chkDiscount'),
    chkTotal: document.getElementById('chkTotal'),
    checkoutError: document.getElementById('checkoutError'),
    confirmOrderBtn: document.getElementById('confirmOrderBtn'),
    cardFieldsBox: document.getElementById('cardFieldsBox'),
    mpInfoBox: document.getElementById('mpInfoBox'),
    mpModeBadge: document.getElementById('mpModeBadge'),
    mpModeDesc: document.getElementById('mpModeDesc'),
    transferInfoBox: document.getElementById('transferInfoBox'),
    transferBankLabel: document.getElementById('transferBankLabel'),
    transferHolderLabel: document.getElementById('transferHolderLabel'),
    transferDataRows: document.getElementById('transferDataRows'),
    custName: document.getElementById('custName'),
    custEmail: document.getElementById('custEmail'),
    custPhone: document.getElementById('custPhone'),
    custAddress: document.getElementById('custAddress'),
    deliveryAddressField: document.getElementById('deliveryAddressField'),
    cardNumber: document.getElementById('cardNumber'),
    cardExp: document.getElementById('cardExp'),
    vcNumberPreview: document.getElementById('vcNumberPreview'),
    vcHolderPreview: document.getElementById('vcHolderPreview'),
    vcExpPreview: document.getElementById('vcExpPreview'),
    successMsg: document.getElementById('successMsg'),
    receiptCard: document.getElementById('receiptCard'),
    continueShoppingBtn: document.getElementById('continueShoppingBtn'),
    waFab: document.getElementById('waFab'),
    toast: document.getElementById('toast'),
  };

  if (el.footerYear) el.footerYear.textContent = String(new Date().getFullYear());

  function formatARS(num) {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(Number(num || 0));
  }

  function resolveImg(url) {
    if (!url) return 'assets/meraki-icon.png';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('assets/') || url.startsWith('uploads/')) return url;
    if (state.mode === 'static' && url.startsWith('/uploads/')) return 'uploads/' + url.split('/').pop();
    return url;
  }

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch { return []; }
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(state.cart)); } catch {}
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), 2600);
  }

  function closeDropdown() {
    el.collectionsMenu?.classList.add('hidden');
    el.collectionsBtn?.classList.remove('open');
    el.collectionsBtn?.setAttribute('aria-expanded', 'false');
  }

  function selectCategory(catId, scroll = true) {
    state.selectedCategory = String(catId);
    state.onlyOffers = false;
    closeDropdown();
    el.menuBackdrop?.classList.add('hidden');
    renderNavElements();
    renderProducts();
    if (scroll) document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  }

  function selectOffers(scroll = true) {
    state.onlyOffers = !state.onlyOffers;
    if (state.onlyOffers) state.selectedCategory = 'all';
    closeDropdown();
    el.menuBackdrop?.classList.add('hidden');
    renderNavElements();
    renderProducts();
    if (scroll) document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  }

  function resetAllFilters() {
    state.selectedCategory = 'all';
    state.onlyOffers = false;
    state.searchQuery = '';
    if (el.searchInput) el.searchInput.value = '';
    if (el.drawerSearchInput) el.drawerSearchInput.value = '';
    closeDropdown();
    el.menuBackdrop?.classList.add('hidden');
    renderNavElements();
    renderProducts();
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = 2000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  function applyCatalogData(data) {
    state.store = data.store || FALLBACK_CATALOG.store;
    state.allCategories = (data.categories || []).map(c => ({ ...c, section: c.section || 'adultos' }));
    const catSecMap = new Map(state.allCategories.map(c => [c.id, c.section]));
    const rawProds = (data.products && data.products.length) ? data.products : (state.mode === 'static' ? FALLBACK_CATALOG.products : []);
    const onGhPages = window.location.hostname.endsWith('github.io');
    state.allProducts = rawProds.map(p => {
      let img = p.image_url || '';
      let fallbackImg = '';
      if (onGhPages && img.startsWith('/uploads/')) {
        // Usar primero el CDN instantáneo de GitHub Pages; si es recién subida, fallback al servidor
        if (state.apiBase) fallbackImg = `${state.apiBase}${img}`;
        img = img.replace(/^\/+/, '');
      } else if (state.apiBase && img.startsWith('/')) {
        img = `${state.apiBase}${img}`;
      }
      return { ...p, image_url: img, fallback_image_url: fallbackImg, section: p.section || catSecMap.get(p.category_id) || 'adultos' };
    });

    // Filtrar categorías y productos para la página actual (Adultos en index.html, Niños en ninos.html)
    state.categories = state.allCategories.filter(c => c.section === PAGE_SECTION);
    state.products = state.allProducts.filter(p => p.section === PAGE_SECTION);

    // Configurar WhatsApp si está cargado
    const waDigits = String(state.store?.whatsapp_number || '').replace(/\D/g, '');
    if (waDigits && el.waFab) {
      el.waFab.href = `https://wa.me/${waDigits}?text=${encodeURIComponent('Hola Meraki Intimates! Quiero consultar por una prenda.')}`;
      el.waFab.target = '_blank';
      el.waFab.rel = 'noopener';
    }

    syncCartWithCatalog();
    renderNavElements();
    renderProducts();
    renderCart();
    renderPaymentInfoBoxes();
  }

  async function loadCatalog({ instantFirst = false } = {}) {
    const onGhPages = window.location.hostname.endsWith('github.io');
    let paintedStatic = false;

    // 1. Pintado instantáneo (~50ms) desde GitHub Pages CDN antes de esperar a cualquier API externa
    if (instantFirst && onGhPages) {
      try {
        const res = await fetch(`./catalog.json?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json.ok) {
            state.mode = 'static';
            state.apiBase = '';
            applyCatalogData(json);
            paintedStatic = true;
          }
        }
      } catch {}
    }

    let data = null;

    if (CLOUD_URL) {
      try {
        const res = await fetchWithTimeout(`${CLOUD_URL}?action=catalog`, { cache: 'no-store' }, 8000);
        const json = await res.json();
        if (json.ok) { state.mode = 'cloud'; state.apiBase = ''; data = json; }
      } catch {}
    }

    if (!data && CONFIG_API_BASE) {
      try {
        const res = await fetchWithTimeout(`${CONFIG_API_BASE}/api/store/catalog`, { cache: 'no-store' }, 8000);
        if (res.ok) {
          const json = await res.json();
          if (json.ok) { state.mode = 'local'; state.apiBase = CONFIG_API_BASE; data = json; }
        }
      } catch {}
    }

    if (!data && !onGhPages) {
      try {
        const res = await fetch('/api/store/catalog', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json.ok) { state.mode = 'local'; state.apiBase = ''; data = json; }
        }
      } catch {}
    }

    if (!data && !paintedStatic) {
      try {
        const res = await fetch(`./catalog.json?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json.ok) { state.mode = 'static'; state.apiBase = ''; data = json; }
        }
      } catch {}
    }

    if (data) {
      applyCatalogData(data);
    } else if (!paintedStatic) {
      state.mode = 'static';
      state.apiBase = '';
      applyCatalogData(FALLBACK_CATALOG);
    }
  }

  function renderPaymentInfoBoxes() {
    const s = state.store || {};
    const isLiveMp = s.mp_mode === 'live';
    if (el.mpModeBadge) el.mpModeBadge.textContent = isLiveMp ? 'Checkout Pro · ACTIVO' : 'Checkout Pro · Modo Prueba';
    if (el.mpModeDesc) {
      el.mpModeDesc.textContent = isLiveMp
        ? 'Al confirmar, te llevamos a Mercado Pago para completar el pago de forma segura.'
        : 'Modo prueba activo. Cargá tu Access Token de Mercado Pago en Meraki Manager para cobrar real.';
    }

    if (el.transferBankLabel) el.transferBankLabel.textContent = s.transfer_bank || 'Datos para transferencia';
    if (el.transferHolderLabel) el.transferHolderLabel.textContent = s.transfer_holder ? `Titular: ${s.transfer_holder}` : '';
    if (el.transferDataRows) {
      const alias = (s.transfer_alias || '').trim();
      const cbu = (s.transfer_cbu || '').trim();
      if (!alias && !cbu) {
        el.transferDataRows.innerHTML = '<p style="font-size:0.82rem;color:#8c6875;">Cargá tu Alias o CBU/CVU desde Meraki Manager → Ganancias → Cobros.</p>';
      } else {
        let html = '';
        if (alias) {
          html += `<div class="transfer-row"><div><span>Alias</span><strong>${escapeHtml(alias)}</strong></div><button type="button" class="btn-copy-mini" data-copy="${escapeAttr(alias)}">Copiar</button></div>`;
        }
        if (cbu) {
          html += `<div class="transfer-row"><div><span>CBU / CVU</span><strong>${escapeHtml(cbu)}</strong></div><button type="button" class="btn-copy-mini" data-copy="${escapeAttr(cbu)}">Copiar</button></div>`;
        }
        el.transferDataRows.innerHTML = html;
        el.transferDataRows.querySelectorAll('[data-copy]').forEach(btn => {
          btn.addEventListener('click', () => {
            navigator.clipboard?.writeText(btn.dataset.copy).then(() => showToast('Copiado al portapapeles')).catch(() => showToast(btn.dataset.copy));
          });
        });
      }
    }
  }

  function syncCartWithCatalog() {
    const byId = new Map(state.allProducts.map(p => [p.id, p]));
    state.cart = state.cart
      .filter(item => byId.has(item.product_id))
      .map(item => {
        const p = byId.get(item.product_id);
        return {
          ...item, name: p.name, image_url: p.image_url, price: p.price,
          final_price: p.final_price, discount_percent: p.category_discount_percent,
          max_stock: p.stock, quantity: Math.min(item.quantity, Math.max(1, p.stock)),
        };
      });
    saveCart();
  }

  function renderNavElements() {
    // 1. Dropdown Colecciones
    if (el.collectionsDynamicList) {
      el.collectionsDynamicList.innerHTML = state.categories.map(c => {
        const badge = c.discount_percent > 0 ? `<span class="mini-badge off">-${c.discount_percent}%</span>` : '';
        const label = formatCatLabel(c.name);
        return `<button type="button" class="dropdown-item" data-pick-cat="${c.id}"><span>${escapeHtml(label)}</span>${badge}</button>`;
      }).join('');
      el.collectionsDynamicList.querySelectorAll('[data-pick-cat]').forEach(btn => {
        btn.addEventListener('click', () => selectCategory(btn.dataset.pickCat, true));
      });
    }

    // 2. Pills horizontales
    if (el.dynamicNavPills) {
      el.dynamicNavPills.innerHTML = state.categories.map(c => {
        const isActive = !state.onlyOffers && String(state.selectedCategory) === String(c.id);
        const badge = c.discount_percent > 0 ? `<span class="mini-badge off">-${c.discount_percent}%</span>` : '';
        return `<button type="button" class="nav-pill ${isActive ? 'active' : ''}" data-pill-cat="${c.id}">${escapeHtml(formatCatLabel(c.name))} ${badge}</button>`;
      }).join('');
      el.dynamicNavPills.querySelectorAll('[data-pill-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.pillCat;
          if (String(state.selectedCategory) === String(id)) resetAllFilters();
          else selectCategory(id, true);
        });
      });
    }

    // 3. Menú lateral (hamburguesa)
    if (el.sideCollectionsList) {
      el.sideCollectionsList.innerHTML = state.categories.map(c => {
        const badge = c.discount_percent > 0 ? `<span class="mini-badge off">-${c.discount_percent}%</span>` : '';
        return `<button type="button" class="side-sub-item" data-side-cat="${c.id}"><span>${escapeHtml(formatCatLabel(c.name))}</span>${badge}</button>`;
      }).join('');
      el.sideCollectionsList.querySelectorAll('[data-side-cat]').forEach(btn => {
        btn.addEventListener('click', () => selectCategory(btn.dataset.sideCat, true));
      });
    }

    el.offersPillBtn?.classList.toggle('active', state.onlyOffers);
  }

  function getFilteredProducts() {
    let list = [...state.products];
    if (state.onlyOffers) {
      list = list.filter(p => Number(p.category_discount_percent) > 0);
    }
    if (state.selectedCategory !== 'all') {
      list = list.filter(p => String(p.category_id) === String(state.selectedCategory));
    }
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.trim().toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.category_name || '').toLowerCase().includes(q)
      );
    }
    if (state.sortBy === 'price-asc') list.sort((a, b) => a.final_price - b.final_price);
    else if (state.sortBy === 'price-desc') list.sort((a, b) => b.final_price - a.final_price);
    else if (state.sortBy === 'discount') list.sort((a, b) => b.category_discount_percent - a.category_discount_percent);
    return list;
  }

  function renderProducts() {
    const list = getFilteredProducts();
    const activeCat = state.categories.find(c => String(c.id) === String(state.selectedCategory));
    const hasActiveFilter = state.selectedCategory !== 'all' || state.onlyOffers || state.searchQuery.trim() !== '';

    if (el.catalogHeading) {
      if (state.onlyOffers) el.catalogHeading.textContent = PAGE_SECTION === 'ninos' ? 'Ofertas Meraki Kids' : 'Ofertas Meraki';
      else if (activeCat) el.catalogHeading.textContent = activeCat.name;
      else el.catalogHeading.textContent = PAGE_SECTION === 'ninos' ? 'Colección Meraki Kids' : 'Colección Meraki';
    }
    el.clearFilterPill?.classList.toggle('hidden', !hasActiveFilter);
    el.catalogCount.textContent = list.length === 1 ? '1 prenda disponible' : `${list.length} prendas disponibles`;

    if (!list.length) {
      el.productGrid.innerHTML = '';
      el.emptyState.classList.remove('hidden');
      return;
    }

    el.emptyState.classList.add('hidden');
    el.productGrid.innerHTML = list.map(p => {
      const hasDiscount = p.category_discount_percent > 0;
      const imgSrc = resolveImg(p.image_url);
      const fbAttr = p.fallback_image_url
        ? ` onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${escapeAttr(p.fallback_image_url)}';}"`
        : '';
      const outOfStock = p.stock <= 0;
      return `
        <article class="product-card">
          <div class="product-media" data-open="${p.id}">
            <img src="${escapeAttr(imgSrc)}" alt="${escapeAttr(p.name)}" loading="lazy"${fbAttr} />
            ${hasDiscount ? `<span class="promo-pill-badge">${p.category_discount_percent}% PROMO</span>` : ''}
          </div>
          <div class="product-body">
            <span class="product-cat-label">${escapeHtml(p.category_name)}</span>
            <h3 class="product-title" data-open="${p.id}">${escapeHtml(p.name)}</h3>
            <div class="product-price-row">
              <span class="price-current">${formatARS(p.final_price)}</span>
              ${hasDiscount ? `<span class="price-old">${formatARS(p.price)}</span>` : ''}
            </div>
            <div class="card-actions">
              <button class="btn btn-primary btn-full btn-card-add" type="button" data-quick-add="${p.id}" ${outOfStock ? 'disabled' : ''}>
                ${outOfStock ? 'Agotado' : 'Agregar'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    el.productGrid.querySelectorAll('[data-open]').forEach(node => {
      node.addEventListener('click', () => {
        const p = state.allProducts.find(x => x.id === Number(node.dataset.open));
        if (p) openProductModal(p);
      });
    });
    el.productGrid.querySelectorAll('[data-quick-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.allProducts.find(x => x.id === Number(btn.dataset.quickAdd));
        if (p) addToCart(p, (p.sizes && p.sizes[0]) || 'Único', (p.colors && p.colors[0]) || 'Clásico', 1);
      });
    });
  }

  function openProductModal(p) {
    state.modalProduct = p;
    state.modalSize = (p.sizes && p.sizes[0]) || 'Único';
    state.modalColor = (p.colors && p.colors[0]) || 'Clásico';
    state.modalQty = 1;

    el.modalProductImg.src = resolveImg(p.image_url);
    el.modalProductImg.alt = p.name;
    el.modalCategory.textContent = p.category_name;
    el.modalTitle.textContent = p.name;
    el.modalDescription.textContent = p.description || 'Prenda Meraki.';
    el.modalPriceFinal.textContent = formatARS(p.final_price);

    if (p.category_discount_percent > 0) {
      el.modalPriceOld.textContent = formatARS(p.price);
      el.modalPriceOld.classList.remove('hidden');
      el.modalDiscountTag.textContent = `${p.category_discount_percent}% PROMO`;
      el.modalDiscountTag.classList.remove('hidden');
    } else {
      el.modalPriceOld.classList.add('hidden');
      el.modalDiscountTag.classList.add('hidden');
    }

    el.modalStockHint.textContent = p.stock > 0 ? `${p.stock} disponibles` : 'Sin stock';
    el.modalQtyVal.textContent = '1';
    el.modalAddBtn.disabled = p.stock <= 0;
    el.modalAddBtn.textContent = p.stock > 0 ? 'Agregar al carrito' : 'Sin stock';

    renderModalChips();
    el.productModalBackdrop.classList.remove('hidden');
  }

  function renderModalChips() {
    const p = state.modalProduct;
    if (!p) return;
    const sizes = (p.sizes && p.sizes.length) ? p.sizes : ['Único'];
    const colors = (p.colors && p.colors.length) ? p.colors : ['Clásico'];

    el.modalSizes.innerHTML = sizes
      .map(s => `<button type="button" class="chip ${s === state.modalSize ? 'selected' : ''}" data-size="${escapeAttr(s)}">${escapeHtml(s)}</button>`)
      .join('');
    el.modalColors.innerHTML = colors
      .map(c => `<button type="button" class="chip ${c === state.modalColor ? 'selected' : ''}" data-color="${escapeAttr(c)}">${escapeHtml(c)}</button>`)
      .join('');

    el.modalSizes.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => { state.modalSize = b.dataset.size; renderModalChips(); }));
    el.modalColors.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => { state.modalColor = b.dataset.color; renderModalChips(); }));
  }

  function addToCart(product, size, color, quantity) {
    if (product.stock <= 0) { showToast('Este producto está sin stock.'); return; }
    const existing = state.cart.find(it => it.product_id === product.id && it.size === size && it.color === color);
    if (existing) existing.quantity = Math.min(product.stock, existing.quantity + quantity);
    else {
      state.cart.push({
        product_id: product.id, name: product.name, image_url: product.image_url,
        size, color, quantity: Math.min(product.stock, quantity),
        price: product.price, final_price: product.final_price,
        discount_percent: product.category_discount_percent, max_stock: product.stock,
      });
    }
    saveCart(); renderCart();
    showToast(`Agregaste "${product.name}" al carrito`);
  }

  function getCartTotals() {
    let gross = 0, total = 0, count = 0;
    for (const item of state.cart) {
      gross += item.price * item.quantity;
      total += item.final_price * item.quantity;
      count += item.quantity;
    }
    return { gross, discount: Math.max(0, gross - total), total, count };
  }

  function renderCart() {
    const totals = getCartTotals();
    el.cartBadge.textContent = String(totals.count);
    el.cartCountSubtitle.textContent = totals.count === 1 ? '1 prenda' : `${totals.count} prendas`;

    if (!state.cart.length) {
      el.cartItemsContainer.innerHTML = `<div class="cart-empty"><p>Tu carrito está vacío.</p><small>Podés combinar prendas de Adultos y Kids.</small></div>`;
      el.cartGross.textContent = formatARS(0);
      el.cartDiscountRow.classList.add('hidden');
      el.cartTotal.textContent = formatARS(0);
      el.goToCheckoutBtn.disabled = true;
      return;
    }

    el.goToCheckoutBtn.disabled = false;
    el.cartItemsContainer.innerHTML = state.cart.map((item, idx) => `
      <div class="cart-item">
        <img src="${escapeAttr(resolveImg(item.image_url))}" alt="${escapeAttr(item.name)}" />
        <div>
          <div class="cart-item-title">${escapeHtml(item.name)}</div>
          <div class="cart-item-meta">Talle: ${escapeHtml(item.size)} · Color: ${escapeHtml(item.color)}</div>
          <div class="cart-item-bottom">
            <div class="qty-control">
              <button type="button" data-cart-dec="${idx}">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-cart-inc="${idx}">+</button>
            </div>
            <strong>${formatARS(item.final_price * item.quantity)}</strong>
          </div>
          <button type="button" class="cart-remove" data-cart-del="${idx}">Quitar</button>
        </div>
      </div>
    `).join('');

    el.cartItemsContainer.querySelectorAll('[data-cart-dec]').forEach(btn => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.cartDec);
      if (state.cart[i].quantity > 1) state.cart[i].quantity--; else state.cart.splice(i, 1);
      saveCart(); renderCart();
    }));
    el.cartItemsContainer.querySelectorAll('[data-cart-inc]').forEach(btn => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.cartInc);
      const max = state.cart[i].max_stock || 99;
      if (state.cart[i].quantity < max) state.cart[i].quantity++; else showToast(`Stock máximo: ${max}`);
      saveCart(); renderCart();
    }));
    el.cartItemsContainer.querySelectorAll('[data-cart-del]').forEach(btn => btn.addEventListener('click', () => {
      state.cart.splice(Number(btn.dataset.cartDel), 1); saveCart(); renderCart();
    }));

    el.cartGross.textContent = formatARS(totals.gross);
    if (totals.discount > 0) {
      el.cartDiscount.textContent = `−${formatARS(totals.discount)}`;
      el.cartDiscountRow.classList.remove('hidden');
    } else el.cartDiscountRow.classList.add('hidden');
    el.cartTotal.textContent = formatARS(totals.total);
  }

  function openCheckout() {
    if (!state.cart.length) return;
    el.cartBackdrop.classList.add('hidden');
    el.checkoutFormView.classList.remove('hidden');
    el.checkoutSuccessView.classList.add('hidden');
    el.checkoutError.classList.add('hidden');

    const totals = getCartTotals();
    el.checkoutItemsList.innerHTML = state.cart.map(it => `
      <div class="chk-item">
        <span>${it.quantity}× ${escapeHtml(it.name)} <small>(${escapeHtml(it.size)})</small></span>
        <strong>${formatARS(it.final_price * it.quantity)}</strong>
      </div>
    `).join('');

    el.chkGross.textContent = formatARS(totals.gross);
    if (totals.discount > 0) {
      el.chkDiscount.textContent = `−${formatARS(totals.discount)}`;
      el.chkDiscountRow.classList.remove('hidden');
    } else el.chkDiscountRow.classList.add('hidden');
    el.chkTotal.textContent = formatARS(totals.total);
    el.checkoutBackdrop.classList.remove('hidden');
  }

  async function submitOrder(e) {
    e.preventDefault();
    el.checkoutError.classList.add('hidden');
    const customerName = el.custName.value.trim();
    if (!customerName) {
      el.checkoutError.textContent = 'Ingresá tu nombre completo para continuar.';
      el.checkoutError.classList.remove('hidden');
      return;
    }

    const rawAddress = (el.custAddress?.value || '').trim();
    if (state.deliveryMethod === 'shipping' && !rawAddress) {
      el.checkoutError.textContent = 'Ingresá tu dirección para coordinar el envío.';
      el.checkoutError.classList.remove('hidden');
      return;
    }
    const deliveryLabel = state.deliveryMethod === 'pickup'
      ? `Retiro en local — ${PICKUP_ADDRESS}`
      : `Envío a domicilio — ${rawAddress}`;

    el.confirmOrderBtn.disabled = true;
    el.confirmOrderBtn.textContent = 'Procesando pago...';

    const returnBaseUrl = `${window.location.origin}${window.location.pathname.replace(/\/[^/]*$/, '')}`;
    const payload = {
      customer_name: customerName,
      customer_email: el.custEmail.value.trim(),
      customer_phone: el.custPhone.value.trim(),
      shipping_address: deliveryLabel,
      payment_method: state.paymentMethod,
      return_base_url: returnBaseUrl,
      items: state.cart.map(it => ({
        product_id: it.product_id, size: it.size, color: it.color, quantity: it.quantity,
      })),
    };

    try {
      let data;
      if (state.mode === 'cloud' && CLOUD_URL) {
        const res = await fetch(CLOUD_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'create_order', ...payload }),
        });
        data = await res.json();
      } else if (state.mode === 'local') {
        const res = await fetch(`${state.apiBase}/api/store/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        data = await res.json();
      } else {
        const totals = getCartTotals();
        data = {
          ok: true,
          order: {
            order_code: `MRK-${Date.now().toString().slice(-6)}`,
            customer_name: customerName,
            payment_method: state.paymentMethod,
            discount_total: totals.discount,
            subtotal_after_discount: totals.total,
          },
          payment: { mode: 'simulated', message: 'Pedido confirmado correctamente.' },
        };
      }

      if (!data.ok) throw new Error(data.error || 'No se pudo procesar tu pedido.');
      if (data.payment?.mode === 'live' && (data.payment?.checkout_url || data.payment?.init_point)) {
        state.cart = []; saveCart(); renderCart();
        window.location.href = data.payment.checkout_url || data.payment.init_point;
        return;
      }

      const purchasedItems = [...state.cart];
      const order = data.order;
      state.cart = []; saveCart(); renderCart();
      if (state.mode !== 'static') await loadCatalog();

      const payLabel = order.payment_method === 'card'
        ? 'Tarjeta de Crédito / Débito'
        : order.payment_method === 'transfer'
          ? 'Transferencia (Alias / CBU / CVU)'
          : 'Mercado Pago';
      const transferDetails = order.payment_method === 'transfer'
        ? [
            state.store?.transfer_alias ? `Alias: ${state.store.transfer_alias}` : '',
            state.store?.transfer_cbu ? `CBU/CVU: ${state.store.transfer_cbu}` : '',
            state.store?.transfer_holder ? `Titular: ${state.store.transfer_holder}` : '',
          ].filter(Boolean).join(' · ')
        : '';

      const receiptPayload = {
        orderCode: order.order_code,
        customerName: order.customer_name,
        customerPhone: payload.customer_phone,
        customerEmail: payload.customer_email,
        deliveryLabel,
        paymentLabel: payLabel,
        transferDetails,
        discountTotal: Number(order.discount_total || 0),
        finalTotal: Number(order.subtotal_after_discount || 0),
        dateLabel: new Date().toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }),
        items: purchasedItems,
      };

      el.checkoutFormView.classList.add('hidden');
      el.checkoutSuccessView.classList.remove('hidden');
      el.successMsg.textContent = data.payment?.message || 'Tu pedido fue confirmado.';
      el.receiptCard.innerHTML = `
        <div class="receipt-row"><span>N° de Pedido</span><strong>${escapeHtml(receiptPayload.orderCode)}</strong></div>
        <div class="receipt-row"><span>Cliente</span><span>${escapeHtml(receiptPayload.customerName)}</span></div>
        <div class="receipt-row"><span>Entrega</span><span>${escapeHtml(receiptPayload.deliveryLabel)}</span></div>
        <div class="receipt-row"><span>Medio de pago</span><span>${escapeHtml(receiptPayload.paymentLabel)}</span></div>
        ${transferDetails ? `<div class="receipt-row"><span>Cuenta</span><span>${escapeHtml(transferDetails)}</span></div>` : ''}
        ${receiptPayload.discountTotal > 0 ? `<div class="receipt-row"><span>Ahorro aplicado</span><span>−${formatARS(receiptPayload.discountTotal)}</span></div>` : ''}
        <div class="receipt-row"><span>Total abonado</span><strong>${formatARS(receiptPayload.finalTotal)}</strong></div>
        <div style="margin-top:14px;">
          <button type="button" id="downloadReceiptPdfBtn" class="btn btn-primary btn-full">
            Descargar comprobante (PDF)
          </button>
        </div>
      `;
      document.getElementById('downloadReceiptPdfBtn')?.addEventListener('click', () => {
        downloadOrderReceiptPdf(receiptPayload);
      });
    } catch (err) {
      el.checkoutError.textContent = err.message;
      el.checkoutError.classList.remove('hidden');
    } finally {
      el.confirmOrderBtn.disabled = false;
      el.confirmOrderBtn.textContent = 'Confirmar y pagar';
    }
  }

  function escapeHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function escapeAttr(s) { return escapeHtml(s).replace(/'/g, '&#39;'); }

  // Generador nativo de comprobante PDF 1.4 (sin librerías externas, descarga directa en PC y celular)
  function pdfEscapeWinAnsi(str) {
    const s = String(str ?? '').replace(/—/g, '-').replace(/−/g, '-').replace(/×/g, 'x');
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const code = s.charCodeAt(i);
      if (code === 0x5c) out += '\\\\';
      else if (code === 0x28) out += '\\(';
      else if (code === 0x29) out += '\\)';
      else if (code >= 0x20 && code <= 0x7e) out += s[i];
      else if (code >= 0xa0 && code <= 0xff) out += '\\' + code.toString(8).padStart(3, '0');
      else out += ' ';
    }
    return out;
  }

  function wrapPdfText(text, maxChars) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const w of words) {
      if ((current + ' ' + w).trim().length > maxChars && current) {
        lines.push(current);
        current = w;
      } else {
        current = (current + ' ' + w).trim();
      }
    }
    if (current) lines.push(current);
    return lines.length ? lines : [''];
  }

  function downloadOrderReceiptPdf(r) {
    const ops = [];
    // Encabezado rosa pastel Meraki (#FFE2EC)
    ops.push('1 0.886 0.925 rg 0 742 595 100 re f');
    ops.push('0.957 0.592 0.698 RG 1.5 w 42 742 m 553 742 l S');
    ops.push('0.33 0.18 0.25 rg');
    ops.push(`BT /F2 22 Tf 46 798 Td (${pdfEscapeWinAnsi('MERAKI INTIMATES')}) Tj ET`);
    ops.push(`BT /F1 10.5 Tf 46 776 Td (${pdfEscapeWinAnsi('COMPROBANTE DE COMPRA')}) Tj ET`);
    ops.push(`BT /F2 12 Tf 410 798 Td (${pdfEscapeWinAnsi('Pedido ' + r.orderCode)}) Tj ET`);
    ops.push(`BT /F1 9.5 Tf 410 778 Td (${pdfEscapeWinAnsi('Fecha: ' + r.dateLabel)}) Tj ET`);

    let y = 708;
    const drawPair = (label, val) => {
      ops.push('0.52 0.38 0.44 rg');
      ops.push(`BT /F2 10 Tf 46 ${y} Td (${pdfEscapeWinAnsi(label)}) Tj ET`);
      ops.push('0.22 0.13 0.18 rg');
      const wrapped = wrapPdfText(val, 58);
      for (const ln of wrapped) {
        ops.push(`BT /F1 10.5 Tf 168 ${y} Td (${pdfEscapeWinAnsi(ln)}) Tj ET`);
        y -= 16;
      }
      y -= 4;
    };

    drawPair('Cliente:', r.customerName);
    if (r.customerPhone) drawPair('Teléfono:', r.customerPhone);
    if (r.customerEmail) drawPair('Email:', r.customerEmail);
    drawPair('Entrega:', r.deliveryLabel);
    drawPair('Medio de pago:', r.paymentLabel);
    if (r.transferDetails) drawPair('Transferir a:', r.transferDetails);

    y -= 8;
    ops.push('0.99 0.94 0.96 rg 42 ' + (y - 8) + ' 511 24 re f');
    ops.push('0.45 0.25 0.33 rg');
    ops.push(`BT /F2 10 Tf 50 ${y} Td (${pdfEscapeWinAnsi('DETALLE DE PRENDAS')}) Tj ET`);
    ops.push(`BT /F2 10 Tf 470 ${y} Td (${pdfEscapeWinAnsi('SUBTOTAL')}) Tj ET`);
    y -= 28;

    for (const it of (r.items || [])) {
      const desc = `${it.quantity}x ${it.name} (Talle ${it.size}, ${it.color})`;
      const lineAmt = formatARS(it.final_price * it.quantity);
      const wrapped = wrapPdfText(desc, 56);
      ops.push('0.22 0.13 0.18 rg');
      wrapped.forEach((ln, idx) => {
        ops.push(`BT /F1 10.5 Tf 50 ${y} Td (${pdfEscapeWinAnsi(ln)}) Tj ET`);
        if (idx === 0) ops.push(`BT /F2 10.5 Tf 466 ${y} Td (${pdfEscapeWinAnsi(lineAmt)}) Tj ET`);
        y -= 16;
      });
      ops.push(`0.96 0.85 0.89 RG 0.6 w 46 ${y + 6} m 549 ${y + 6} l S`);
      y -= 8;
    }

    y -= 8;
    if (r.discountTotal > 0) {
      ops.push('0.55 0.35 0.43 rg');
      ops.push(`BT /F1 10.5 Tf 330 ${y} Td (${pdfEscapeWinAnsi('Ahorro aplicado:')}) Tj ET`);
      ops.push(`BT /F2 10.5 Tf 466 ${y} Td (${pdfEscapeWinAnsi('-' + formatARS(r.discountTotal))}) Tj ET`);
      y -= 20;
    }

    ops.push('1 0.91 0.94 rg 42 ' + (y - 12) + ' 511 34 re f');
    ops.push('0.35 0.17 0.25 rg');
    ops.push(`BT /F2 13 Tf 54 ${y} Td (${pdfEscapeWinAnsi('TOTAL ABONADO')}) Tj ET`);
    ops.push(`BT /F2 14 Tf 454 ${y} Td (${pdfEscapeWinAnsi(formatARS(r.finalTotal))}) Tj ET`);

    // Pie con dirección del local y redes
    ops.push('0.95 0.80 0.86 RG 0.8 w 42 74 m 553 74 l S');
    ops.push('0.52 0.38 0.44 rg');
    ops.push(`BT /F1 9.5 Tf 46 54 Td (${pdfEscapeWinAnsi('Local: ' + PICKUP_ADDRESS + '  |  IG: @merakiintimates_arg')}) Tj ET`);
    ops.push(`BT /F1 9 Tf 46 38 Td (${pdfEscapeWinAnsi('Gracias por elegir Meraki Intimates.')}) Tj ET`);

    const stream = ops.join('\n');
    const objs = [
      '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
      '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
      '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj',
      '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj',
      '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >> endobj',
      `6 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`,
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const o of objs) {
      offsets.push(pdf.length);
      pdf += o + '\n';
    }
    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objs.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

    const blob = new Blob([pdf], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Comprobante-Meraki-${r.orderCode}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast('Comprobante PDF descargado.');
  }
  function formatCatLabel(name) {
    const raw = String(name || '');
    return PAGE_SECTION === 'ninos' ? raw.replace(/\s+Kids$/i, '') : raw;
  }

  // Notificaciones en vivo de novedades y descuentos para visitantes de la web
  let lastStoreEventId = Number(localStorage.getItem('meraki_last_store_event_id') || 0);
  let eventsInitialized = false;

  function updateBellState() {
    if (!el.notifyBellBtn) return;
    const enabled = ('Notification' in window) && Notification.permission === 'granted';
    el.notifyBellBtn.style.color = enabled ? '#D6527E' : '';
    el.notifyBellBtn.title = enabled ? 'Avisos activos (nuevos ingresos y promos)' : 'Activar avisos de novedades y promos';
  }

  el.notifyBellBtn?.addEventListener('click', async () => {
    if (!('Notification' in window)) {
      showToast('Avisos activos en pantalla para novedades y promos.');
      return;
    }
    if (Notification.permission === 'granted') {
      showToast('Ya tenés los avisos de Meraki activados.');
      return;
    }
    const perm = await Notification.requestPermission();
    updateBellState();
    if (perm === 'granted') {
      showToast('Avisos activados: te notificaremos novedades y descuentos.');
      try { new Notification('Meraki Intimates', { body: 'Avisos activados para nuevos ingresos y descuentos.', icon: 'assets/meraki-icon.png' }); } catch {}
    } else {
      showToast('Podés activar avisos desde los permisos del navegador.');
    }
  });

  async function pollStoreEvents() {
    if (state.mode !== 'local') return;
    try {
      const res = await fetch(`${state.apiBase}/api/store/events?since_id=${lastStoreEventId}`, { cache: 'no-store' });
      if (!res.ok) return;
      const json = await res.json();
      if (!json.ok) return;
      if (!eventsInitialized) {
        eventsInitialized = true;
        if (json.latest_id > lastStoreEventId) {
          lastStoreEventId = json.latest_id;
          localStorage.setItem('meraki_last_store_event_id', String(lastStoreEventId));
        }
        return;
      }
      if (Array.isArray(json.events) && json.events.length > 0) {
        for (const ev of json.events) {
          if (ev.id > lastStoreEventId) lastStoreEventId = ev.id;
          showToast(`${ev.title}: ${ev.message}`);
          if (('Notification' in window) && Notification.permission === 'granted') {
            try { new Notification(ev.title, { body: ev.message, icon: 'assets/meraki-icon.png' }); } catch {}
          }
        }
        localStorage.setItem('meraki_last_store_event_id', String(lastStoreEventId));
        loadCatalog();
      }
    } catch {}
  }

  updateBellState();

  // Canal instantáneo SSE (solo en red local para no saturar túneles externos)
  let sseSource = null;
  function connectLiveStream() {
    if (state.mode !== 'local' || state.apiBase || typeof EventSource === 'undefined') return;
    if (sseSource) return;
    try {
      sseSource = new EventSource('/api/store/stream');
      sseSource.onmessage = ev => {
        try {
          const data = JSON.parse(ev.data || '{}');
          if (data.type === 'new_product' || data.type === 'discount_update') {
            loadCatalog();
            if (data.title && data.message) {
              showToast(`${data.title}: ${data.message}`);
              if (('Notification' in window) && Notification.permission === 'granted') {
                try { new Notification(data.title, { body: data.message, icon: 'assets/meraki-icon.png' }); } catch {}
              }
            }
          } else if (data.type === 'catalog_refresh') {
            loadCatalog();
          }
        } catch {}
      };
      sseSource.onerror = () => {
        try { sseSource.close(); } catch {}
        sseSource = null;
        setTimeout(connectLiveStream, 4000);
      };
    } catch {}
  }

  // Eventos de navegación, menú hamburguesa y dropdown Colecciones
  el.openMenuBtn?.addEventListener('click', () => el.menuBackdrop?.classList.remove('hidden'));
  el.closeMenuBtn?.addEventListener('click', () => el.menuBackdrop?.classList.add('hidden'));
  el.menuBackdrop?.addEventListener('click', e => { if (e.target === el.menuBackdrop) el.menuBackdrop.classList.add('hidden'); });
  el.sideCollectionsToggle?.addEventListener('click', () => el.sideCollectionsList?.classList.toggle('hidden'));
  el.sideOffersBtn?.addEventListener('click', () => selectOffers(true));
  el.sideAllBtn?.addEventListener('click', resetAllFilters);

  el.toggleSearchBtn?.addEventListener('click', () => {
    el.searchBarDrop?.classList.toggle('hidden');
    if (!el.searchBarDrop?.classList.contains('hidden')) el.searchInput?.focus();
  });
  el.closeSearchBtn?.addEventListener('click', () => {
    el.searchBarDrop?.classList.add('hidden');
    state.searchQuery = '';
    if (el.searchInput) el.searchInput.value = '';
    renderProducts();
  });

  el.searchInput?.addEventListener('input', () => {
    state.searchQuery = el.searchInput.value;
    renderProducts();
  });
  el.drawerSearchInput?.addEventListener('input', () => {
    state.searchQuery = el.drawerSearchInput.value;
    renderProducts();
  });

  el.collectionsBtn?.addEventListener('click', e => {
    e.stopPropagation();
    const isHidden = el.collectionsMenu.classList.toggle('hidden');
    el.collectionsBtn.classList.toggle('open', !isHidden);
    el.collectionsBtn.setAttribute('aria-expanded', String(!isHidden));
  });
  document.addEventListener('click', e => {
    if (!document.getElementById('collectionsDropdown')?.contains(e.target)) closeDropdown();
  });

  el.offersPillBtn?.addEventListener('click', () => selectOffers(true));
  el.clearFilterPill?.addEventListener('click', resetAllFilters);
  el.resetFiltersBtn?.addEventListener('click', resetAllFilters);
  el.sortSelect?.addEventListener('change', () => { state.sortBy = el.sortSelect.value; renderProducts(); });

  // Paneles clickeables del hero
  document.querySelectorAll('[data-hero-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetName = (btn.dataset.heroFilter || '').toLowerCase();
      const found = state.categories.find(c => c.name.toLowerCase().includes(targetName));
      if (found) selectCategory(found.id, true);
      else document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  el.openCartBtn?.addEventListener('click', () => el.cartBackdrop.classList.remove('hidden'));
  el.closeCartBtn?.addEventListener('click', () => el.cartBackdrop.classList.add('hidden'));
  el.cartBackdrop?.addEventListener('click', e => { if (e.target === el.cartBackdrop) el.cartBackdrop.classList.add('hidden'); });
  el.closeProductModal?.addEventListener('click', () => el.productModalBackdrop.classList.add('hidden'));
  el.productModalBackdrop?.addEventListener('click', e => { if (e.target === el.productModalBackdrop) el.productModalBackdrop.classList.add('hidden'); });
  el.modalQtyMinus?.addEventListener('click', () => { if (state.modalQty > 1) { state.modalQty--; el.modalQtyVal.textContent = String(state.modalQty); } });
  el.modalQtyPlus?.addEventListener('click', () => { const max = state.modalProduct?.stock || 1; if (state.modalQty < max) { state.modalQty++; el.modalQtyVal.textContent = String(state.modalQty); } });
  el.modalAddBtn?.addEventListener('click', () => {
    if (!state.modalProduct) return;
    addToCart(state.modalProduct, state.modalSize, state.modalColor, state.modalQty);
    el.productModalBackdrop.classList.add('hidden');
  });
  el.goToCheckoutBtn?.addEventListener('click', openCheckout);
  el.closeCheckoutModal?.addEventListener('click', () => el.checkoutBackdrop.classList.add('hidden'));
  el.continueShoppingBtn?.addEventListener('click', () => el.checkoutBackdrop.classList.add('hidden'));

  document.querySelectorAll('.delivery-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.delivery-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      state.deliveryMethod = opt.dataset.delivery || 'pickup';
      if (state.deliveryMethod === 'shipping') {
        el.deliveryAddressField?.classList.remove('hidden');
        el.custAddress?.focus();
      } else {
        el.deliveryAddressField?.classList.add('hidden');
      }
    });
  });

  document.querySelectorAll('.pay-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.pay-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      state.paymentMethod = opt.dataset.method;
      const isLiveMp = state.store?.mp_mode === 'live';
      // En modo Mercado Pago real, Tarjeta también se paga seguro en Mercado Pago (Visa, MC, Amex, Débito sin cuenta)
      el.cardFieldsBox?.classList.toggle('hidden', state.paymentMethod !== 'card' || isLiveMp);
      el.mpInfoBox?.classList.toggle('hidden', !(state.paymentMethod === 'mercadopago' || (state.paymentMethod === 'card' && isLiveMp)));
      el.transferInfoBox?.classList.toggle('hidden', state.paymentMethod !== 'transfer');
      if (isLiveMp && state.paymentMethod === 'card' && el.mpModeDesc) {
        el.mpModeDesc.textContent = 'Al confirmar, te llevamos a Mercado Pago para pagar con tu tarjeta de Crédito o Débito (no necesitás cuenta).';
      } else if (isLiveMp && state.paymentMethod === 'mercadopago' && el.mpModeDesc) {
        el.mpModeDesc.textContent = 'Al confirmar, te llevamos a Mercado Pago para completar el pago de forma segura.';
      }
    });
  });

  // Aviso al volver desde Mercado Pago Checkout Pro
  const urlParams = new URLSearchParams(window.location.search);
  const mpBack = urlParams.get('checkout');
  const mpOrder = urlParams.get('order');
  if (mpBack === 'success') {
    showToast(`¡Pago aprobado en Mercado Pago${mpOrder ? ` (${mpOrder})` : ''}!`);
  } else if (mpBack === 'pending') {
    showToast(`Pago pendiente de acreditación${mpOrder ? ` (${mpOrder})` : ''}.`);
  } else if (mpBack === 'failure') {
    showToast('El pago en Mercado Pago no se completó. Podés intentar nuevamente.');
  }

  el.cardNumber?.addEventListener('input', () => {
    const d = el.cardNumber.value.replace(/\D/g, '').slice(0, 16);
    const g = d.replace(/(.{4})/g, '$1 ').trim();
    el.cardNumber.value = g;
    el.vcNumberPreview.textContent = g || '•••• •••• •••• 4242';
  });
  el.cardExp?.addEventListener('input', () => {
    const d = el.cardExp.value.replace(/\D/g, '').slice(0, 4);
    el.cardExp.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    el.vcExpPreview.textContent = el.cardExp.value || '12/28';
  });
  el.custName?.addEventListener('input', () => {
    el.vcHolderPreview.textContent = (el.custName.value.trim() || 'TITULAR DE TARJETA').toUpperCase();
  });
  el.checkoutForm?.addEventListener('submit', submitOrder);

  loadCatalog({ instantFirst: true }).then(() => {
    connectLiveStream();
    if (!state.apiBase) pollStoreEvents();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && state.mode !== 'static') loadCatalog();
  });
  setInterval(() => { if (state.mode === 'local' && !state.apiBase) loadCatalog(); }, 15000);
  setInterval(() => { if (state.mode === 'local' && !state.apiBase && !sseSource) pollStoreEvents(); }, 6000);
})();
