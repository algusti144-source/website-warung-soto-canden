'use strict';

/* =========================================================
   Warung Soto Prapatan Canden — script.js (Vanilla JS, tanpa dependensi)
   Isi: 1 Konfigurasi · 2 Data menu · 3 Data ulasan · 4 Helper ·
   5 Wadah menu · 6 Kunci halaman · 7 Keranjang · 8 Navigasi ·
   9 WhatsApp · 10 Foto fallback · 11 Reveal & parallax ·
   12 Carousel · 13 Buku menu · 14 Ulasan · 15 Lightbox · 16 Kursor
   ========================================================= */

/* ===== 1. KONFIGURASI =====
   phone: nomor telepon/WhatsApp usaha (diawali 0). Format WhatsApp (62...) dibuat otomatis.
   mapsUrl: tautan Google Maps usaha (dipakai tombol "Buka di Google Maps" dan "Lihat Ulasan di Google"). */
const CONFIG = {
  phone: '08170423400',
  storageKey: 'sotoPrapatanCandenCart2',
  historyKey: 'sotoPrapatanCandenOrders1',
  mapsUrl: 'https://maps.app.goo.gl/vBBNP5AZ1MEkuV2Q8?g_st=aw'
};
CONFIG.waNumber = CONFIG.phone.replace(/\D/g, '').replace(/^0/, '62');

/* ===== 2. DAFTAR MENU (edit di sini: nama, harga, foto, deskripsi) =====
   group: 'makanan' atau 'minuman'. Foto diambil dari assets/images/<img>.
   featured: true → tampil besar sebagai "Menu Unggulan" (cukup satu). */
const MENU = [
  { id: 'bakso',       group: 'makanan', name: 'Bakso',       price: 10000, img: 'menu-1.jpg',  desc: 'Semangkuk bakso.' },
  { id: 'soto-ayam',   group: 'makanan', name: 'Soto Ayam',   price: 10000, img: 'menu-2.jpg',  desc: 'Soto dengan ayam, sajian khas warung kami.', featured: true },
  { id: 'soto-daging', group: 'makanan', name: 'Soto Daging', price: 12000, img: 'menu-3.jpg',  desc: 'Soto dengan daging.' },
  { id: 'mie-ayam',    group: 'makanan', name: 'Mie Ayam',    price: 9000,  img: 'menu-4.jpg',  desc: 'Mie dengan ayam.' },
  { id: 'es-teh',      group: 'minuman', name: 'Es Teh',      price: 3000,  img: 'menu-5.jpg',  desc: 'Teh dingin.' },
  { id: 'es-jeruk',    group: 'minuman', name: 'Es Jeruk',    price: 4000,  img: 'menu-6.jpg',  desc: 'Jeruk dengan es.' },
  { id: 'jus-mangga',  group: 'minuman', name: 'Jus Mangga',  price: 7000,  img: 'menu-7.jpg',  desc: 'Jus buah mangga.' },
  { id: 'alpukat',     group: 'minuman', name: 'Alpukat',     price: 8000,  img: 'menu-8.jpg',  desc: 'Minuman alpukat.' },
  { id: 'jus-jambu',   group: 'minuman', name: 'Jus Jambu',   price: 6000,  img: 'menu-9.jpg',  desc: 'Jus buah jambu.' },
  { id: 'es-buah',     group: 'minuman', name: 'Es Buah',     price: 6000,  img: 'menu-10.jpg', desc: 'Es dengan buah.', featured: true }
];
const GROUP_LABEL = { makanan: 'Makanan', minuman: 'Minuman' };

/* ===== 3. DATA ULASAN PELANGGAN =====
   PENTING: data di bawah ini adalah CONTOH TAMPILAN, bukan ulasan sungguhan.
   Cara mengisi data asli:
   1) Salin ulasan asli (misalnya dari Google Maps atau pesan pelanggan yang mengizinkan) ke `items`.
   2) Jika rating rata-rata, jumlah ulasan, dan sebaran bintang dari sumber asli tersedia, isi `summary`
      (contoh: { average: 4.8, total: 120, distribution: { 5: 90, 4: 20, 3: 6, 2: 3, 1: 1 } }).
      Jika `summary` dikosongkan (null), angka dihitung otomatis dari `items`.
   3) Ubah `isDemo` menjadi false agar label "Contoh" hilang.
   Kosongkan `items` ([]) untuk menampilkan pesan "ulasan sedang dikumpulkan".
   Field item: name, rating (1–5), text, date ('2026-01-31' atau teks bebas), photo (opsional), source (opsional, mis. 'Google'). */
const REVIEWS = {
  isDemo: false,
  summary: null,
  items: [
    { name: 'Adi Agung Nugroho', rating: 5, text: 'Ulasan Tempatnya teduh dan luas. Recommended buat rombongan buat makan siang' },
    { name: 'Kurang Turu', rating: 5, text: 'Mantap Pokoknya, tempatnya santai buat rombongan recommend harus di coba' },
    { name: 'Edi', rating: 4, text: 'Tempatnya nyaman bersih dan cocok nongkrong bareng teman' },
    { name: 'Syarif Hidayat', rating: 5, text: 'Tempatnya sejuk, apalagi pas siang hari syahdu.' },
    { name: 'Yusuf Nugroho', rating: 4, text: 'Tempatnya nyaman cocok buat makan bersama keluarga.' }
  ]
};

/* ===== 4. HELPER ===== */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const rupiah = n => 'Rp ' + n.toLocaleString('id-ID');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const mod = (n, m) => ((n % m) + m) % m;
const icon = id => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const frame = fn => { let q = false; return (...a) => { if (q) return; q = true; requestAnimationFrame(() => { q = false; fn(...a); }); }; };
const FOCUSABLE = 'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';

/* ===== 5. WADAH MENU (isi buku dirender di bagian 13 dari daftar MENU) ===== */
const menuTrack = $('#menu-track');

// Pita nama menu: daftar diulang agar putarannya mulus
const marqueeHTML = MENU.concat(MENU).map(m => `<span class="marquee-item">${esc(m.name)}</span><i class="marquee-sep"></i>`).join('');
['#marquee-a', '#marquee-b'].forEach(sel => { $(sel).innerHTML = marqueeHTML; });

// Angka ringkas di bagian Tentang Kami (dihitung dari data menu, bukan angka karangan)
const statValue = {
  makanan: MENU.filter(m => m.group === 'makanan').length,
  minuman: MENU.filter(m => m.group === 'minuman').length,
  harga: Math.min(...MENU.map(m => m.price))
};
$$('[data-stat]').forEach(el => { el.textContent = el.dataset.stat === 'harga' ? rupiah(statValue.harga) : statValue[el.dataset.stat]; });

