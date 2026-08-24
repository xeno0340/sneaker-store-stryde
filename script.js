// shared logic for all pages - theme, cart, product data, small UI helpers

// ---------- product data ----------
// used by index.html (featured section) and products.html (full grid)
const PRODUCTS = [
    { id: 1, name: "Air Runner Max", brand: "Nike", category: "running", price: 8999, oldPrice: 10999, tag: "Sale", color: "#ff4d2d", img: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80", desc: "Lightweight cushioned trainer built for daily mileage, with a breathable mesh upper and responsive foam sole." },
    { id: 2, name: "UltraBoost Street", brand: "Adidas", category: "lifestyle", price: 10499, tag: "New", color: "#2d5bff", img: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&q=80", desc: "Boost-cushioned lifestyle sneaker that pairs street-ready style with all-day comfort." },
    { id: 3, name: "Chuck Classic Hi", brand: "Converse", category: "lifestyle", price: 4499, color: "#111111", img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&q=80", desc: "The timeless high-top canvas silhouette - a wardrobe staple that goes with everything." },
    { id: 4, name: "Velocity Pro", brand: "Puma", category: "running", price: 7299, tag: "Bestseller", color: "#e0303f", img: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80", desc: "Grippy outsole and snug knit fit make this our top pick for tempo runs." },
    { id: 5, name: "OldSkool 36", brand: "Vans", category: "skate", price: 5999, color: "#1a1a2e", img: "https://images.unsplash.com/photo-1465453869711-7e174808ace9?w=600&q=80", desc: "Reinforced toe caps and a durable waffle outsole - built to survive the skatepark." },
    { id: 6, name: "GEL-Trainer X", brand: "ASICS", category: "running", price: 9499, color: "#0f9d58", img: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&q=80", desc: "Gel cushioning technology absorbs impact for long, comfortable runs." },
    { id: 7, name: "Classic Leather 90", brand: "Reebok", category: "lifestyle", price: 6499, oldPrice: 7999, tag: "Sale", color: "#8a2be2", img: "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=600&q=80", desc: "Soft leather upper on a retro-inspired sole - clean, simple, and easy to style." },
    { id: 8, name: "990 Heritage", brand: "New Balance", category: "lifestyle", price: 11999, tag: "New", color: "#4b4b4b", img: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&q=80", desc: "Premium suede and mesh construction with encap midsole support - a modern classic." },
    { id: 9, name: "Court Vision Lo", brand: "Nike", category: "basketball", price: 6999, color: "#ff8c00", img: "https://images.unsplash.com/photo-1605348532760-6753d2c43329?w=600&q=80", desc: "Court-inspired low-top with a padded collar for on-court comfort and street style." },
    { id: 10, name: "Cloudfoam Pulse", brand: "Adidas", category: "running", price: 5499, color: "#00b8d9", img: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&q=80", desc: "Soft cloudfoam midsole for a plush, pillowy step-in feel from the first wear." },
];

const CART_KEY = "sneaker_cart";
const SIZES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];

// ---------- theme ----------
function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
}

function initTheme() {
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));

    const toggle = document.getElementById("themeToggle");
    if (!toggle) return;
    toggle.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        applyTheme(current === "dark" ? "light" : "dark");
    });
}

// ---------- cart helpers ----------
function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
}

function addToCart(productId, size = "UK 9") {
    const cart = getCart();
    const existing = cart.find(i => i.id === productId && i.size === size);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id: productId, size, qty: 1 });
    }
    saveCart(cart);
    const product = PRODUCTS.find(p => p.id === productId);
    showToast(`${product ? product.name : "Item"} added to cart`);
}

function removeFromCart(productId, size) {
    const cart = getCart().filter(i => !(i.id === productId && i.size === size));
    saveCart(cart);
}

function changeQty(productId, size, delta) {
    const cart = getCart();
    const item = cart.find(i => i.id === productId && i.size === size);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
        removeFromCart(productId, size);
        return;
    }
    saveCart(cart);
}

function cartCount() {
    return getCart().reduce((sum, i) => sum + i.qty, 0);
}

