/**
 * ============================================================
 *  MASTOUR CAMP — app.js
 *  Handles: Splash Screen, Navbar, Scroll FX, Branch Picker,
 *           Product Render, Search & Filter, Qty Controls,
 *           Real-time Totals, WhatsApp Checkout, Toast System
 * ============================================================
 */

/* ── CONSTANTS ──────────────────────────────────────────────── */
const STORAGE_KEY_BRANCH   = 'mastour_branch';
const STORAGE_KEY_DURATION = 'mastour_duration';
const WA_NUMBER            = '6281234567890'; // Ganti dengan nomor WhatsApp aktif
const DEPOSIT_PERCENT      = 0.3;             // 30% deposit dari total

/* ── DOM READY ──────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initSplashScreen();
  initNavbar();
  initScrollReveal();
  initSmoothScroll();

  // Halaman-spesifik: cek body ID atau path
  const isRental = document.body.id === 'rental-page'
    || window.location.pathname.includes('rental');

  if (isRental) {
    initRentalPage();
  } else {
    initHomePage();
  }
});

/* ══════════════════════════════════════════════════════════════
   1. SPLASH SCREEN
   Muncul 2-3 detik lalu fade out dengan animasi CSS
   ══════════════════════════════════════════════════════════════ */
function initSplashScreen() {
  const splash = document.getElementById('splash-screen');
  if (!splash) return;

  // Setelah animasi CSS selesai (2.4s delay + 0.6s duration = 3s),
  // hapus dari DOM agar tidak memblokir klik
  splash.addEventListener('animationend', () => {
    splash.classList.add('hidden');
  });
}

/* ══════════════════════════════════════════════════════════════
   2. NAVBAR
   - Scroll effect: tambah class 'scrolled' saat scroll > 50px
   - Mobile hamburger toggle
   - Tandai link aktif berdasarkan path saat ini
   ══════════════════════════════════════════════════════════════ */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const hamburger    = navbar.querySelector('.nav-hamburger');
  const mobileMenu   = document.getElementById('nav-mobile');
  const mobileLinks  = mobileMenu ? mobileMenu.querySelectorAll('a') : [];

  // ── Scroll effect
  const handleScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // run once on load

  // ── Mobile hamburger
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Tutup menu saat link diklik
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // ── Tandai link aktif
  const currentPath = window.location.pathname;
  const allNavLinks = navbar.querySelectorAll('.nav-links a, #nav-mobile a');
  allNavLinks.forEach(link => {
    const linkPath = new URL(link.href, window.location.origin).pathname;
    if (linkPath === currentPath || (currentPath === '/' && linkPath.includes('index'))) {
      link.classList.add('active');
    }
  });
}

/* ══════════════════════════════════════════════════════════════
   3. SCROLL REVEAL
   Menggunakan IntersectionObserver untuk animasi masuk
   ══════════════════════════════════════════════════════════════ */
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal, .reveal-stagger');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target); // Trigger hanya sekali
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -48px 0px'
  });

  targets.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════════════════════════════
   4. SMOOTH SCROLL untuk anchor links
   ══════════════════════════════════════════════════════════════ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 80; // tinggi navbar
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ══════════════════════════════════════════════════════════════
   5. HOME PAGE LOGIC
   - Branch cards interaktif
   - Parallax ringan pada hero background
   ══════════════════════════════════════════════════════════════ */
function initHomePage() {
  initBranchCards();
  initHeroParallax();
}

/**
 * Branch cards pada home page.
 * Klik → simpan ke localStorage → reflect active state.
 */
function initBranchCards() {
  const cards = document.querySelectorAll('.branch-card');
  if (!cards.length) return;

  const savedBranch = localStorage.getItem(STORAGE_KEY_BRANCH);

  cards.forEach(card => {
    const branchId = card.dataset.branch;

    // Restore pilihan tersimpan
    if (savedBranch && branchId === savedBranch) {
      card.classList.add('active');
    }

    card.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      localStorage.setItem(STORAGE_KEY_BRANCH, branchId);
      showToast(`Cabang ${card.querySelector('.branch-name').textContent} dipilih`, 'success');
    });
  });
}

/**
 * Efek parallax ringan pada hero background saat scroll.
 * Hanya dijalankan di desktop (≥768px) untuk performa.
 */
function initHeroParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg || window.innerWidth < 768) return;

  // Tandai sebagai loaded supaya CSS scale-down transition berjalan
  requestAnimationFrame(() => heroBg.classList.add('loaded'));

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    heroBg.style.transform = `scale(1) translateY(${scrolled * 0.3}px)`;
  }, { passive: true });
}