function countUp(el, to, format, dur = 1400) {
  if (reduceMotion) { el.textContent = format(to); return; }
  const t0 = performance.now();
  const step = t => {
    const p = clamp((t - t0) / dur, 0, 1);
    el.textContent = format(Math.round(to * (1 - Math.pow(1 - p, 4))));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const statsEl = $('.stats');
if (statsEl && 'IntersectionObserver' in window) {
  const statsIO = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    statsIO.disconnect();
    $$('[data-stat]', statsEl).forEach(el => {
      const key = el.dataset.stat;
      countUp(el, statValue[key], key === 'harga' ? rupiah : String);
    });
  }, { threshold: .4 });
  statsIO.observe(statsEl);
}

$$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

/* ===== 6. KUNCI HALAMAN (scroll + fokus) saat panel/overlay terbuka ===== */
const siteHeader = $('#site-header');
const lockState = { cart: false, lightbox: false, menu: false };
function syncLock() {
  const { cart, lightbox, menu } = lockState;
  document.documentElement.classList.toggle('is-locked', cart || lightbox || menu);
  const full = cart || lightbox;
  siteHeader.inert = full;
  [$('#utama'), $('.site-footer'), $('#fab')].forEach(el => { if (el) el.inert = full || menu; });
}
function trapTab(e, root) {
  if (e.key !== 'Tab') return;
  const items = $$(FOCUSABLE, root).filter(el => el.getClientRects().length);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ===== 7. KERANJANG ===== */
function loadCart() {
  try {
    const data = JSON.parse(localStorage.getItem(CONFIG.storageKey));
    if (!Array.isArray(data)) return [];
    return data.filter(i => i && Number.isInteger(i.qty) && i.qty > 0)
      .map(i => { const m = MENU.find(x => x.id === i.id); return m && { id: m.id, name: m.name, price: m.price, qty: i.qty }; })
      .filter(Boolean);
  } catch (err) {
    return [];
  }
}

let cart = loadCart();

const cartEl = $('#cart-sidebar');
const scrimEl = $('#scrim');
const cartItemsEl = $('#cart-items');
const cartTotalEl = $('#cart-total');
const cartCountEl = $('#cart-count');

const cartTotal = () => cart.reduce((sum, i) => sum + i.price * i.qty, 0);

function saveCart() {
  try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(cart)); } catch (err) { /* penyimpanan tidak tersedia */ }
}

function updateCartUI() {
  cartCountEl.textContent = cart.reduce((sum, i) => sum + i.qty, 0);
  cartTotalEl.textContent = rupiah(cartTotal());

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="empty-cart">Pesanan masih kosong. Pilih menu dulu.</p>';
  } else {
    cartItemsEl.innerHTML = cart.map(i => {
      const m = MENU.find(x => x.id === i.id);
      return `
      <div class="cart-item" data-id="${esc(i.id)}">
        <div class="cart-thumb">${m ? `<img src="assets/images/${esc(m.img)}" alt="" width="56" height="56" loading="lazy">` : ''}</div>
        <div>
          <div class="cart-item-name">${esc(i.name)}</div>
          <div class="cart-item-price">${rupiah(i.price)}</div>
        </div>
        <div class="qty">
          <div class="qty-ctl">
            <button type="button" data-action="dec" aria-label="Kurangi ${esc(i.name)}">${icon('minus')}</button>
            <span aria-live="polite">${i.qty}</span>
            <button type="button" data-action="inc" aria-label="Tambah ${esc(i.name)}">${icon('plus')}</button>
          </div>
          <button type="button" class="remove" data-action="remove" aria-label="Hapus ${esc(i.name)}">Hapus</button>
        </div>
      </div>`;
    }).join('');
  }
  saveCart();
}

function addToCart(id, name, price) {
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id, name, price: Number(price), qty: 1 });
  updateCartUI();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  updateCartUI();
}

menuTrack.addEventListener('click', e => {
  const btn = e.target.closest('.btn-add');
  if (!btn) return;
  const { id, name, price } = btn.closest('.product-card').dataset;
  addToCart(id, name, price);
  addFx(btn);
});

cartItemsEl.addEventListener('click', e => {
  const btn = e.target.closest('button[data-action]');
  const row = e.target.closest('.cart-item');
  if (!btn || !row) return;
  const id = row.dataset.id;
  if (btn.dataset.action === 'inc') changeQty(id, 1);
  if (btn.dataset.action === 'dec') changeQty(id, -1);
  if (btn.dataset.action === 'remove') { cart = cart.filter(i => i.id !== id); updateCartUI(); }
});
cartItemsEl.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.hidden = true; }, true);

let cartOpen = false;
let cartOpener = null;
function openCart() {
  if (cartOpen) return;
  closeMenu();
  setDrawerTab('cart');
  cartOpen = true;
  cartOpener = document.activeElement;
  scrimEl.hidden = false;
  cartEl.inert = false;
  lockState.cart = true;
  syncLock();
  void scrimEl.offsetWidth; // paksa reflow agar transisi berjalan
  scrimEl.classList.add('is-open');
  cartEl.classList.add('is-open');
  setTimeout(() => { if (cartOpen) $('#close-cart').focus({ preventScroll: true }); }, 60);
}
function closeCart(restoreFocus = true) {
  if (!cartOpen) return;
  cartOpen = false;
  scrimEl.classList.remove('is-open');
  cartEl.classList.remove('is-open');
  cartEl.inert = true;
  lockState.cart = false;
  syncLock();
  if (restoreFocus && cartOpener && cartOpener.focus) cartOpener.focus({ preventScroll: true });
  setTimeout(() => { if (!cartOpen) scrimEl.hidden = true; }, 650);
}
$('#open-cart').addEventListener('click', openCart);
$('#close-cart').addEventListener('click', () => closeCart());
scrimEl.addEventListener('click', () => closeCart());
cartEl.addEventListener('keydown', e => trapTab(e, cartEl));

// "Lanjut Pesan": isi keranjang langsung dikirim ke WhatsApp admin
$('#checkout').addEventListener('click', () => {
  closeCart();
  if (!hasWa) return; // nomor WhatsApp usaha belum diatur (CONFIG.phone)
  const message = cart.length
    ? ['Halo Warung Soto Prapatan Canden, saya ingin memesan:', '',
       ...cart.map(i => `${i.qty}x ${i.name} (${rupiah(i.price * i.qty)})`),
       '', `Total: ${rupiah(cartTotal())}`].join('\n')
    : 'Halo Warung Soto Prapatan Canden, saya ingin memesan.';
  recordOrder();
  window.open(waUrl(message), '_blank', 'noopener');
});

