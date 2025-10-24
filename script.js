/* ===== SimpleShop — script.js =====
   Features:
   - product list from a JS array
   - search + category filter
   - product modal with qty + add to cart
   - cart drawer with update/remove and localStorage persistence
   - simple checkout simulation
*/

// ---------- Sample product data ----------
const PRODUCTS = [
  { id: 1, title: "Classic T-Shirt", price: 499, category: "Clothing", image: "https://via.placeholder.com/600x400?text=T-Shirt", desc: "Comfortable cotton t-shirt. Available in multiple sizes."},
  { id: 2, title: "Noise Cancelling Headphones", price: 3499, category: "Electronics", image: "https://via.placeholder.com/600x400?text=Headphones", desc: "Over-ear headphones with active noise cancelling."},
  { id: 3, title: "Running Sneakers", price: 2599, category: "Footwear", image: "https://via.placeholder.com/600x400?text=Sneakers", desc: "Lightweight sneakers with breathable upper."},
  { id: 4, title: "Smartwatch Pro", price: 5999, category: "Electronics", image: "https://via.placeholder.com/600x400?text=Smartwatch", desc: "Heart-rate, sleep tracking and notifications."},
  { id: 5, title: "Denim Jacket", price: 2799, category: "Clothing", image: "https://via.placeholder.com/600x400?text=Jacket", desc: "Classic fit denim jacket."},
  { id: 6, title: "Travel Backpack", price: 1899, category: "Accessories", image: "https://via.placeholder.com/600x400?text=Backpack", desc: "Durable backpack with laptop compartment."}
];

// ---------- DOM refs ----------
const productsEl = document.getElementById("products");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category-filter");
const emptyState = document.getElementById("empty");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const modalDesc = document.getElementById("modal-desc");
const modalPrice = document.getElementById("modal-price");
const modalImage = document.getElementById("modal-image");
const modalQty = document.getElementById("modal-qty");
const modalAdd = document.getElementById("modal-add");
const modalClose = document.getElementById("modal-close");

const cartBtn = document.getElementById("cart-btn");
const cartDrawer = document.getElementById("cart-drawer");
const cartClose = document.getElementById("cart-close");
const cartItemsEl = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotalEl = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");

const checkoutModal = document.getElementById("checkout-modal");
const checkoutClose = document.getElementById("checkout-close");
const orderSummary = document.getElementById("order-summary");
const placeOrderBtn = document.getElementById("place-order");

// ---------- Cart state (persisted) ----------
let cart = JSON.parse(localStorage.getItem("simpleShopCart") || "[]");

// ---------- Utility functions ----------
function saveCart(){ localStorage.setItem("simpleShopCart", JSON.stringify(cart)); }
function updateCartUI(){
  cartCount.textContent = cart.reduce((s,i)=>s+i.qty,0);
  cartItemsEl.innerHTML = "";
  let total = 0;
  if(cart.length === 0){
    const li = document.createElement("li");
    li.textContent = "Your cart is empty.";
    li.style.color = "#6b7280";
    cartItemsEl.appendChild(li);
  } else {
    cart.forEach(item => {
      const li = document.createElement("li");
      li.className = "cart-item";
      li.innerHTML = `
        <img src="${item.image}" alt="${item.title}">
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong>${item.title}</strong>
            <button data-remove="${item.id}" style="background:none;border:none;cursor:pointer;color:#ef4444">Remove</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
            <div class="qty-control">
              <button data-dec="${item.id}" class="btn" style="padding:6px">−</button>
              <input data-qty="${item.id}" type="number" min="1" value="${item.qty}" />
              <button data-inc="${item.id}" class="btn" style="padding:6px">+</button>
            </div>
            <div>₹${item.price * item.qty}</div>
          </div>
        </div>
      `;
      cartItemsEl.appendChild(li);
      total += item.price * item.qty;
    });
  }
  cartTotalEl.textContent = total;
  saveCart();
}