/* ══════════════════════════════════════════════════════════════
   6. RENTAL PAGE LOGIC
   ══════════════════════════════════════════════════════════════ */
function initRentalPage() {
  // Pastikan products.js sudah di-load dan variabel 'products' tersedia
  if (typeof products === 'undefined') {
    console.error('products.js belum di-load atau variabel "products" tidak ditemukan.');
    return;
  }

  // State terpusat
  const state = {
    branch:   localStorage.getItem(STORAGE_KEY_BRANCH) || '',
    duration: parseInt(localStorage.getItem(STORAGE_KEY_DURATION) || '1', 10),
    search:   '',
    category: 'all',
    cart:     {} // { productId: qty }
  };

  // ── Inisialisasi sub-modul
  initBranchSelector(state);
  initDurationControl(state);
  initSearchFilter(state);
  renderProducts(state);
  updateOrderSummary(state);
}

/* ── 6a. BRANCH SELECTOR ──────────────────────────────────────
   Dropdown pemilih cabang di halaman rental.
   Sinkron dengan localStorage.
*/
function initBranchSelector(state) {
  const select = document.getElementById('branch-select');
  if (!select) return;

  // Restore nilai tersimpan
  if (state.branch) select.value = state.branch;

  select.addEventListener('change', () => {
    state.branch = select.value;
    localStorage.setItem(STORAGE_KEY_BRANCH, state.branch);
    updateOrderSummary(state);
  });
}

/* ── 6b. DURATION CONTROL ─────────────────────────────────────
   Tombol + / - untuk mengatur durasi sewa (hari).
   Minimum 1 hari, tidak ada maksimum keras.
*/
function initDurationControl(state) {
  const display  = document.getElementById('duration-display');
  const btnMinus = document.getElementById('dur-minus');
  const btnPlus  = document.getElementById('dur-plus');
  if (!display || !btnMinus || !btnPlus) return;

  const render = () => {
    display.textContent  = `${state.duration} Hari`;
    btnMinus.disabled    = state.duration <= 1;

    // Simpan ke localStorage
    localStorage.setItem(STORAGE_KEY_DURATION, state.duration);

    // Recalculate semua produk yang sudah dipilih
    recalculateAllSubtotals(state);
    updateOrderSummary(state);
  };

  btnMinus.addEventListener('click', () => {
    if (state.duration > 1) { state.duration--; render(); }
  });

  btnPlus.addEventListener('click', () => {
    state.duration++;
    render();
  });

  render(); // initial
}

/* ── 6c. SEARCH & FILTER ──────────────────────────────────────
   Realtime search + filter kategori via chips.
*/
function initSearchFilter(state) {
  const searchInput = document.getElementById('search-input');
  const chips       = document.querySelectorAll('.chip[data-category]');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.search = searchInput.value.trim().toLowerCase();
      renderProducts(state);
    });
  }

  chips.forEach(chip => {
    // Set active state awal
    if (chip.dataset.category === 'all') chip.classList.add('active');

    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.category = chip.dataset.category;
      renderProducts(state);
    });
  });
}

/* ── 6d. RENDER PRODUCTS ──────────────────────────────────────
   Render kartu produk ke DOM berdasarkan state filter & search.
*/
function renderProducts(state) {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  // Filter produk
  const filtered = products.filter(p => {
    const matchCat    = state.category === 'all' || p.category === state.category;
    const matchSearch = !state.search
      || p.name.toLowerCase().includes(state.search)
      || (p.description && p.description.toLowerCase().includes(state.search))
      || p.category.toLowerCase().includes(state.search);
    return matchCat && matchSearch;
  });

  // Empty state
  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <h3>Produk tidak ditemukan</h3>
        <p>Coba gunakan kata kunci lain atau reset filter.</p>
      </div>`;
    return;
  }

  // Build HTML
  grid.innerHTML = filtered.map(p => buildProductCard(p, state)).join('');

  // Pasang event listener setelah render
  attachProductEvents(state);
}

/**
 * Build HTML string untuk satu kartu produk.
 * @param {Object} p     - data produk dari products.js
 * @param {Object} state - state aplikasi
 * @returns {string}     - HTML string
 */
function buildProductCard(p, state) {
  const qty      = state.cart[p.id] || 0;
  const subtotal = qty * p.price * state.duration;

  const imgHtml = p.image
    ? `<img src="${p.image}" alt="${p.name}" loading="lazy">`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2">
         <rect x="3" y="3" width="18" height="18" rx="2"/>
         <path d="M3 9l4-4 4 4 4-4 4 4"/>
       </svg>`;

  const imgClass = p.image ? 'product-img' : 'product-img no-img';

  return `
    <div class="product-card" data-id="${p.id}">
      <div class="${imgClass}">${imgHtml}</div>
      <div class="product-body">
        <span class="product-category">${p.category}</span>
        <h3 class="product-name">${p.name}</h3>
        ${p.description ? `<p class="product-desc">${p.description}</p>` : ''}
        <div class="product-price-row">
          <span class="product-price">${formatRupiah(p.price)}</span>
          <span class="product-price-unit">/ hari</span>
        </div>
        <div class="qty-row">
          <div class="qty-controls">
            <button class="qty-btn qty-dec"
              ${qty === 0 ? 'disabled' : ''}
              aria-label="Kurangi jumlah">&#8722;</button>
            <span class="qty-value">${qty}</span>
            <button class="qty-btn qty-inc"
              aria-label="Tambah jumlah">&#43;</button>
          </div>
          <span class="product-subtotal ${qty > 0 ? 'active' : ''}">
            ${qty > 0 ? formatRupiah(subtotal) : ''}
          </span>
        </div>
      </div>
    </div>`;
}