/* ===== Riwayat pesanan (localStorage) =====
   Dicatat saat "Lanjut Pesan" membuka WhatsApp. Statusnya hanya "dikirim ke WhatsApp":
   pesanan baru sah setelah dikonfirmasi warung, bukan karena WhatsApp terbuka. */
const ORDER_STATUS = 'Pesanan dikirim ke WhatsApp';
const ORDER_LIMIT = 30;

function loadOrders() {
  try {
    const data = JSON.parse(localStorage.getItem(CONFIG.historyKey));
    if (!Array.isArray(data)) return [];
    return data.filter(o => o && o.date && Array.isArray(o.items)).map(o => {
      const items = o.items.filter(i => i && i.name && Number(i.qty) > 0)
        .map(i => ({ name: String(i.name), price: Number(i.price) || 0, qty: Number(i.qty) }));
      return { id: String(o.id || o.date), date: String(o.date), items, total: Number(o.total) || items.reduce((n, i) => n + i.price * i.qty, 0) };
    }).filter(o => o.items.length);
  } catch (err) {
    return [];
  }
}
let orders = loadOrders();
function saveOrders() {
  try { localStorage.setItem(CONFIG.historyKey, JSON.stringify(orders)); } catch (err) { /* penyimpanan tidak tersedia */ }
}

function recordOrder() {
  if (!cart.length) return;
  const items = cart.map(i => ({ name: i.name, price: i.price, qty: i.qty }));
  const last = orders[0];
  if (last && JSON.stringify(last.items) === JSON.stringify(items) && Date.now() - new Date(last.date) < 120000) return; // abaikan klik ganda
  orders = [{ id: Date.now().toString(36), date: new Date().toISOString(), items, total: cartTotal() }, ...orders].slice(0, ORDER_LIMIT);
  saveOrders();
  renderHistory();
}

const historyListEl = $('#history-list');
const historyClearBtn = $('#history-clear');
historyListEl.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.hidden = true; }, true);
const orderDate = iso => {
  const d = new Date(iso);
  return isNaN(d) ? '' : d.toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};
function renderHistory() {
  $('#history-count').textContent = orders.length || '';
  historyClearBtn.hidden = !orders.length;
  if (!orders.length) {
    historyListEl.innerHTML = '<p class="empty-cart">Belum ada riwayat pesanan. Pesanan yang Anda kirim ke WhatsApp akan tercatat di sini.</p>';
    return;
  }
  historyListEl.innerHTML = orders.map(o => `
    <article class="order-card">
      <header class="order-head"><time datetime="${esc(o.date)}">${esc(orderDate(o.date))}</time><span class="order-status">${ORDER_STATUS}</span></header>
      <ul class="order-lines">${o.items.map(i => { const m = MENU.find(x => x.name === i.name); return `<li><span class="order-thumb">${m ? `<img src="assets/images/${esc(m.img)}" alt="" width="40" height="40" loading="lazy">` : ''}</span><span>${i.qty}&times; ${esc(i.name)}</span><span>${rupiah(i.price * i.qty)}</span></li>`; }).join('')}</ul>
      <div class="order-total"><span>Total</span><strong>${rupiah(o.total)}</strong></div>
    </article>`).join('');
}

// Hapus riwayat: dua langkah agar tidak terhapus tidak sengaja
let clearTimer = 0;
function resetClear() {
  clearTimeout(clearTimer);
  historyClearBtn.classList.remove('is-confirm');
  historyClearBtn.textContent = 'Hapus Riwayat';
}
historyClearBtn.addEventListener('click', () => {
  if (!historyClearBtn.classList.contains('is-confirm')) {
    historyClearBtn.classList.add('is-confirm');
    historyClearBtn.textContent = 'Ketuk lagi untuk menghapus';
    clearTimer = setTimeout(resetClear, 3500);
    return;
  }
  orders = [];
  saveOrders();
  renderHistory();
  resetClear();
});

// Tab di panel keranjang: Pesanan | Riwayat
const drawerTabs = $$('.drawer-tab');
function setDrawerTab(name) {
  drawerTabs.forEach(t => { const on = t.dataset.tab === name; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
  cartItemsEl.hidden = name !== 'cart';
  $('#history-panel').hidden = name !== 'history';
  $('.drawer-foot').hidden = name !== 'cart';
  if (name !== 'history') resetClear();
}
drawerTabs.forEach(t => t.addEventListener('click', () => setDrawerTab(t.dataset.tab)));
$('.drawer-tabs').addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const other = drawerTabs.find(t => t !== document.activeElement) || drawerTabs[0];
  setDrawerTab(other.dataset.tab);
  other.focus();
});
renderHistory();

/* ===== Efek keranjang ===== */
function addFx(btn) {
  const labelEl = $('.btn-add-label', btn);
  const useEl = $('use', btn);
  const label = btn.dataset.label || (btn.dataset.label = labelEl.textContent);
  btn.classList.add('added');
  labelEl.textContent = 'Ditambahkan';
  useEl.setAttribute('href', '#i-check');
  clearTimeout(btn._t);
  btn._t = setTimeout(() => { btn.classList.remove('added'); labelEl.textContent = label; useEl.setAttribute('href', '#i-plus'); }, 1300);
  cartCountEl.classList.remove('pop');
  void cartCountEl.offsetWidth;
  cartCountEl.classList.add('pop');
  if (reduceMotion) return;
  const from = btn.getBoundingClientRect();
  const to = $('#open-cart').getBoundingClientRect();
  const dot = document.createElement('span');
  dot.className = 'fly-dot';
  dot.style.left = from.left + from.width / 2 - 7 + 'px';
  dot.style.top = from.top + from.height / 2 - 7 + 'px';
  document.body.appendChild(dot);
  dot.animate([
    { transform: 'translate(0, 0) scale(1)', opacity: 1 },
    { transform: `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px) scale(.3)`, opacity: .4 }
  ], { duration: 700, easing: 'cubic-bezier(.5, 0, .2, 1)' }).onfinish = () => dot.remove();
}

/* ===== 8. NAVIGASI (header, menu mobile, indikator aktif) ===== */
const navEl = $('#nav');
const burger = $('#burger');
const navLinks = $$('.nav-link');
const navInd = $('.nav-ind');
let menuOpen = false;

