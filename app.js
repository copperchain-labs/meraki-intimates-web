(() => {
  const CART_KEY = 'meraki_intimates_cart_v1';
  const CLOUD_URL = (window.MERAKI_CONFIG?.GOOGLE_CLOUD_URL || '').trim();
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
    custName: document.getElementById('custName'),
    custEmail: document.getElementById('custEmail'),
    custPhone: document.getElementById('custPhone'),
    custAddress: document.getElementById('custAddress'),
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

  async function loadCatalog() {
    let data = null;

    if (CLOUD_URL) {
      try {
        const res = await fetch(`${CLOUD_URL}?action=catalog`, { cache: 'no-store' });
        const json = await res.json();
        if (json.ok) { state.mode = 'cloud'; data = json; }
      } catch {}
    }

    if (!data && !window.location.hostname.endsWith('github.io')) {
      try {
        const res = await fetch('/api/store/catalog', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json.ok) { state.mode = 'local'; data = json; }
        }
      } catch {}
    }

    if (!data) {
      try {
        const res = await fetch(`./catalog.json?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json.ok) { state.mode = 'static'; data = json; }
        }
      } catch {}
    }

    if (!data) { state.mode = 'static'; data = FALLBACK_CATALOG; }

    state.store = data.store || FALLBACK_CATALOG.store;
    state.allCategories = (data.categories || []).map(c => ({ ...c, section: c.section || 'adultos' }));
    const catSecMap = new Map(state.allCategories.map(c => [c.id, c.section]));
    const rawProds = (data.products && data.products.length) ? data.products : (state.mode === 'static' ? FALLBACK_CATALOG.products : []);
    state.allProducts = rawProds.map(p => ({ ...p, section: p.section || catSecMap.get(p.category_id) || 'adultos' }));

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
      const outOfStock = p.stock <= 0;
      return `
        <article class="product-card">
          <div class="product-media" data-open="${p.id}">
            <img src="${escapeAttr(imgSrc)}" alt="${escapeAttr(p.name)}" loading="lazy" />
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

    el.confirmOrderBtn.disabled = true;
    el.confirmOrderBtn.textContent = 'Procesando pago...';

    const payload = {
      customer_name: customerName,
      customer_email: el.custEmail.value.trim(),
      customer_phone: el.custPhone.value.trim(),
      shipping_address: el.custAddress.value.trim(),
      payment_method: state.paymentMethod,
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
        const res = await fetch('/api/store/orders', {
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
      if (data.payment?.mode === 'live' && data.payment?.init_point) {
        window.location.href = data.payment.init_point;
        return;
      }

      const purchasedItems = [...state.cart];
      const order = data.order;
      state.cart = []; saveCart(); renderCart();
      if (state.mode !== 'static') await loadCatalog();

      const waDigits = String(state.store?.whatsapp_number || '5493644350481').replace(/\D/g, '');
      const itemsText = purchasedItems.map(it => `• ${it.quantity}× ${it.name} (Talle ${it.size}, ${it.color}) — ${formatARS(it.final_price * it.quantity)}`).join('\n');
      const waMsg = `Hola Meraki Intimates! Acabo de confirmar mi pedido *${order.order_code}*:\n${itemsText}\n\nTotal: *${formatARS(order.subtotal_after_discount)}*\nPago: ${order.payment_method === 'card' ? 'Tarjeta' : 'Mercado Pago'}\nCliente: ${order.customer_name}`;
      const waOrderUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(waMsg)}`;

      el.checkoutFormView.classList.add('hidden');
      el.checkoutSuccessView.classList.remove('hidden');
      el.successMsg.textContent = data.payment?.message || 'Tu pedido fue confirmado.';
      el.receiptCard.innerHTML = `
        <div class="receipt-row"><span>N° de Pedido</span><strong>${escapeHtml(order.order_code)}</strong></div>
        <div class="receipt-row"><span>Cliente</span><span>${escapeHtml(order.customer_name)}</span></div>
        <div class="receipt-row"><span>Medio de pago</span><span>${order.payment_method === 'card' ? 'Tarjeta de Crédito/Débito' : 'Mercado Pago'}</span></div>
        ${order.discount_total > 0 ? `<div class="receipt-row"><span>Ahorro aplicado</span><span>−${formatARS(order.discount_total)}</span></div>` : ''}
        <div class="receipt-row"><span>Total abonado</span><span>${formatARS(order.subtotal_after_discount)}</span></div>
        <div style="margin-top:14px;">
          <a href="${escapeAttr(waOrderUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-full" style="text-decoration:none;display:inline-flex;justify-content:center;">
            Enviar comprobante por WhatsApp
          </a>
        </div>
      `;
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

  // Canal instantáneo SSE: apenas subís o editás una prenda en la app, aparece al instante en la web
  let sseSource = null;
  function connectLiveStream() {
    if (window.location.hostname.endsWith('github.io') || typeof EventSource === 'undefined') return;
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
      const res = await fetch(`/api/store/events?since_id=${lastStoreEventId}`, { cache: 'no-store' });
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

  // Canal instantáneo SSE: apenas subís o editás una prenda en la app, aparece al instante en la web
  let sseSource = null;
  function connectLiveStream() {
    if (window.location.hostname.endsWith('github.io') || typeof EventSource === 'undefined') return;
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

  document.querySelectorAll('.pay-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.pay-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      state.paymentMethod = opt.dataset.method;
      if (state.paymentMethod === 'card') { el.cardFieldsBox.classList.remove('hidden'); el.mpInfoBox.classList.add('hidden'); }
      else { el.cardFieldsBox.classList.add('hidden'); el.mpInfoBox.classList.remove('hidden'); }
    });
  });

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

  loadCatalog();
  connectLiveStream();
  pollStoreEvents();
  setInterval(() => { if (state.mode !== 'static') loadCatalog(); }, 15000);
  setInterval(() => { if (!sseSource) pollStoreEvents(); }, 6000);
})();