/**
 * Pasang event listener qty +/- pada semua kartu yang baru dirender.
 */
function attachProductEvents(state) {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  grid.querySelectorAll('.product-card').forEach(card => {
    const id     = card.dataset.id;
    const btnDec = card.querySelector('.qty-dec');
    const btnInc = card.querySelector('.qty-inc');

    btnDec.addEventListener('click', () => changeQty(id, -1, card, state));
    btnInc.addEventListener('click', () => changeQty(id, +1, card, state));
  });
}

/**
 * Ubah kuantitas produk. Update DOM kartu + ringkasan pesanan.
 * @param {string} id    - ID produk
 * @param {number} delta - +1 atau -1
 * @param {Element} card - elemen kartu
 * @param {Object} state - state
 */
function changeQty(id, delta, card, state) {
  const product = products.find(p => p.id == id);
  if (!product) return;

  const current = state.cart[id] || 0;
  const next    = Math.max(0, current + delta);

  if (next === 0) {
    delete state.cart[id];
  } else {
    state.cart[id] = next;
  }

  // Update tampilan kartu tanpa re-render seluruh grid
  updateCardUI(card, product, next, state.duration);
  updateOrderSummary(state);
}

/**
 * Update UI kartu produk (qty display, subtotal, tombol) tanpa full re-render.
 */
function updateCardUI(card, product, qty, duration) {
  const qtyDisplay  = card.querySelector('.qty-value');
  const btnDec      = card.querySelector('.qty-dec');
  const subtotalEl  = card.querySelector('.product-subtotal');

  qtyDisplay.textContent  = qty;
  btnDec.disabled         = qty === 0;
  subtotalEl.textContent  = qty > 0 ? formatRupiah(qty * product.price * duration) : '';
  subtotalEl.classList.toggle('active', qty > 0);
}

/**
 * Setelah durasi berubah, update semua subtotal kartu yang aktif (qty > 0).
 */
function recalculateAllSubtotals(state) {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  grid.querySelectorAll('.product-card').forEach(card => {
    const id      = card.dataset.id;
    const product = products.find(p => p.id == id);
    if (!product) return;

    const qty = state.cart[id] || 0;
    updateCardUI(card, product, qty, state.duration);
  });
}

