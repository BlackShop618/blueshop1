
const ADMIN_PASSWORD = "Blueshop1405";

const categories = {
  bracelet: "دستبند",
  necklace: "گردنبند",
  charm: "چارم",
  keychain: "جاسوئیچی",
  candle: "شمع",
  pendant: "آویز",
  phonecharm: "آویز موبایل"
};

let products = JSON.parse(localStorage.getItem("blueProducts") || "[]");
let cart = JSON.parse(localStorage.getItem("blueCart") || "[]");

let currentCategory = "all";
let editingId = null;
let isAdmin = false;

function saveData() {
  localStorage.setItem("blueProducts", JSON.stringify(products));
}

function saveCart() {
  localStorage.setItem("blueCart", JSON.stringify(cart));
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// فیلتر دسته‌بندی
function setCategory(category) {
  currentCategory = category;
  renderProducts();
}

// نمایش محصولات
function renderProducts() {
  const grid = document.getElementById("productsGrid");
  const search = document.getElementById("search").value.trim().toLowerCase();

  const filtered = products.filter(p => {
    const matchesCategory =
      currentCategory === "all" || p.category === currentCategory;

    const matchesSearch =
      p.name.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = "<p>محصولی برای نمایش وجود ندارد 💙</p>";
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <div class="product-card">
      ${p.image ? `
        <img src="${escapeHTML(p.image)}"
             alt="${escapeHTML(p.name)}"
             loading="lazy"
             onerror="this.style.display='none'">
      ` : ""}

      <h3>${escapeHTML(p.name)}</h3>

      <p>${escapeHTML(p.description || "")}</p>

      <small>${categories[p.category] || "محصول"}</small>

      <p class="product-price">
        ${Number(p.price).toLocaleString("fa-IR")} تومان
      </p>

      <button onclick="addToCart(${p.id})">
        افزودن به سبد خرید
      </button>
    </div>
  `).join("");
}

// افزودن به سبد خرید
function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  const item = cart.find(p => p.id === id);

  if (item) {
    item.quantity++;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveCart();
  renderCart();

  alert("محصول به سبد خرید اضافه شد 💙");
}

// نمایش سبد خرید
function renderCart() {
  const count = cart.reduce((sum, p) => sum + p.quantity, 0);

  document.getElementById("cartCount").textContent =
    count.toLocaleString("fa-IR");

  const items = document.getElementById("cartItems");
  let total = 0;

  items.innerHTML = cart.map(item => {
    const p = products.find(product => product.id === item.id);
    if (!p) return "";

    total += p.price * item.quantity;

    return `
      <div class="admin-item">
        <b>${escapeHTML(p.name)}</b>

        <p>
          ${Number(p.price).toLocaleString("fa-IR")} تومان
        </p>

        <p>${item.quantity.toLocaleString("fa-IR")} عدد</p>

        <button onclick="changeQuantity(${p.id}, -1)">−</button>
        <button onclick="changeQuantity(${p.id}, 1)">+</button>
        <button class="danger" onclick="removeFromCart(${p.id})">
          حذف
        </button>
      </div>
    `;
  }).join("") || "<p>سبد خرید خالی است.</p>";

  document.getElementById("cartTotal").textContent =
    "مجموع: " + total.toLocaleString("fa-IR") + " تومان";
}

// تغییر تعداد
function changeQuantity(id, amount) {
  const item = cart.find(p => p.id === id);
  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(p => p.id !== id);
  }

  saveCart();
  renderCart();
}

// حذف از سبد خرید
function removeFromCart(id) {
  cart = cart.filter(p => p.id !== id);

  saveCart();
  renderCart();
}

// باز و بسته کردن سبد
function toggleCart() {
  const panel = document.getElementById("cartPanel");

  panel.style.display =
    panel.style.display === "flex" ? "none" : "flex";

  renderCart();
}

// ثبت سفارش
function orderNow() {
  if (!cart.length) {
    alert("سبد خرید خالی است!");
    return;
  }

  document.getElementById("cartPanel").style.display = "none";
  document.getElementById("orderModal").style.display = "flex";
}

function closeOrder() {
  document.getElementById("orderModal").style.display = "none";
}

// پنل مدیریت
function openAdmin() {
  document.getElementById("adminModal").style.display = "flex";

  document.getElementById("adminLogin").hidden = isAdmin;
  document.getElementById("adminPanel").hidden = !isAdmin;

  if (isAdmin) {
    renderAdminProducts();
  }
}

function closeAdmin() {
  document.getElementById("adminModal").style.display = "none";
}

// ورود مدیر
function loginAdmin() {
  const password = document.getElementById("adminPassword").value;

  if (password === ADMIN_PASSWORD) {
    isAdmin = true;

    document.getElementById("adminLogin").hidden = true;
    document.getElementById("adminPanel").hidden = false;

    document.getElementById("adminPassword").value = "";

    renderAdminProducts();
  } else {
    alert("رمز اشتباه است!");
  }
}

// خروج مدیر
function logoutAdmin() {
  isAdmin = false;
  editingId = null;

  document.getElementById("adminPanel").hidden = true;
  document.getElementById("adminLogin").hidden = false;
  document.getElementById("adminPassword").value = "";

  cancelEdit();
}

// ذخیره محصول
function saveProduct() {
  if (!isAdmin) return;

  const name = document.getElementById("productName").value.trim();
  const category = document.getElementById("productCategory").value;
  const price = Number(document.getElementById("productPrice").value);
  const image = document.getElementById("productImage").value.trim();
  const description =
    document.getElementById("productDescription").value.trim();

  if (!name || !Number.isFinite(price) || price < 0) {
    alert("نام و قیمت معتبر وارد کن.");
    return;
  }

  if (!Object.hasOwn(categories, category)) {
    alert("دسته‌بندی معتبر نیست.");
    return;
  }

  if (editingId !== null) {
    const product = products.find(p => p.id === editingId);

    if (product) {
      Object.assign(product, {
        name,
        category,
        price,
        image,
        description
      });
    }
  } else {
    products.push({
      id: Date.now(),
      name,
      category,
      price,
      image,
      description
    });
  }

  saveData();
  cancelEdit();
  renderProducts();
  renderAdminProducts();

  alert("محصول با موفقیت ذخیره شد 💙");
}

// نمایش محصولات در مدیریت
function renderAdminProducts() {
  if (!isAdmin) return;

  const search =
    document.getElementById("adminSearch").value.trim().toLowerCase();

  const list = document.getElementById("adminProducts");

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search)
  );

  list.innerHTML = filtered.map(p => `
    <div class="admin-item">
      <b>${escapeHTML(p.name)}</b>

      <p>${categories[p.category] || "محصول"}</p>

      <p>${Number(p.price).toLocaleString("fa-IR")} تومان</p>

      <button onclick="editProduct(${p.id})">ویرایش</button>

      <button class="danger" onclick="deleteProduct(${p.id})">
        حذف
      </button>
    </div>
  `).join("") || "<p>محصولی پیدا نشد.</p>";
}

// ویرایش محصول
function editProduct(id) {
  if (!isAdmin) return;

  const p = products.find(product => product.id === id);
  if (!p) return;

  editingId = id;

  document.getElementById("productName").value = p.name;
  document.getElementById("productCategory").value = p.category;
  document.getElementById("productPrice").value = p.price;
  document.getElementById("productImage").value = p.image || "";
  document.getElementById("productDescription").value =
    p.description || "";

  document.getElementById("productName").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// حذف محصول
function deleteProduct(id) {
  if (!isAdmin) return;

  if (!confirm("این محصول حذف شود؟")) return;

  products = products.filter(p => p.id !== id);
  cart = cart.filter(p => p.id !== id);

  saveData();
  saveCart();

  renderProducts();
  renderCart();
  renderAdminProducts();
}

// لغو ویرایش
function cancelEdit() {
  editingId = null;

  [
    "productName",
    "productPrice",
    "productImage",
    "productDescription"
  ].forEach(id => {
    document.getElementById(id).value = "";
  });

  document.getElementById("productCategory").value = "bracelet";
}

// شروع سایت
renderProducts();
renderCart();