function openMenu() {
  if (menuOpen) return;
  menuOpen = true;
  siteHeader.classList.add('is-menu-open');
  burger.setAttribute('aria-expanded', 'true');
  burger.setAttribute('aria-label', 'Tutup menu navigasi');
  lockState.menu = true;
  syncLock();
}
function closeMenu() {
  if (!menuOpen) return;
  menuOpen = false;
  siteHeader.classList.remove('is-menu-open');
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', 'Buka menu navigasi');
  lockState.menu = false;
  syncLock();
}
burger.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
$$('a', navEl).forEach(link => link.addEventListener('click', closeMenu));
matchMedia('(min-width: 1100px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

let activeLink = null;
function placeIndicator() {
  if (!navInd) return;
  if (!activeLink || !navInd.offsetParent) { navInd.style.opacity = '0'; return; }
  const r = activeLink.getBoundingClientRect();
  const p = navEl.getBoundingClientRect();
  navInd.style.setProperty('--x', r.left - p.left + 'px');
  navInd.style.setProperty('--w', r.width + 'px');
  navInd.style.opacity = '';
  if (!navInd.classList.contains('is-ready')) requestAnimationFrame(() => requestAnimationFrame(() => navInd.classList.add('is-ready')));
}
function setActive(link) {
  activeLink = link;
  navLinks.forEach(a => {
    const on = a === link;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  placeIndicator();
}
if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    setActive(navLinks.find(a => a.getAttribute('href') === '#' + en.target.id) || null);
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['home', 'tentang', 'menu', 'galeri', 'ulasan', 'lokasi', 'kontak']
    .forEach(id => { const el = document.getElementById(id); if (el) spy.observe(el); });
}
window.addEventListener('resize', frame(placeIndicator));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeIndicator);

/* ===== 9. WHATSAPP ===== */
const hasWa = /^\d{8,15}$/.test(CONFIG.waNumber);
const waUrl = text => `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(text)}`;
$$('[data-phone]').forEach(a => {
  a.textContent = CONFIG.phone.replace(/(\d{4})(\d{4})(\d+)/, '$1 $2 $3');
  a.href = 'tel:+' + CONFIG.waNumber;
});
$$('[data-wa]').forEach(a => {
  if (hasWa) {
    a.href = waUrl(a.dataset.wa === 'pesan'
      ? 'Halo Warung Soto Prapatan Canden, saya ingin memesan.'
      : 'Halo Warung Soto Prapatan Canden, saya ingin bertanya.');
  } else {
    a.removeAttribute('target'); // nomor belum diatur: arahkan ke kontak di footer
    a.href = '#kontak';
  }
});
$$('[data-maps]').forEach(a => { a.href = CONFIG.mapsUrl; });

/* ===== 10. FALLBACK FOTO: placeholder bergaya jika file belum ada / gagal dimuat ===== */
function markMissing(img) {
  const box = img.closest('[data-ph]');
  if (!box) return;
  box.classList.add('img-missing');
  if (box.matches('button')) box.disabled = true;
  img.hidden = true;
}
$$('[data-ph] img').forEach(img => {
  img.addEventListener('error', () => markMissing(img));
  if (img.complete && img.naturalWidth === 0) markMissing(img);
});

/* ===== 11. REVEAL, PARALLAX, TEKS SCRUB, FAB ===== */
$$('[data-stagger]').forEach(group => {
  [...group.children].forEach((child, i) => child.style.setProperty('--d', (i % 3) * 0.12 + 's'));
});
const revealEls = $$('[data-reveal]');
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach(el => el.classList.add('is-in'));
} else {
  const revealIO = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    revealIO.unobserve(en.target);
  }), { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  revealEls.forEach(el => revealIO.observe(el));
}

// Parallax ringan: memakai properti `translate` agar tidak bentrok dengan animasi lain
const plxEls = $$('[data-parallax]');
const plxLive = new Set();
function runParallax() {
  const mid = innerHeight / 2;
  plxLive.forEach(el => {
    const r = el.parentElement.getBoundingClientRect(); // induk tidak ikut bergeser
    const y = -(r.top + r.height / 2 - mid) * parseFloat(el.dataset.parallax);
    el.style.translate = `0 ${y.toFixed(1)}px`;
  });
}
if (!reduceMotion && 'IntersectionObserver' in window && plxEls.length) {
  const plxIO = new IntersectionObserver(entries => {
    entries.forEach(en => (en.isIntersecting ? plxLive.add(en.target) : plxLive.delete(en.target)));
    runParallax();
  });
  plxEls.forEach(el => plxIO.observe(el));
}

// Pernyataan besar yang menyala kata demi kata saat scroll
const scrubEls = $$('[data-scrub]').map(el => {
  el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(' ');
  return { el, words: [...el.children] };
});
function runScrub() {
  scrubEls.forEach(({ el, words }) => {
    if (reduceMotion) { words.forEach(w => w.classList.add('on')); return; }
    const r = el.getBoundingClientRect();
    const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0, 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  });
}

const onScroll = frame(() => {
  siteHeader.classList.toggle('scrolled', scrollY > 40);
  runParallax();
  runScrub();
});
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();
runScrub();

/* ===== 12. CAROUSEL (dipakai menu dan ulasan): tombol, drag mouse, swipe sentuh bawaan ===== */
function makeCarousel(track, { items, prev, next, onUpdate }) {
  const cards = () => $$(items, track).filter(c => !c.hidden);
  const edge = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
  const target = c => Math.max(0, c.offsetLeft - edge());
  const maxScroll = () => track.scrollWidth - track.clientWidth;
  const behavior = () => (reduceMotion ? 'auto' : 'smooth');

  const current = () => {
    const cs = cards();
    const sl = track.scrollLeft;
    if (!cs.length) return 0;
    if (sl >= maxScroll() - 4) return cs.length - 1;
    let best = 0, dist = Infinity;
    cs.forEach((c, i) => { const d = Math.abs(target(c) - sl); if (d < dist) { dist = d; best = i; } });
    return best;
  };
  const update = () => {
    const max = maxScroll();
    const sl = track.scrollLeft;
    if (prev) prev.disabled = sl < 4;
    if (next) next.disabled = sl > max - 4;
    if (onUpdate) onUpdate({ sl, max, index: current(), track });
  };
  const goTo = i => {
    const cs = cards();
    const c = cs[clamp(i, 0, cs.length - 1)];
    if (c) track.scrollTo({ left: target(c), behavior: behavior() });
  };
  const step = dir => {
    const sl = track.scrollLeft;
    const cs = cards();
    const hit = dir > 0 ? cs.find(c => target(c) > sl + 8) : [...cs].reverse().find(c => target(c) < sl - 8);
    if (hit) track.scrollTo({ left: target(hit), behavior: behavior() });
    else track.scrollTo({ left: dir > 0 ? maxScroll() : 0, behavior: behavior() });
  };
  if (prev) prev.addEventListener('click', () => step(-1));
  if (next) next.addEventListener('click', () => step(1));
  track.addEventListener('scroll', frame(update), { passive: true });
  window.addEventListener('resize', frame(update));

  // Drag dengan mouse (sentuh memakai scroll bawaan browser)
  let down = false, startX = 0, startLeft = 0, moved = 0, suppress = false;
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; startX = e.clientX; startLeft = track.scrollLeft; moved = 0;
  });
  window.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 6) { track.classList.add('is-dragging'); track.scrollLeft = startLeft - dx; }
  });
  const endDrag = () => {
    if (!down) return;
    down = false;
    if (track.classList.contains('is-dragging')) {
      track.classList.remove('is-dragging');
      suppress = true;
      setTimeout(() => { suppress = false; }, 0);
    }
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  track.addEventListener('click', e => { if (suppress) { e.preventDefault(); e.stopPropagation(); } }, true);
  track.addEventListener('dragstart', e => e.preventDefault());

  update();
  return { update, goTo, step, current };
}