/* ── 6e. ORDER SUMMARY ────────────────────────────────────────
   Update panel ringkasan pesanan secara real-time.
*/
function updateOrderSummary(state) {
  const itemsContainer = document.getElementById('order-items');
  const countEl        = document.getElementById('order-count');
  const totalEl        = document.getElementById('order-total');
  const depositEl      = document.getElementById('order-deposit');
  const branchEl       = document.getElementById('order-branch');
  const durationEl     = document.getElementById('order-duration');
  const checkoutBtn    = document.getElementById('checkout-btn');
  const emptyMsg       = document.getElementById('order-empty-msg');

  // Hitung cart items
  const cartEntries = Object.entries(state.cart).filter(([, qty]) => qty > 0);
  const totalItems  = cartEntries.reduce((sum, [, qty]) => sum + qty, 0);
  const totalPrice  = cartEntries.reduce((sum, [id, qty]) => {
    const p = products.find(pr => pr.id == id);
    return p ? sum + (p.price * qty * state.duration) : sum;
  }, 0);
  const deposit = Math.ceil(totalPrice * DEPOSIT_PERCENT);

  // Update count badge
  if (countEl) countEl.textContent = totalItems;

  // Update branch info
  const branchSelect = document.getElementById('branch-select');
  const branchName   = branchSelect
    ? (branchSelect.options[branchSelect.selectedIndex]?.text || '-')
    : (state.branch || '-');
  if (branchEl) branchEl.textContent = branchName;
  if (durationEl) durationEl.textContent = `${state.duration} hari`;

  // Render item list
  if (itemsContainer) {
    if (cartEntries.length === 0) {
      if (emptyMsg) emptyMsg.style.display = '';
      itemsContainer.innerHTML = '';
    } else {
      if (emptyMsg) emptyMsg.style.display = 'none';
      itemsContainer.innerHTML = cartEntries.map(([id, qty]) => {
        const p       = products.find(pr => pr.id == id);
        if (!p) return '';
        const subtotal = p.price * qty * state.duration;
        return `
          <div class="order-item">
            <span class="order-item-name">${p.name}</span>
            <span class="order-item-qty">${qty}x</span>
            <span class="order-item-price">${formatRupiah(subtotal)}</span>
          </div>`;
      }).join('');
    }
  }

  // Update total & deposit
  if (totalEl) totalEl.innerHTML = `<span>${formatRupiah(totalPrice)}</span>`;
  if (depositEl) depositEl.textContent = formatRupiah(deposit);

  // Enable / disable checkout
  if (checkoutBtn) {
    const canCheckout = cartEntries.length > 0 && state.branch;
    checkoutBtn.disabled = !canCheckout;

    // Pastikan hanya ada satu event listener
    const newBtn = checkoutBtn.cloneNode(true);
    checkoutBtn.parentNode.replaceChild(newBtn, checkoutBtn);
    if (canCheckout) {
      newBtn.addEventListener('click', () => handleCheckout(state));
    }
  }
}

/* ── 6f. WHATSAPP CHECKOUT ────────────────────────────────────
   Generate pesan WhatsApp terformat dan buka wa.me link.
*/
function handleCheckout(state) {
  const branchSelect = document.getElementById('branch-select');
  const branchName   = branchSelect
    ? (branchSelect.options[branchSelect.selectedIndex]?.text || state.branch)
    : state.branch;

  const cartEntries = Object.entries(state.cart).filter(([, qty]) => qty > 0);
  const totalPrice  = cartEntries.reduce((sum, [id, qty]) => {
    const p = products.find(pr => pr.id == id);
    return p ? sum + (p.price * qty * state.duration) : sum;
  }, 0);
  const deposit = Math.ceil(totalPrice * DEPOSIT_PERCENT);

  // Build item lines
  const itemLines = cartEntries.map(([id, qty]) => {
    const p = products.find(pr => pr.id == id);
    if (!p) return '';
    const subtotal = p.price * qty * state.duration;
    return `- ${p.name} x${qty}  :  ${formatRupiah(subtotal)}`;
  }).join('\n');

  // Format pesan WhatsApp
  const message = [
    '==============================',
    '  MASTOUR CAMP - RENTAL ORDER',
    '==============================',
    '',
    `Cabang       : ${branchName}`,
    `Durasi Sewa  : ${state.duration} Hari`,
    `Jaminan (30%): ${formatRupiah(deposit)}`,
    '',
    '--- DAFTAR BARANG ---',
    itemLines,
    '',
    '--------------------',
    `TOTAL HARGA  : ${formatRupiah(totalPrice)}`,
    '==============================',
    '',
    'Mohon konfirmasi ketersediaan barang. Terima kasih!'
  ].join('\n');

  const encoded = encodeURIComponent(message);
  const waUrl   = `https://wa.me/${WA_NUMBER}?text=${encoded}`;

  window.open(waUrl, '_blank', 'noopener,noreferrer');
  showToast('Membuka WhatsApp...', 'success');
}

/* ══════════════════════════════════════════════════════════════
   7. TOAST NOTIFICATION SYSTEM
   showToast(message, type) — type: 'success' | 'info' | 'error'
   ══════════════════════════════════════════════════════════════ */
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-dot"></span>${message}`;

  container.appendChild(toast);

  // Auto remove setelah 3 detik
  const remove = () => {
    toast.classList.add('exit');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  };

  setTimeout(remove, 3000);
  toast.addEventListener('click', remove);
}

/* ══════════════════════════════════════════════════════════════
   8. UTILITIES
   ══════════════════════════════════════════════════════════════ */

/**
 * Format angka ke format Rupiah Indonesia.
 * Contoh: 75000 → "Rp 75.000"
 * @param {number} amount
 * @returns {string}
 */
function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}