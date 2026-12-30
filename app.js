(() => {
  const CART_KEY = 'meraki_intimates_cart_v1';
  const CLOUD_URL = (window.MERAKI_CONFIG?.GOOGLE_CLOUD_URL || '').trim();

  const FALLBACK_CATALOG = {
    store: {
      name: 'Meraki Intimates',
      tagline: 'Lencería de autor para adultos y ropa interior de algodón suave para niños, pensada para sentirse cómodos todos los días.',
      whatsapp_number: '',
    },
    categories: [
      { id: 1, name: 'Conjuntos', section: 'adultos', discount_percent: 10 },
      { id: 2, name: 'Corpiños', section: 'adultos', discount_percent: 0 },
      { id: 3, name: 'Bombachas', section: 'adultos', discount_percent: 15 },
      { id: 4, name: 'Bodys', section: 'adultos', discount_percent: 0 },
      { id: 5, name: 'Lencería Nocturna', section: 'adultos', discount_percent: 5 },
      { id: 6, name: 'Ropa Interior Niños', section: 'ninos', discount_percent: 10 },
      { id: 7, name: 'Conjuntos Juveniles', section: 'ninos', discount_percent: 0 },
      { id: 8, name: 'Pijamas Niños', section: 'ninos', discount_percent: 15 },
    ],
    products: [
      { id: 1, category_id: 1, category_name: 'Conjuntos', section: 'adultos', category_discount_percent: 10, name: 'Conjunto Aurelia Encaje Rosa', description: 'Bralette triangulito de encaje francés sin aro con breteles regulables y colaless haciendo juego.', price: 34900, final_price: 31410, stock: 18, sizes: ['85', '90', '95', '100'], colors: ['Rosa Meraki', 'Negro', 'Marfil'], image_url: 'assets/sample-aurelia.png' },
      { id: 2, category_id: 1, category_name: 'Conjuntos', section: 'adultos', category_discount_percent: 10, name: 'Conjunto Alma Tul Botánico', description: 'Tul plumeti respirable con detalles de puntilla artesanal y regulador hipoalergénico.', price: 36500, final_price: 32850, stock: 14, sizes: ['85', '90', '95', '100'], colors: ['Verde Oliva', 'Negro', 'Rosa'], image_url: 'assets/sample-alma.png' },
      { id: 3, category_id: 4, category_name: 'Bodys', section: 'adultos', category_discount_percent: 0, name: 'Body Selene Encaje Floral', description: 'Body de encaje elastizado con escote en V y forro suave en zona íntima.', price: 44500, final_price: 44500, stock: 11, sizes: ['S', 'M', 'L', 'XL'], colors: ['Rosa Pastel', 'Negro', 'Crudo'], image_url: 'assets/sample-selene.png' },
      { id: 4, category_id: 2, category_name: 'Corpiños', section: 'adultos', category_discount_percent: 0, name: 'Bralette Brisa Microfibra Soft', description: 'Microfibra segunda piel sin costuras visibles, ideal para usar todos los días.', price: 22900, final_price: 22900, stock: 25, sizes: ['85', '90', '95', '100', '105'], colors: ['Salvia', 'Nude', 'Negro'], image_url: 'assets/sample-brisa.png' },
      { id: 5, category_id: 3, category_name: 'Bombachas', section: 'adultos', category_discount_percent: 15, name: 'Pack x3 Colaless Encaje Suave', description: 'Tres colaless con cintura de encaje que no marca la ropa y refuerzo 100% algodón.', price: 21500, final_price: 18275, stock: 30, sizes: ['S', 'M', 'L', 'XL'], colors: ['Rosa & Salvia', 'Negro'], image_url: 'assets/sample-pack.png' },
      { id: 6, category_id: 5, category_name: 'Lencería Nocturna', section: 'adultos', category_discount_percent: 5, name: 'Bata & Camisón Satén Salvia', description: 'Set de camisón lencero con caída fluida en satén sedoso y bata corta con lazo a tono.', price: 54000, final_price: 51300, stock: 9, sizes: ['S', 'M', 'L'], colors: ['Salvia', 'Perla', 'Rosa'], image_url: 'assets/sample-saten.png' },
      { id: 7, category_id: 6, category_name: 'Ropa Interior Niños', section: 'ninos', category_discount_percent: 10, name: 'Pack x3 Bombachitas Algodón Soft', description: 'Pack de 3 prendas 100% algodón peinado con elástico suave que no aprieta ni irrita la piel.', price: 15900, final_price: 14310, stock: 28, sizes: ['4', '6', '8', '10', '12'], colors: ['Rosa Pastel', 'Verde Salvia', 'Blanco'], image_url: 'assets/sample-kids-1.png' },
      { id: 8, category_id: 7, category_name: 'Conjuntos Juveniles', section: 'ninos', category_discount_percent: 0, name: 'Conjunto Top & Culotte Algodón Kids', description: 'Top sin costuras con bretel cómodo y culotte a tono para moverse con total libertad.', price: 19500, final_price: 19500, stock: 20, sizes: ['8', '10', '12', '14'], colors: ['Rosa Meraki', 'Salvia', 'Crudo'], image_url: 'assets/sample-kids-2.png' },
      { id: 9, category_id: 8, category_name: 'Pijamas Niños', section: 'ninos', category_discount_percent: 15, name: 'Pijama Botánico Algodón 2 Piezas', description: 'Remera de manga corta y short de algodón respirable con cintura elástica súper suave.', price: 27900, final_price: 23715, stock: 16, sizes: ['4', '6', '8', '10', '12', '14'], colors: ['Verde Oliva', 'Rosa Claro'], image_url: 'assets/sample-kids-3.png' },
    ],
  };

  const state = {
    mode: 'local',
    store: null,
    categories: [],
    products: [],
    selectedSection: 'all', // 'all' | 'adultos' | 'ninos'
    selectedCategory: 'all',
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
    promoBarText: document.getElementById('promoBarText'),
    storeTagline: document.getElementById('storeTagline'),
    footerWhatsapp: document.getElementById('footerWhatsapp'),
    footerYear: document.getElementById('footerYear'),
    countAdultos: document.getElementById('countAdultos'),
    countNinos: document.getElementById('countNinos'),
    cardSectionAdultos: document.getElementById('cardSectionAdultos'),
    cardSectionNinos: document.getElementById('cardSectionNinos'),
    categoryPills: document.getElementById('categoryPills'),
    productGrid: document.getElementById('productGrid'),
    catalogCount: document.getElementById('catalogCount'),
    emptyState: document.getElementById('emptyState'),
    searchInput: document.getElementById('searchInput'),
    sortSelect: document.getElementById('sortSelect'),
    refreshCatalogBtn: document.getElementById('refreshCatalogBtn'),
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
    toast: document.getElementById('toast'),
  };

  el.footerYear.textContent = String(new Date().getFullYear());

  function formatARS(num) {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(Number(num || 0));
  }

  function resolveImg(url) {
    if (!url) return 'assets/sample-aurelia.png';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('assets/')) return url;
    if (state.mode === 'static' && url.startsWith('/uploads/')) return 'assets/' + url.split('/').pop();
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

  function setSection(section, scrollToCatalog = false) {
    state.selectedSection = section;
    state.selectedCategory = 'all';

    el.cardSectionAdultos.classList.toggle('active', section === 'adultos' || section === 'all');
    el.cardSectionNinos.classList.toggle('active', section === 'ninos');

    document.querySelectorAll('[data-section-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sectionTab === section);
    });

    renderCategories();
    renderProducts();
    if (scrollToCatalog) {
      document.getElementById('secciones')?.scrollIntoView({ behavior: 'smooth' });
    }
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

    if (!data) { state.mode = 'static'; data = FALLBACK_CATALOG; }

    state.store = data.store || FALLBACK_CATALOG.store;
    state.categories = (data.categories || []).map(c => ({ ...c, section: c.section || 'adultos' }));
    const catSecMap = new Map(state.categories.map(c => [c.id, c.section]));
    const rawProds = (data.products && data.products.length) ? data.products : (state.mode === 'static' ? FALLBACK_CATALOG.products : []);
    state.products = rawProds.map(p => ({ ...p, section: p.section || catSecMap.get(p.category_id) || 'adultos' }));

    if (state.store?.tagline) el.storeTagline.textContent = state.store.tagline;
    if (state.store?.whatsapp_number) el.footerWhatsapp.textContent = `WhatsApp: ${state.store.whatsapp_number}`;

    const promoCats = state.categories.filter(c => Number(c.discount_percent) > 0);
    if (promoCats.length > 0) {
      el.promoBarText.textContent = 'PROMOS ACTIVAS  —  ' + promoCats.map(c => `${c.name}: ${c.discount_percent}% OFF`).join('  ·  ');
    }

    const adultosCount = state.products.filter(p => p.section === 'adultos').length;
    const ninosCount = state.products.filter(p => p.section === 'ninos').length;
    el.countAdultos.textContent = `${adultosCount} prendas disponibles →`;
    el.countNinos.textContent = `${ninosCount} prendas disponibles →`;

    syncCartWithCatalog();
    renderCategories();
    renderProducts();
    renderCart();
  }

  function syncCartWithCatalog() {
    const byId = new Map(state.products.map(p => [p.id, p]));
    state.cart = state.cart.filter(item => byId.has(item.product_id)).map(item => {
      const p = byId.get(item.product_id);
      return {
        ...item, name: p.name, image_url: p.image_url, price: p.price,
        final_price: p.final_price, discount_percent: p.category_discount_percent,
        max_stock: p.stock, quantity: Math.min(item.quantity, Math.max(1, p.stock)),
      };
    });
    saveCart();
  }

  function renderCategories() {
    const visibleCats = state.selectedSection === 'all'
      ? state.categories
      : state.categories.filter(c => c.section === state.selectedSection);

    const pills = [
      `<button type="button" class="cat-pill ${state.selectedCategory === 'all' ? 'active' : ''}" data-cat="all">
        Todas
      </button>`,
    ];
    for (const c of visibleCats) {
      const isActive = String(state.selectedCategory) === String(c.id);
      const offBadge = c.discount_percent > 0 ? `<span class="pill-off">${c.discount_percent}% OFF</span>` : '';
      pills.push(
        `<button type="button" class="cat-pill ${isActive ? 'active' : ''}" data-cat="${c.id}">
          ${escapeHtml(c.name)} ${offBadge}
        </button>`
      );
    }
    el.categoryPills.innerHTML = pills.join('');
    el.categoryPills.querySelectorAll('.cat-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedCategory = btn.dataset.cat;
        renderCategories();
        renderProducts();
      });
    });
  }

  function getFilteredProducts() {
    let list = [...state.products];
    if (state.selectedSection !== 'all') {
      list = list.filter(p => p.section === state.selectedSection);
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
    const secLabel = state.selectedSection === 'adultos' ? ' en Adultos' : state.selectedSection === 'ninos' ? ' en Niños' : '';
    el.catalogCount.textContent = list.length === 1 ? `1 prenda disponible${secLabel}` : `${list.length} prendas disponibles${secLabel}`;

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
      const secText = p.section === 'ninos' ? 'Niños' : 'Adultos';
      return `
        <article class="product-card">
          <div class="product-media" data-open="${p.id}">
            <img src="${escapeAttr(imgSrc)}" alt="${escapeAttr(p.name)}" loading="lazy" />
            ${hasDiscount ? `<span class="discount-tag">${p.category_discount_percent}% OFF</span>` : ''}
            <span class="section-badge ${p.section}">${secText}</span>
            <span class="stock-tag">${outOfStock ? 'Sin stock' : `Stock: ${p.stock}`}</span>
          </div>
          <div class="product-body">
            <span class="product-cat-label">${escapeHtml(p.category_name)}</span>
            <h3 class="product-title" data-open="${p.id}">${escapeHtml(p.name)}</h3>
            <p class="product-desc-short">${escapeHtml(p.description || 'Diseño Meraki Intimates.')}</p>
            <div class="product-price-row">
              <span class="price-current">${formatARS(p.final_price)}</span>
              ${hasDiscount ? `<span class="price-old">${formatARS(p.price)}</span>` : ''}
            </div>
            <div class="card-actions">
              <button class="btn btn-primary btn-card-add" type="button" data-quick-add="${p.id}" ${outOfStock ? 'disabled' : ''}>
                ${outOfStock ? 'Agotado' : '+ Al carrito'}
              </button>
              <button class="btn-card-view" type="button" data-open="${p.id}">Ver</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    el.productGrid.querySelectorAll('[data-open]').forEach(node => {
      node.addEventListener('click', () => {
        const p = state.products.find(x => x.id === Number(node.dataset.open));
        if (p) openProductModal(p);
      });
    });
    el.productGrid.querySelectorAll('[data-quick-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.products.find(x => x.id === Number(btn.dataset.quickAdd));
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
    el.modalCategory.textContent = `${p.section === 'ninos' ? 'NIÑOS' : 'ADULTOS'} · ${p.category_name}`;
    el.modalTitle.textContent = p.name;
    el.modalDescription.textContent = p.description || 'Prenda Meraki Intimates.';
    el.modalPriceFinal.textContent = formatARS(p.final_price);

    if (p.category_discount_percent > 0) {
      el.modalPriceOld.textContent = formatARS(p.price);
      el.modalPriceOld.classList.remove('hidden');
      el.modalDiscountTag.textContent = `${p.category_discount_percent}% OFF`;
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
      el.cartItemsContainer.innerHTML = `<div class="cart-empty"><p>Tu carrito está vacío.</p><small>Elegí tus prendas favoritas para empezar.</small></div>`;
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

      const order = data.order;
      state.cart = []; saveCart(); renderCart();
      if (state.mode !== 'static') await loadCatalog();

      el.checkoutFormView.classList.add('hidden');
      el.checkoutSuccessView.classList.remove('hidden');
      el.successMsg.textContent = data.payment?.message || 'Tu pedido fue confirmado.';
      el.receiptCard.innerHTML = `
        <div class="receipt-row"><span>N° de Pedido</span><strong>${escapeHtml(order.order_code)}</strong></div>
        <div class="receipt-row"><span>Cliente</span><span>${escapeHtml(order.customer_name)}</span></div>
        <div class="receipt-row"><span>Medio de pago</span><span>${order.payment_method === 'card' ? 'Tarjeta de Crédito/Débito' : 'Mercado Pago'}</span></div>
        ${order.discount_total > 0 ? `<div class="receipt-row"><span>Ahorro aplicado</span><span>−${formatARS(order.discount_total)}</span></div>` : ''}
        <div class="receipt-row"><span>Total abonado</span><span>${formatARS(order.subtotal_after_discount)}</span></div>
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

  // Eventos de secciones Adultos / Niños
  document.querySelectorAll('[data-section-btn]').forEach(b => {
    b.addEventListener('click', () => setSection(b.dataset.sectionBtn, false));
  });
  document.querySelectorAll('[data-section-tab]').forEach(b => {
    b.addEventListener('click', () => setSection(b.dataset.sectionTab, false));
  });
  document.querySelectorAll('[data-jump-section]').forEach(b => {
    b.addEventListener('click', () => setSection(b.dataset.jumpSection, true));
  });
  document.querySelectorAll('[data-nav-section]').forEach(a => {
    a.addEventListener('click', () => setSection(a.dataset.navSection, false));
  });

  el.searchInput.addEventListener('input', () => { state.searchQuery = el.searchInput.value; renderProducts(); });
  el.sortSelect.addEventListener('change', () => { state.sortBy = el.sortSelect.value; renderProducts(); });
  el.refreshCatalogBtn.addEventListener('click', () => loadCatalog().then(() => showToast('Catálogo actualizado')));
  el.resetFiltersBtn.addEventListener('click', () => {
    state.selectedSection = 'all'; state.selectedCategory = 'all'; state.searchQuery = ''; el.searchInput.value = '';
    setSection('all', false);
  });

  el.openCartBtn.addEventListener('click', () => el.cartBackdrop.classList.remove('hidden'));
  el.closeCartBtn.addEventListener('click', () => el.cartBackdrop.classList.add('hidden'));
  el.cartBackdrop.addEventListener('click', e => { if (e.target === el.cartBackdrop) el.cartBackdrop.classList.add('hidden'); });
  el.closeProductModal.addEventListener('click', () => el.productModalBackdrop.classList.add('hidden'));
  el.productModalBackdrop.addEventListener('click', e => { if (e.target === el.productModalBackdrop) el.productModalBackdrop.classList.add('hidden'); });
  el.modalQtyMinus.addEventListener('click', () => { if (state.modalQty > 1) { state.modalQty--; el.modalQtyVal.textContent = String(state.modalQty); } });
  el.modalQtyPlus.addEventListener('click', () => { const max = state.modalProduct?.stock || 1; if (state.modalQty < max) { state.modalQty++; el.modalQtyVal.textContent = String(state.modalQty); } });
  el.modalAddBtn.addEventListener('click', () => {
    if (!state.modalProduct) return;
    addToCart(state.modalProduct, state.modalSize, state.modalColor, state.modalQty);
    el.productModalBackdrop.classList.add('hidden');
  });
  el.goToCheckoutBtn.addEventListener('click', openCheckout);
  el.closeCheckoutModal.addEventListener('click', () => el.checkoutBackdrop.classList.add('hidden'));
  el.continueShoppingBtn.addEventListener('click', () => el.checkoutBackdrop.classList.add('hidden'));

  document.querySelectorAll('.pay-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.pay-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      state.paymentMethod = opt.dataset.method;
      if (state.paymentMethod === 'card') { el.cardFieldsBox.classList.remove('hidden'); el.mpInfoBox.classList.add('hidden'); }
      else { el.cardFieldsBox.classList.add('hidden'); el.mpInfoBox.classList.remove('hidden'); }
    });
  });

  el.cardNumber.addEventListener('input', () => {
    const d = el.cardNumber.value.replace(/\D/g, '').slice(0, 16);
    const g = d.replace(/(.{4})/g, '$1 ').trim();
    el.cardNumber.value = g;
    el.vcNumberPreview.textContent = g || '•••• •••• •••• 4242';
  });
  el.cardExp.addEventListener('input', () => {
    const d = el.cardExp.value.replace(/\D/g, '').slice(0, 4);
    el.cardExp.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    el.vcExpPreview.textContent = el.cardExp.value || '12/28';
  });
  el.custName.addEventListener('input', () => {
    el.vcHolderPreview.textContent = (el.custName.value.trim() || 'TITULAR DE TARJETA').toUpperCase();
  });
  el.checkoutForm.addEventListener('submit', submitOrder);

  loadCatalog();
  setInterval(() => { if (state.mode !== 'static') loadCatalog(); }, 30000);
})();