/* ===== 13. BUKU MENU INTERAKTIF (CSS 3D page flip; data dari daftar MENU) =====
   Layar lebar: dua halaman (spread), tiap lembar punya sisi depan & belakang.
   Layar kecil: satu halaman per lembar. book.cur = posisi buku (0 = sampul tertutup). */
const BOOK_ORDER = ['makanan', 'minuman'];  // urutan bagian; makanan dan minuman selalu di halaman berbeda
const BOOK_PER_PAGE = 4;                    // maksimal menu per halaman
const TURN_MS = 950;                        // samakan dengan --turn di style.css
const singleMQ = matchMedia('(max-width: 899.98px)'); // samakan dengan breakpoint di style.css
const book = { single: false, seq: [], sheets: [], timers: [], openT: 0, lockT: 0, busy: false, cur: 0, max: 0 };
const bookRoot = $('#menu-book');
const bookPrev = $('#menu-prev');
const bookNext = $('#menu-next');
const bookClose = $('#mb-close');
const bookPageNo = $('#mb-pageno');
const bookDots = $('#mb-dots');

// Satu menu: class "product-card" + data-id/name/price dibaca oleh keranjang (bagian 7)
const bookItem = m => `
  <article class="product-card mi" data-id="${esc(m.id)}" data-name="${esc(m.name)}" data-price="${m.price}" data-group="${esc(m.group)}">
    <div class="mi-media frame" data-ph="Foto ${esc(m.name)} · ${esc(m.img)}"><img src="assets/images/${esc(m.img)}" alt="${esc(m.name)}" width="200" height="200" loading="lazy" draggable="false">${m.featured ? '<span class="mi-flag">Unggulan</span>' : ''}</div>
    <div class="mi-body">
      <div class="mi-top"><h4 class="mi-name">${esc(m.name)}</h4><i class="mi-lead" aria-hidden="true"></i><span class="price">${rupiah(m.price)}</span></div>
      <p class="mi-desc">${esc(m.desc || '')}</p>
      <button class="btn-add" type="button" aria-label="Tambah ${esc(m.name)} ke pesanan">${icon('plus')}<span class="btn-add-label">Tambah</span></button>
    </div>
  </article>`;

// Urutan halaman: sampul, pembuka, halaman menu (per kelompok), penutup
function bookSequence() {
  const seq = [{ type: 'cover' }, { type: 'intro' }];
  [...new Set([...BOOK_ORDER, ...MENU.map(m => m.group)])].forEach(g => {
    const items = MENU.filter(m => m.group === g);
    if (!items.length) return;
    const parts = Math.ceil(items.length / BOOK_PER_PAGE);
    const size = Math.ceil(items.length / parts);
    for (let k = 0; k < parts; k++) seq.push({ type: 'menu', group: g, part: k + 1, parts, items: items.slice(k * size, (k + 1) * size) });
  });
  seq.push({ type: 'end' });
  let no = 0;
  seq.forEach(p => { if (p.type === 'menu') p.no = ++no; });
  return seq;
}

const BOOK_COVER = `
  <button class="mb-cover" type="button" aria-label="Buka buku menu">
    <span class="mc-frame" aria-hidden="true"></span>
    <span class="mc-mark" aria-hidden="true">${icon('bowl')}</span>
    <span class="mc-eyebrow">Buku Menu</span>
    <span class="mc-title">Soto Prapatan <em>Canden</em></span>
    <span class="mc-orn" aria-hidden="true"><i></i><b></b><i></i></span>
    <span class="mc-place">Beran · Canden · Jetis · Bantul</span>
    <span class="mc-hint" aria-hidden="true">Ketuk untuk membuka${icon('arrow')}</span>
  </button>`;
const bookNote = (title, text, hint) => `
  <div class="mp"><div class="mp-note">
    <span class="mp-seal" aria-hidden="true">${icon('bowl')}</span>
    <h3>${title}</h3>
    <p>${text}</p>
    ${hint ? `<span class="mp-turn" aria-hidden="true">${hint}${icon('arrow')}</span>` : ''}
  </div></div>`;

function faceHTML(p) {
  if (!p) return '<div class="mp" aria-hidden="true"></div>';
  if (p.type === 'cover') return BOOK_COVER;
  if (p.type === 'intro') return bookNote('Selamat <em>datang</em>', 'Pilih menu, tambahkan ke pesanan, lalu kirim lewat WhatsApp.', 'Balik halaman');
  if (p.type === 'end') return bookNote('Selamat <em>menikmati</em>', 'Warung Soto Prapatan Canden, Beran, Canden, Jetis, Bantul.', '');
  const label = GROUP_LABEL[p.group] || p.group;
  return `
    <section class="mp" aria-label="${esc(label)}, halaman ${p.no}">
      <header class="mp-head">
        <p class="mp-eyebrow">Menu${p.parts > 1 ? ` · ${p.part}/${p.parts}` : ''}</p>
        <h3 class="mp-title">${esc(label)}</h3>
        <span class="mp-rule" aria-hidden="true"><i></i><b></b><i></i></span>
      </header>
      <div class="mp-list">${p.items.map(bookItem).join('')}</div>
      <footer class="mp-foot"><span class="mp-no">${p.no}</span></footer>
    </section>`;
}