function cartSubtotal() {
    const cart = getCart();
    return cart.reduce((sum, i) => {
        const p = PRODUCTS.find(p => p.id === i.id);
        return sum + (p ? p.price * i.qty : 0);
    }, 0);
}

function updateCartBadge() {
    document.querySelectorAll(".cart-badge").forEach(el => {
        el.textContent = cartCount();
    });
    // keep the mini-cart dropdown in sync if it's open
    const panel = document.getElementById("miniCart");
    if (panel && panel.classList.contains("open")) renderMiniCart();
}

// ---------- mini-cart dropdown (navbar) ----------
function toggleMiniCart(e) {
    e.stopPropagation();
    e.preventDefault();
    const panel = document.getElementById("miniCart");
    if (!panel) return;
    const isOpen = panel.classList.contains("open");
    closeMiniCart();
    if (!isOpen) {
        renderMiniCart();
        panel.classList.add("open");
    }
}

function closeMiniCart() {
    const panel = document.getElementById("miniCart");
    if (panel) panel.classList.remove("open");
}

function renderMiniCart() {
    const panel = document.getElementById("miniCart");
    if (!panel) return;
    const cart = getCart();

    if (cart.length === 0) {
        panel.innerHTML = `<div class="mini-cart-empty">Your cart is empty</div>`;
        return;
    }

    const rows = cart.map(item => {
        const p = PRODUCTS.find(pr => pr.id === item.id);
        if (!p) return "";
        return `
      <div class="mini-cart-item">
        <img src="${p.img}" alt="${p.name}" onerror="this.style.background='color-mix(in srgb, ${p.color} 25%, var(--surface-2))'; this.src=''">
        <div style="flex:1; min-width:0;">
          <div style="font-weight:600; font-size:0.86rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${p.name}</div>
          <div style="color:var(--text-dim); font-size:0.76rem;">${item.size} &middot; Qty ${item.qty}</div>
        </div>
        <div style="font-weight:700; font-size:0.85rem; flex-shrink:0;">₹${p.price * item.qty}</div>
      </div>`;
    }).join("");

    panel.innerHTML = `
    <div class="mini-cart-items">${rows}</div>
    <div class="mini-cart-footer">
      <div class="summary-row total" style="margin-bottom:14px;"><span>Subtotal</span><span>₹${cartSubtotal()}</span></div>
      <a href="cart.html" class="btn btn-primary btn-block">View Cart</a>
    </div>`;
}

// close the mini-cart when clicking anywhere outside it
document.addEventListener("click", (e) => {
    if (!e.target.closest(".cart-dropdown")) closeMiniCart();
});

// ---------- product quick-view modal ----------
let modalSize = null;

function openProductModal(id) {
    const modal = document.getElementById("productModal");
    const p = PRODUCTS.find(pr => pr.id === id);
    if (!modal || !p) return;

    modalSize = null;
    document.getElementById("modalBox").innerHTML = `
    <button class="modal-close" onclick="closeProductModal()" aria-label="Close">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
    </button>
    <div class="modal-content">
      <div class="modal-media" style="color:${p.color}">
        ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
        <img src="${p.img}" alt="${p.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'">
        <div class="media-fallback" style="display:none; width:100%; height:100%; align-items:center; justify-content:center; background:color-mix(in srgb, ${p.color} 18%, var(--surface-2));">
          <div style="width:60%; color:${p.color}">${FALLBACK_ICON}</div>
        </div>
      </div>
      <div class="modal-info">
        <span class="product-brand">${p.brand}</span>
        <h2 style="font-family:var(--font-display); font-size:1.6rem; margin:6px 0 14px;">${p.name}</h2>
        <span class="product-price" style="font-size:1.35rem;">${p.oldPrice ? `<span class="old">₹${p.oldPrice}</span>` : ""}₹${p.price}</span>
        <p style="color:var(--text-dim); font-size:0.92rem; margin:18px 0;">${p.desc || ""}</p>
        <div style="margin-bottom:24px;">
          <label style="font-size:0.82rem; font-weight:600; color:var(--text-dim); display:block; margin-bottom:10px;">Select Size</label>
          <div class="size-grid" id="modalSizeGrid">
            ${SIZES.map(s => `<button class="size-chip" onclick="selectModalSize(this, '${s}')">${s}</button>`).join("")}
          </div>
        </div>
        <button class="btn btn-primary btn-block" onclick="addModalToCart(${p.id})">Add to Cart</button>
      </div>
    </div>`;

    modal.classList.add("open");
    document.body.style.overflow = "hidden";
}

