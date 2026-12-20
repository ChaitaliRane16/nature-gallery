const ITEMS = [
  { id: 'sunset-hills', title: 'Sunset Over Hills', category: 'sunset', tags: ['sunset', 'hills', 'orange'], price: 500, img: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee' },
  { id: 'forest-path', title: 'Green Forest Path', category: 'forest', tags: ['green', 'forest', 'sun'], price: 450, img: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470' },
  { id: 'ocean-breeze', title: 'Ocean Breeze', category: 'ocean', tags: ['ocean', 'blue', 'nature'], price: 500, img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e' },
  { id: 'golden-fields', title: 'Golden Fields', category: 'sunset', tags: ['sunset', 'hills', 'cloud'], price: 400, img: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05' }
];

const ORDERS_KEY = 'ng_demo_orders_v1';
const THEME_KEY = 'ng_theme_v1';
let activeItem = null;

const getOrders = () => JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
const saveOrders = (orders) => localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

function setTheme(theme) {
  document.body.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
  document.getElementById('themeToggle').textContent = theme === 'dark' ? '☀️' : '🌙';
  document.getElementById('currentTheme').textContent = theme;
}

function renderGallery() {
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  const cat = document.getElementById('categoryFilter').value;
  const grid = document.getElementById('galleryGrid');

  const filtered = ITEMS.filter((item) => {
    const matchesCat = cat === 'all' || item.category === cat;
    const matchesText = !q || item.title.toLowerCase().includes(q) || item.tags.some((t) => t.includes(q));
    return matchesCat && matchesText;
  });

  grid.innerHTML = filtered.map((item) => `
    <article class="card">
      <img src="${item.img}" alt="${item.title}" loading="lazy" />
      <div class="card-body">
        <h3>${item.title}</h3>
        <span class="muted">From ₹${item.price} · ${item.tags.join(', ')}</span>
        <button type="button" class="btn primary" data-open="${item.id}">Inspect & Order</button>
      </div>
    </article>
  `).join('') || '<p class="muted">No matching prints found.</p>';
}

function renderOrders() {
  const orders = getOrders();
  document.getElementById('orderCount').textContent = String(orders.length);
  const el = document.getElementById('ordersList');
  if (!orders.length) {
    el.innerHTML = '<p class="muted">No demo orders recorded yet.</p>';
    return;
  }
  el.innerHTML = orders.map((o) => `
    <div style="padding:8px 0;border-bottom:1px solid var(--border)">
      <strong>${o.title}</strong> — ${o.edition} <span class="muted">(${o.createdAt})</span>
    </div>
  `).join('');
}

function runHealthChecks() {
  try {
    localStorage.setItem('ng_probe', 'ok');
    localStorage.removeItem('ng_probe');
    document.getElementById('storageHealth').textContent = 'OK (localStorage writable)';
  } catch {
    document.getElementById('storageHealth').textContent = 'DEGRADED';
  }
  Promise.all(ITEMS.map((i) => new Promise((res) => {
    const img = new Image();
    img.onload = () => res(true);
    img.onerror = () => res(false);
    img.src = i.img;
  }))).then((results) => {
    const okCount = results.filter(Boolean).length;
    document.getElementById('assetHealth').textContent = `${okCount}/${results.length} images reachable`;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setTheme(localStorage.getItem(THEME_KEY) || 'light');
  renderGallery();
  renderOrders();
  runHealthChecks();

  document.querySelectorAll('.nav-btn[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn[data-view]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
      document.getElementById(`view-${btn.dataset.view}`).classList.add('active');
    });
  });

  document.getElementById('themeToggle').addEventListener('click', () => {
    setTheme(document.body.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('searchInput').addEventListener('input', renderGallery);
  document.getElementById('categoryFilter').addEventListener('change', renderGallery);

  const dialog = document.getElementById('detailDialog');
  document.getElementById('galleryGrid').addEventListener('click', (e) => {
    const id = e.target.dataset.open;
    if (!id) return;
    activeItem = ITEMS.find((i) => i.id === id);
    if (!activeItem) return;
    document.getElementById('dlgTitle').textContent = activeItem.title;
    document.getElementById('dlgImg').src = activeItem.img;
    document.getElementById('dlgImg').alt = activeItem.title;
    document.getElementById('dlgMeta').textContent = `Base price: ₹${activeItem.price} · Category: ${activeItem.category}`;
    dialog.showModal();
  });

  document.getElementById('closeDialog').addEventListener('click', () => dialog.close());
  document.getElementById('confirmOrderBtn').addEventListener('click', () => {
    if (!activeItem) return;
    const edition = document.getElementById('dlgEdition').value;
    const orders = getOrders();
    orders.unshift({ title: activeItem.title, edition, createdAt: new Date().toLocaleString() });
    saveOrders(orders);
    renderOrders();
    dialog.close();
  });

  document.getElementById('inquiryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reqName').value.trim();
    const email = document.getElementById('reqEmail').value.trim();
    const notes = document.getElementById('reqNotes').value.trim();
    const fb = document.getElementById('reqFeedback');
    if (!name || !email || !notes) {
      fb.textContent = 'Please complete all fields.';
      return;
    }
    fb.textContent = `Logged demo inquiry for ${name} (${email}).`;
    e.target.reset();
  });
});