function sheetHTML([front, back], i, n) {
  const flipped = i < book.cur;
  return `<div class="mb-sheet${flipped ? ' is-flipped' : ''}" style="--z:${flipped ? i + 1 : n - i}">
    <div class="mb-face mb-front${front && front.type === 'cover' ? ' mb-coverface' : ''}">${faceHTML(front)}</div>
    <div class="mb-face mb-back">${book.single ? '' : faceHTML(back)}</div>
  </div>`;
}

// Teks indikator untuk posisi n (halaman yang sedang terlihat)
function bookLabel(n) {
  const v = n === 0 ? [book.seq[0]] : book.single ? [book.seq[n]] : [book.seq[2 * n - 1], book.seq[2 * n]].filter(Boolean);
  if (v[0].type === 'cover') return 'Sampul';
  const m = v.filter(p => p.type === 'menu');
  if (!m.length) return v.some(p => p.type === 'end') ? 'Penutup' : 'Pembuka';
  const names = [...new Set(m.map(p => GROUP_LABEL[p.group] || p.group))].join(' & ');
  const a = m[0].no, b = m[m.length - 1].no;
  return `${names} · Hal. ${a === b ? a : a + '–' + b}`;
}

function buildBook() {
  book.timers.forEach(clearTimeout);
  book.timers = [];
  clearTimeout(book.lockT);
  book.busy = false;
  menuTrack.classList.remove('is-busy');
  book.single = singleMQ.matches;
  book.seq = bookSequence();
  const pairs = [];
  if (book.single) book.seq.forEach(p => pairs.push([p, null]));
  else for (let i = 0; i < book.seq.length; i += 2) pairs.push([book.seq[i], book.seq[i + 1] || null]);
  book.max = book.single ? book.seq.length - 1 : pairs.length;
  book.cur = clamp(book.cur, 0, book.max);
  menuTrack.dataset.mode = book.single ? 'single' : 'spread';
  menuTrack.innerHTML = `<div class="mb-book"><span class="mb-base" aria-hidden="true"></span>${book.single ? '' : '<span class="mb-backcover" aria-hidden="true"></span>'}${pairs.map((pr, i) => sheetHTML(pr, i, pairs.length)).join('')}</div>`;
  book.sheets = $$('.mb-sheet', menuTrack);
  book.sheets.forEach((el, i) => { el._want = i < book.cur; });
  bookDots.innerHTML = Array.from({ length: book.max + 1 }, (_, n) => `<button type="button" class="mb-dot" data-go="${n}" aria-label="${esc(bookLabel(n))}" title="${esc(bookLabel(n))}"></button>`).join('');
  $$('.mi-media img', menuTrack).forEach(img => { if (img.complete && img.naturalWidth === 0) markMissing(img); });
  refreshBook();
}

function refreshBook(openDelay = 0) {
  const { cur, max, single } = book;
  clearTimeout(book.openT);
  const setOpen = () => { menuTrack.dataset.open = String(cur > 0); };
  if (openDelay) book.openT = setTimeout(setOpen, openDelay); else setOpen();
  book.sheets.forEach((sh, i) => {          // hanya halaman yang terlihat yang bisa difokus
    sh.children[0].inert = i !== cur;
    sh.children[1].inert = single || i !== cur - 1;
  });
  bookPrev.disabled = cur === 0;
  bookNext.disabled = cur === max;
  bookClose.hidden = cur === 0;
  const ae = document.activeElement;       // fokus tidak hilang saat tombol menjadi nonaktif
  if (ae && ae.disabled && bookRoot.contains(ae)) (ae === bookNext ? bookPrev : bookNext).focus({ preventScroll: true });
  bookPageNo.textContent = bookLabel(cur);
  $$('.mb-dot', bookDots).forEach((d, n) => { if (n === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
}

// Membalik satu lembar. Urutan tumpukan (--z) langsung diset ke posisi akhirnya: lembar teratas tumpukan kanan
// menjadi teratas tumpukan kiri (dan sebaliknya). Selama berputar lembar selalu di atas (kelas is-turning).
function setSheet(i, flipped, delay) {
  const sh = book.sheets[i];
  clearTimeout(book.timers[i]);
  const run = () => {
    sh.classList.add('is-turning');
    sh.style.setProperty('--z', flipped ? i + 1 : book.sheets.length - i);
    sh.classList.toggle('is-flipped', flipped);
    book.timers[i] = setTimeout(() => sh.classList.remove('is-turning'), reduceMotion ? 0 : TURN_MS + 60);
  };
  if (delay) book.timers[i] = setTimeout(run, delay); else run();
}

// Kunci interaksi selama animasi: klik, tombol panah, dan geser diabaikan sampai lembar terakhir mendarat
function lockBook(ms) {
  book.busy = true;
  menuTrack.classList.add('is-busy');
  clearTimeout(book.lockT);
  book.lockT = setTimeout(() => { book.busy = false; menuTrack.classList.remove('is-busy'); }, ms);
}

function goTo(n) {
  n = clamp(n, 0, book.max);
  if (book.busy || n === book.cur) return;
  const from = book.cur;
  book.cur = n;
  const idx = [];
  book.sheets.forEach((_, i) => { if ((i < n) !== (i < from)) idx.push(i); });
  if (n < from) idx.reverse();             // mundur: lembar teratas tumpukan kiri dulu
  const gap = reduceMotion ? 0 : 170;
  const last = (idx.length - 1) * gap;     // saat sampul mulai bergerak
  idx.forEach((i, k) => setSheet(i, i < n, k * gap));
  refreshBook(n === 0 && !reduceMotion ? last : 0); // buku bergeser ke tengah bersamaan dengan sampul menutup
  if (!reduceMotion) lockBook(last + TURN_MS + 80);
}

bookPrev.addEventListener('click', () => goTo(book.cur - 1));
bookNext.addEventListener('click', () => goTo(book.cur + 1));
bookClose.addEventListener('click', () => goTo(0));
bookDots.addEventListener('click', e => { const d = e.target.closest('.mb-dot'); if (d) goTo(Number(d.dataset.go)); });
menuTrack.addEventListener('click', e => {
  if (!e.target.closest('.mb-cover')) return;
  goTo(1);
  bookNext.focus({ preventScroll: true });
});
bookRoot.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') goTo(book.cur + 1);
  else if (e.key === 'ArrowLeft') goTo(book.cur - 1);
});
menuTrack.addEventListener('error', e => { if (e.target.tagName === 'IMG') markMissing(e.target); }, true);

// Geser (sentuh/mouse): kiri = halaman berikutnya, kanan = sebelumnya
let bookSwipe = null;
menuTrack.addEventListener('pointerdown', e => { if (e.button === 0 || e.pointerType !== 'mouse') bookSwipe = { x: e.clientX, y: e.clientY }; });
menuTrack.addEventListener('pointerup', e => {
  if (!bookSwipe) return;
  const dx = e.clientX - bookSwipe.x, dy = e.clientY - bookSwipe.y;
  bookSwipe = null;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) goTo(book.cur + (dx < 0 ? 1 : -1));
});
menuTrack.addEventListener('pointercancel', () => { bookSwipe = null; });