function closeProductModal() {
    const modal = document.getElementById("productModal");
    if (modal) modal.classList.remove("open");
    document.body.style.overflow = "";
}

function selectModalSize(el, size) {
    document.querySelectorAll("#modalSizeGrid .size-chip").forEach(c => c.classList.remove("selected"));
    el.classList.add("selected");
    modalSize = size;
}

function addModalToCart(id) {
    if (!modalSize) {
        showToast("Please select a size first");
        return;
    }
    addToCart(id, modalSize);
    closeProductModal();
}

// ---------- toast ----------
let toastTimer;
function showToast(message) {
    let toast = document.querySelector(".toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast";
        toast.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"></polyline></svg><span></span>`;
        document.body.appendChild(toast);
    }
    toast.querySelector("span").textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

// ---------- mobile nav ----------
function initNavToggle() {
    const btn = document.getElementById("navToggle");
    const links = document.getElementById("navLinks");
    if (!btn || !links) return;
    btn.addEventListener("click", () => links.classList.toggle("open"));
    links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => links.classList.remove("open")));
}

// ---------- scroll reveal ----------
function initScrollReveal() {
    const items = document.querySelectorAll(".reveal, .reveal-scale");
    if (!items.length) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    items.forEach(el => observer.observe(el));
}

// fallback sneaker icon shown if a product photo fails to load
const FALLBACK_ICON = `
  <svg viewBox="0 0 100 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 42 C8 34 14 30 22 29 L34 27 C40 26 44 22 48 18 C52 14 58 12 64 14 L82 20 C90 23 94 29 94 36 L94 44 C94 47 91 49 88 49 L14 49 C10 49 8 46 8 42 Z" fill="currentColor" opacity="0.9"/>
    <path d="M8 44 L94 44 L94 45 C94 47 92 49 89 49 L13 49 C10 49 8 47 8 45 Z" fill="black" opacity="0.2"/>
    <path d="M46 21 L55 31 M52 18 L61 28 M58 16 L67 26" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;

// builds one product card - reused on landing (featured) and products page
function renderProductCard(p) {
    return `
    <article class="product-card reveal">
            <div class="product-media" style="color:${p.color}; cursor:pointer;" onclick="openProductModal(${p.id})">
        ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
        <button class="product-wish" onclick="event.stopPropagation(); this.classList.toggle('active')" aria-label="Wishlist">
          <svg viewBox="0 0 24 24"><path d="M12 21s-7-4.35-9.5-8.5C.5 8.5 3 5 6.5 5c2 0 3.5 1.2 4.5 2.8C12 6.2 13.5 5 15.5 5 19 5 21.5 8.5 19.5 12.5 17 16.65 12 21 12 21Z"/></svg>
        </button>
        <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'">
        <div class="media-fallback" style="display:none; width:100%; height:100%; align-items:center; justify-content:center; background:color-mix(in srgb, ${p.color} 18%, var(--surface-2));">
          <div style="width:70%; color:${p.color}">${FALLBACK_ICON}</div>
        </div>
      </div>
      <div class="product-info">
        <span class="product-brand">${p.brand}</span>
        <h3 class="product-name" style="cursor:pointer;" onclick="openProductModal(${p.id})">${p.name}</h3>
        <div class="product-bottom">
          <span class="product-price">${p.oldPrice ? `<span class="old">₹${p.oldPrice}</span>` : ""}₹${p.price}</span>
          <button class="add-cart-btn" onclick="addToCart(${p.id})" aria-label="Add to cart">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </button>
        </div>
      </div>
    </article>`;
}

// close modal on overlay click or Escape key
function initProductModal() {
    const modal = document.getElementById("productModal");
    if (!modal) return;
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeProductModal();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeProductModal();
    });
}

// runs on every page
document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavToggle();
    updateCartBadge();
    initScrollReveal();
    initProductModal();
});