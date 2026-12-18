const PRODUCTS = [
  {id:1,name:"Wireless Headphones",cat:"Electronics",price:79.99,icon:"🎧",bg:"#dbe5ff"},
  {id:2,name:"Smartphone 128GB",cat:"Electronics",price:349,icon:"📱",bg:"#d4f0e6"},
  {id:3,name:"Bluetooth Speaker",cat:"Electronics",price:45.5,icon:"🔊",bg:"#ffe3d6"},
  {id:4,name:"Denim Jacket",cat:"Fashion",price:64,icon:"🧥",bg:"#e2e0ff"},
  {id:5,name:"Cotton T-Shirt",cat:"Fashion",price:18.99,icon:"👕",bg:"#ffe0ea"},
  {id:6,name:"Running Shoes",cat:"Footwear",price:89,icon:"👟",bg:"#d9f2ff"},
  {id:7,name:"Leather Boots",cat:"Footwear",price:112,icon:"🥾",bg:"#f3e6d4"},
  {id:8,name:"Classic Wrist Watch",cat:"Watches",price:129.9,icon:"⌚",bg:"#e8e8f0"},
  {id:9,name:"Smart Watch",cat:"Watches",price:199,icon:"⌚",bg:"#d6f5f0"},
  {id:10,name:"Air Fryer",cat:"Home Appliances",price:94.99,icon:"🍟",bg:"#fff0c9"},
  {id:11,name:"Robot Vacuum",cat:"Home Appliances",price:249,icon:"🧹",bg:"#e0f0d6"},
  {id:12,name:"Yoga Mat",cat:"Sports",price:24,icon:"🧘",bg:"#f5dcf5"},
  {id:13,name:"Football",cat:"Sports",price:21.5,icon:"⚽",bg:"#dcf5dc"},
  {id:14,name:"Cricket Bat",cat:"Sports",price:58,icon:"🏏",bg:"#ffe9c9"}
];
const CATS = ["All", ...new Set(PRODUCTS.map(p => p.cat))];
const money = n => "$" + n.toFixed(2);
const $ = id => document.getElementById(id);
const state = {cat:"All", q:"", sort:"default", cart:{}};

// Persist the cart so it survives a refresh
try { state.cart = JSON.parse(localStorage.getItem("shopzone-cart")) || {}; } catch (e) {}
const save = () => { try { localStorage.setItem("shopzone-cart", JSON.stringify(state.cart)); } catch (e) {} };

function visible() {
  let list = PRODUCTS.filter(p =>
    (state.cat === "All" || p.cat === state.cat) &&
    p.name.toLowerCase().includes(state.q.toLowerCase()));
  if (state.sort === "low") list.sort((a, b) => a.price - b.price);
  if (state.sort === "high") list.sort((a, b) => b.price - a.price);
  if (state.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

function renderChips() {
  $("chips").innerHTML = CATS.map(c =>
    `<button class="chip" data-cat="${c}" aria-pressed="${c === state.cat}">${c}</button>`).join("");
}

function renderGrid() {
  const list = visible();
  $("grid").innerHTML = list.length ? list.map(p => `
    <article class="card">
      <div class="thumb" style="background:${p.bg}" aria-hidden="true">${p.icon}</div>
      <div class="info">
        <h3>${p.name}</h3><span class="cat">${p.cat}</span>
        <span class="price">${money(p.price)}</span>
        <button class="add" data-add="${p.id}">Add to cart</button>
      </div>
    </article>`).join("")
    : `<p class="empty">No products match your search. Try a different word or category.</p>`;
}

function renderCart() {
  const entries = Object.entries(state.cart).map(([id, qty]) => ({p: PRODUCTS.find(x => x.id == id), qty}));
  const count = entries.reduce((s, e) => s + e.qty, 0);
  const total = entries.reduce((s, e) => s + e.qty * e.p.price, 0);
  $("count").textContent = count;
  $("total").textContent = money(total);
  $("checkout").disabled = !count;
  $("items").innerHTML = entries.length ? entries.map(({p, qty}) => `
    <div class="row">
      <span class="ic">${p.icon}</span>
      <div class="meta"><strong>${p.name}</strong><div>${money(p.price)}</div>
        <div class="qty">
          <button data-dec="${p.id}" aria-label="Decrease quantity">&minus;</button>
          <span>${qty}</span>
          <button data-inc="${p.id}" aria-label="Increase quantity">+</button>
          <button class="rm" data-rm="${p.id}">Remove</button>
        </div>
      </div>
      <strong>${money(p.price * qty)}</strong>
    </div>`).join("")
    : `<p class="empty">Your cart is empty. Add a product to get started.</p>`;
  save();
}

const change = (id, d) => {
  const n = (state.cart[id] || 0) + d;
  if (n > 0) state.cart[id] = n; else delete state.cart[id];
  renderCart();
};

// Event delegation: one listener per container
$("grid").addEventListener("click", e => {
  const id = e.target.dataset.add;
  if (id) { change(id, 1); toggleCart(true); }
});
$("items").addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.inc) change(d.inc, 1);
  if (d.dec) change(d.dec, -1);
  if (d.rm) { delete state.cart[d.rm]; renderCart(); }
});
$("chips").addEventListener("click", e => {
  if (e.target.dataset.cat) { state.cat = e.target.dataset.cat; renderChips(); renderGrid(); }
});
let timer;
$("q").addEventListener("input", e => {          // debounce the search
  clearTimeout(timer);
  timer = setTimeout(() => { state.q = e.target.value.trim(); renderGrid(); }, 200);
});
$("sort").addEventListener("change", e => { state.sort = e.target.value; renderGrid(); });

function toggleCart(open) {
  $("drawer").classList.toggle("open", open);
  $("overlay").classList.toggle("open", open);
}
$("open-cart").onclick = () => toggleCart(true);
$("close-cart").onclick = $("overlay").onclick = () => toggleCart(false);
document.addEventListener("keydown", e => { if (e.key === "Escape") { toggleCart(false); closeModal(); } });

// Checkout
function openModal(html) { $("panel").innerHTML = html; $("modal").classList.add("open"); }
function closeModal() { $("modal").classList.remove("open"); }
$("modal").addEventListener("click", e => { if (e.target.id === "modal") closeModal(); });

$("checkout").onclick = () => {
  toggleCart(false);
  openModal(`
    <h2 id="m-title">Checkout</h2>
    <p>Total: <strong>${$("total").textContent}</strong></p>
    <form id="form" novalidate>
      <label>Full name<input name="name" autocomplete="name"></label>
      <label>Email<input name="email" type="email" autocomplete="email"></label>
      <label>Shipping address<input name="address" autocomplete="street-address"></label>
      <p class="err" id="err"></p>
      <button class="primary" type="submit">Place order</button>
    </form>`);
  $("form").onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (!f.get("name").trim() || !f.get("address").trim()) return $("err").textContent = "Enter your name and shipping address.";
    if (!/^\S+@\S+\.\S+$/.test(f.get("email"))) return $("err").textContent = "Enter a valid email address, like name@example.com.";
    const ref = "SZ" + Math.random().toString(36).slice(2, 8).toUpperCase();
    state.cart = {}; renderCart();
    openModal(`<h2 class="ok">Order placed</h2>
      <p>Thanks, ${f.get("name").trim()}. Your order <strong>${ref}</strong> is confirmed. A receipt will be sent to ${f.get("email")}.</p>
      <button class="primary" style="margin-top:16px" onclick="closeModal()">Continue shopping</button>`);
  };
};

renderChips(); renderGrid(); renderCart();