// Pindah antara tampilan dua halaman dan satu halaman: bangun ulang, posisi dipetakan
singleMQ.addEventListener('change', () => {
  book.cur = book.single ? Math.ceil(book.cur / 2) : (book.cur === 0 ? 0 : 2 * book.cur - 1);
  buildBook();
});
buildBook();

/* ===== 14. ULASAN PELANGGAN ===== */
const fmt1 = n => n.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const starsHTML = rate => {
  const row = '<span class="stars-row">' + '<svg class="ico star" aria-hidden="true"><use href="#i-star"/></svg>'.repeat(5) + '</span>';
  return `<span class="stars" style="--rate:${clamp(rate, 0, 5)}" role="img" aria-label="Rating ${fmt1(rate)} dari 5"><span class="stars-bg" aria-hidden="true">${row}</span><span class="stars-fg" aria-hidden="true">${row}</span></span>`;
};
const formatDate = d => {
  if (/^\d{4}-\d{2}-\d{2}/.test(d || '')) {
    const date = new Date(d);
    if (!isNaN(date)) return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  return d || '';
};

function reviewStats() {
  const s = REVIEWS.summary;
  if (s && s.total > 0) return { avg: s.average, total: s.total, dist: s.distribution || {} };
  const items = REVIEWS.items;
  if (!items.length) return null;
  const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  items.forEach(r => { dist[clamp(Math.round(r.rating), 1, 5)]++; sum += r.rating; });
  return { avg: sum / items.length, total: items.length, dist };
}

const reviewCard = r => `
  <article class="rv-card">
    <span class="rv-quote" aria-hidden="true">&ldquo;</span>
    <div class="rv-head">
      <span class="avatar">${r.photo ? `<img src="${esc(r.photo)}" alt="" width="46" height="46" loading="lazy">` : esc((r.name || '?').trim().charAt(0).toUpperCase())}</span>
      <div><div class="rv-name">${esc(r.name)}</div>${r.source ? `<span class="rv-src">${esc(r.source)}</span>` : ''}</div>
    </div>
    ${starsHTML(r.rating)}
    <p class="rv-text">${esc(r.text)}</p>
    ${formatDate(r.date) || REVIEWS.isDemo ? `<div class="rv-meta"><span>${esc(formatDate(r.date))}</span>${REVIEWS.isDemo ? '<span class="rv-chip">Contoh</span>' : ''}</div>` : ''}
  </article>`;

const rvTrack = $('#rv-track');
const rvMain = $('.rv-main');
const rvDots = $('#rv-dots');
const rvSummary = $('#rv-summary');

function renderReviews() {
  const stats = reviewStats();
  if (!stats) {
    rvSummary.innerHTML = '<p class="rv-total" style="margin:0">Rating belum tersedia.</p>';
    rvTrack.innerHTML = '<p class="rv-empty">Ulasan pelanggan sedang kami kumpulkan. Sementara itu, Anda dapat melihat ulasan di Google.</p>';
    $('.rv-controls').hidden = true;
    $('#rv-all').hidden = true;
    return;
  }
  const rows = [5, 4, 3, 2, 1].map((star, k) => {
    const count = Number(stats.dist[star]) || 0;
    const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;
    return `<li><span class="lab">${star}${icon('star').replace('class="ico"', 'class="ico star"')}</span><div class="rv-bar" role="img" aria-label="${star} bintang: ${count} ulasan (${pct}%)"><i style="--w:${pct}%;--k:${k}"></i></div><span class="n">${count}</span></li>`;
  }).join('');
  rvSummary.innerHTML = `
    ${REVIEWS.isDemo ? '<span class="rv-badge">Data contoh</span>' : ''}
    <div class="rv-score"><span class="rv-avg">${fmt1(stats.avg)}</span><span class="rv-of">dari 5</span></div>
    ${starsHTML(stats.avg)}
    <p class="rv-total">Berdasarkan ${stats.total.toLocaleString('id-ID')} ulasan</p>
    <ul class="rv-dist">${rows}</ul>
    ${REVIEWS.isDemo ? '<p class="rv-foot">Angka dihitung dari ulasan contoh pada bagian ini, bukan rating asli warung.</p>' : ''}`;

  rvTrack.innerHTML = REVIEWS.items.map(reviewCard).join('');
  rvDots.innerHTML = REVIEWS.items.map((_, i) => `<button type="button" class="rv-dot" aria-label="Ulasan ${i + 1}"></button>`).join('');
}
renderReviews();
rvTrack.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.hidden = true; }, true);

if (REVIEWS.items.length) {
  const dots = $$('.rv-dot', rvDots);
  const rvCar = makeCarousel(rvTrack, {
    items: '.rv-card',
    prev: $('#rv-prev'),
    next: $('#rv-next'),
    onUpdate: ({ index }) => dots.forEach((d, i) => { if (i === index) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); })
  });
  dots.forEach((d, i) => d.addEventListener('click', () => rvCar.goTo(i)));

  const allBtn = $('#rv-all');
  allBtn.addEventListener('click', () => {
    const on = rvMain.classList.toggle('is-all');
    allBtn.setAttribute('aria-expanded', String(on));
    allBtn.textContent = on ? 'Tampilkan Ringkas' : 'Lihat Semua Ulasan';
    if (!on) { rvTrack.scrollLeft = 0; rvCar.update(); }
  });
}

/* ===== 15. LIGHTBOX GALERI: tombol, keyboard, swipe ===== */
const lightbox = $('#lightbox');
const lbImg = $('#lightbox-img');
const lbStage = $('#lb-stage');
let lbItems = [];
let lbIndex = 0;
let lbOpen = false;
let lbOpener = null;
let lbToken = 0;

const lbSource = i => { const img = $('img', lbItems[i]); return { src: img.currentSrc || img.src, alt: img.alt }; };