// ---------- Render products ----------
function renderProducts(list){
  productsEl.innerHTML = "";
  if(list.length === 0){
    emptyState.style.display = "block";
    return;
  } else {
    emptyState.style.display = "none";
  }

  list.forEach(p => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.image}" alt="${p.title}" />
      <div>
        <div class="meta">
          <h4>${p.title}</h4>
          <div class="price">₹${p.price}</div>
        </div>
        <p style="color:var(--muted);margin:8px 0 12px">${p.category}</p>
        <div class="actions">
          <button class="btn" data-details="${p.id}">Details</button>
          <button class="btn-primary" data-add="${p.id}">Add to Cart</button>
        </div>
      </div>
    `;
    productsEl.appendChild(card);
  });
}

// ---------- Filters ----------
function populateCategories(){
  const cats = Array.from(new Set(PRODUCTS.map(p => p.category)));
  cats.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    categorySelect.appendChild(opt);
  });
}

// ---------- Product modal ----------
let currentProduct = null;
function openModal(product){
  currentProduct = product;
  modalTitle.textContent = product.title;
  modalDesc.textContent = product.desc;
  modalPrice.textContent = product.price;
  modalImage.src = product.image;
  modalQty.value = 1;
  modal.setAttribute("aria-hidden","false");
}
function closeModal(){ modal.setAttribute("aria-hidden","true"); }

// ---------- Cart operations ----------
function addToCart(product, qty=1){
  const idx = cart.findIndex(i => i.id === product.id);
  if(idx >= 0){
    cart[idx].qty += qty;
  } else {
    cart.push({ id: product.id, title: product.title, price: product.price, image: product.image, qty });
  }
  updateCartUI();
  // open drawer for feedback
  openCart();
}

function removeFromCart(id){
  cart = cart.filter(i => i.id !== id);
  updateCartUI();
}

function setQty(id, qty){
  qty = Math.max(1, Math.floor(qty || 1));
  const item = cart.find(i => i.id === id);
  if(item){
    item.qty = qty;
    updateCartUI();
  }
}

// ---------- Drawer open/close ----------
function openCart(){ cartDrawer.setAttribute("aria-hidden","false"); }
function closeCartDrawer(){ cartDrawer.setAttribute("aria-hidden","true"); }

// ---------- Checkout ----------
function openCheckout(){
  // build summary
  if(cart.length === 0){
    alert("Your cart is empty.");
    return;
  }
  orderSummary.innerHTML = "";
  let total = 0;
  cart.forEach(i=>{
    const div = document.createElement("div");
    div.style.display = "flex";
    div.style.justifyContent = "space-between";
    div.style.marginBottom = "8px";
    div.textContent = `${i.title} x ${i.qty}`;
    const price = document.createElement("span");
    price.textContent = `₹${i.price * i.qty}`;
    div.appendChild(price);
    orderSummary.appendChild(div);
    total += i.price * i.qty;
  });
  const hr = document.createElement("hr");
  hr.style.margin = "12px 0";
  orderSummary.appendChild(hr);
  const tot = document.createElement("div");
  tot.style.display = "flex";
  tot.style.justifyContent = "space-between";
  tot.innerHTML = `<strong>Total</strong><strong>₹${total}</strong>`;
  orderSummary.appendChild(tot);

  checkoutModal.setAttribute("aria-hidden","false");
}

// Place order simulation
function placeOrder(){
  // For demo: clear cart and show thanks
  const totalItems = cart.reduce((s,i)=>s+i.qty,0);
  cart = [];
  saveCart();
  updateCartUI();
  checkoutModal.setAttribute("aria-hidden","true");
  closeCartDrawer();
  alert(`Thank you! Your order for ${totalItems} item(s) has been placed (demo).`);
}

// ---------- Event listeners ----------
document.addEventListener("click", (e) => {
  // product details
  const detailsId = e.target.dataset.details;
  if(detailsId){
    const p = PRODUCTS.find(x => x.id === +detailsId);
    openModal(p);
    return;
  }
  // add to cart (from product card)
  const addId = e.target.dataset.add;
  if(addId){
    const p = PRODUCTS.find(x => x.id === +addId);
    addToCart(p,1);
    return;
  }
  // modal add
  if(e.target.id === "modal-add"){
    const qty = parseInt(modalQty.value, 10) || 1;
    addToCart(currentProduct, qty);
    closeModal();
    return;
  }
  // modal close
  if(e.target.id === "modal-close") closeModal();
  // cart open/close
  if(e.target.id === "cart-btn" || e.target.closest("#cart-btn")) openCart();
  if(e.target.id === "cart-close") closeCartDrawer();
  // cart item remove
  if(e.target.dataset.remove){
    removeFromCart(+e.target.dataset.remove);
    return;
  }
  // cart inc/dec
  if(e.target.dataset.inc){
    const id = +e.target.dataset.inc;
    const it = cart.find(x=>x.id===id);
    if(it) setQty(id, it.qty + 1);
    return;
  }
  if(e.target.dataset.dec){
    const id = +e.target.dataset.dec;
    const it = cart.find(x=>x.id===id);
    if(it) setQty(id, Math.max(1, it.qty - 1));
    return;
  }
});

cartItemsEl.addEventListener("input", (e) => {
  const id = e.target.dataset.qty;
  if(id){
    setQty(+id, +e.target.value);
  }
});

// search + filter
searchInput.addEventListener("input", applyFilters);
categorySelect.addEventListener("change", applyFilters);

function applyFilters(){
  const q = searchInput.value.trim().toLowerCase();
  const cat = categorySelect.value;
  let filtered = PRODUCTS.filter(p => {
    return p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
  });
  if(cat !== "all"){
    filtered = filtered.filter(p => p.category === cat);
  }
  renderProducts(filtered);
}

// cart UI buttons
cartBtn.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCartDrawer);
checkoutBtn.addEventListener("click", openCheckout);
checkoutClose.addEventListener("click", ()=> checkoutModal.setAttribute("aria-hidden","true"));
placeOrderBtn.addEventListener("click", placeOrder);

// keyboard: close modal on ESC
document.addEventListener("keydown", (e)=> {
  if(e.key === "Escape"){
    closeModal();
    closeCartDrawer();
    checkoutModal.setAttribute("aria-hidden","true");
  }
});

// initialize
(function init(){
  populateCategories();
  renderProducts(PRODUCTS);
  updateCartUI();
})();