function showPhoto(i, animate = true) {
  lbIndex = mod(i, lbItems.length);
  const token = ++lbToken;
  const { src, alt } = lbSource(lbIndex);
  const apply = () => {
    if (token !== lbToken) return;
    lbImg.src = src;
    lbImg.alt = alt;
    $('#lb-cap').textContent = alt;
    if (lbImg.complete && lbImg.naturalWidth) lbImg.classList.add('in');
  };
  $('#lb-count').textContent = `${lbIndex + 1} / ${lbItems.length}`;
  lbImg.style.translate = '';
  const wasShown = lbImg.classList.contains('in');
  lbImg.classList.remove('in');
  if (animate && wasShown && !reduceMotion) setTimeout(apply, 240); else apply();
  [lbIndex + 1, lbIndex - 1].forEach(n => { new Image().src = lbSource(mod(n, lbItems.length)).src; }); // muat foto tetangga
}
lbImg.addEventListener('load', () => { if (lbOpen) lbImg.classList.add('in'); });

function openLightbox(btn) {
  lbItems = $$('.gal:not(.img-missing)');
  if (!lbItems.length) return;
  lbOpener = btn;
  lbOpen = true;
  lightbox.hidden = false;
  lightbox.inert = false;
  lockState.lightbox = true;
  syncLock();
  showPhoto(Math.max(0, lbItems.indexOf(btn)), false);
  void lightbox.offsetWidth;
  lightbox.classList.add('is-open');
  setTimeout(() => { if (lbOpen) $('#lb-close').focus({ preventScroll: true }); }, 60);
}
function closeLightbox() {
  if (!lbOpen) return;
  lbOpen = false;
  lbToken++;
  lightbox.classList.remove('is-open');
  lightbox.inert = true;
  lockState.lightbox = false;
  syncLock();
  if (lbOpener && lbOpener.focus) lbOpener.focus({ preventScroll: true });
  setTimeout(() => {
    if (lbOpen) return;
    lightbox.hidden = true;
    lbImg.classList.remove('in');
    lbImg.removeAttribute('src');
  }, 500);
}

$('#gallery').addEventListener('click', e => {
  const btn = e.target.closest('.gal');
  if (btn && !btn.disabled) openLightbox(btn);
});
$('#lb-prev').addEventListener('click', () => lbItems.length && showPhoto(lbIndex - 1));
$('#lb-next').addEventListener('click', () => lbItems.length && showPhoto(lbIndex + 1));
$('#lb-close').addEventListener('click', closeLightbox);
$('[data-lb-close]', lightbox).addEventListener('click', closeLightbox);

// Swipe (sentuh/pen/mouse): geser kiri-kanan = ganti foto, geser ke bawah = tutup
let sw = null;
lbStage.addEventListener('pointerdown', e => {
  if (e.button > 0 || e.target.closest('button')) return;
  sw = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
  lbImg.classList.add('is-drag');
});
window.addEventListener('pointermove', e => {
  if (!sw) return;
  sw.dx = e.clientX - sw.x;
  sw.dy = e.clientY - sw.y;
  lbImg.style.translate = Math.abs(sw.dy) > Math.abs(sw.dx) ? `0 ${sw.dy}px` : `${sw.dx}px 0`;
});
const endSwipe = () => {
  if (!sw) return;
  const { dx, dy } = sw;
  sw = null;
  lbImg.classList.remove('is-drag');
  const ax = Math.abs(dx), ay = Math.abs(dy);
  if (ay > 90 && ay > ax) closeLightbox();
  else if (ax > 50 && ax > ay) showPhoto(lbIndex + (dx < 0 ? 1 : -1));
  else lbImg.style.translate = '';
  lbStage.dataset.moved = ax > 6 || ay > 6 ? '1' : '';
};
window.addEventListener('pointerup', endSwipe);
window.addEventListener('pointercancel', endSwipe);
lbStage.addEventListener('click', e => {
  if (e.target === lbStage && !lbStage.dataset.moved) closeLightbox();
  lbStage.dataset.moved = '';
});

/* ===== Keyboard global ===== */
document.addEventListener('keydown', e => {
  if (lbOpen) {
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') showPhoto(lbIndex - 1);
    else if (e.key === 'ArrowRight') showPhoto(lbIndex + 1);
    else trapTab(e, lightbox);
    return;
  }
  if (e.key === 'Escape') {
    if (cartOpen) closeCart();
    else if (menuOpen) { closeMenu(); burger.focus({ preventScroll: true }); }
  }
});

/* ===== 16. KURSOR KUSTOM (dot + lingkaran; hanya untuk mouse) ===== */
if (finePointer) {
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="cursor-ring"><i></i></span><span class="cursor-dot"></span>';
  document.body.appendChild(cursor);
  const ring = cursor.firstElementChild;
  const dot = cursor.lastElementChild;
  const label = ring.firstElementChild;
  document.documentElement.classList.add('has-cursor');

  const ease = reduceMotion ? 1 : 0.2;
  let tx = 0, ty = 0, rx = 0, ry = 0, shown = false, running = false;
  const loop = () => {
    rx += (tx - rx) * ease;
    ry += (ty - ry) * ease;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    if (Math.abs(tx - rx) > 0.1 || Math.abs(ty - ry) > 0.1) requestAnimationFrame(loop); else running = false;
  };
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY;
    dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`; // dot selalu persis di pointer
    if (!shown) { shown = true; rx = tx; ry = ty; cursor.classList.add('is-on'); }
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });

  const INTERACTIVE = 'a[href], button, label, summary, select, [role="button"]';
  const LABELS = { view: 'VIEW', drag: 'GESER' };
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return;
    const t = e.target;
    let state = 'default';
    if (t.closest('input, textarea')) state = 'text';
    else {
      const it = t.closest(INTERACTIVE);
      if (it) state = it.disabled ? 'default' : (it.dataset.cursor || 'link');
      else { const c = t.closest('[data-cursor]'); if (c) state = c.dataset.cursor; }
    }
    cursor.dataset.state = state;
    label.textContent = LABELS[state] || '';
    cursor.classList.toggle('on-dark', !!t.closest('.on-dark'));
    // Di atas iframe (peta) mouse tidak terbaca halaman ini: sembunyikan kursor kustom
    if (shown) cursor.classList.toggle('is-on', t.tagName !== 'IFRAME');
  });
  document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.documentElement.addEventListener('mouseleave', () => cursor.classList.remove('is-on'));
  document.documentElement.addEventListener('mouseenter', () => { if (shown) cursor.classList.add('is-on'); });
}

updateCartUI();