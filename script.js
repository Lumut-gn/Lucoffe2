
const revealElements = document.querySelectorAll(
    ".reveal-left, .reveal-right"
);

function updateScrollReveal() {
    const start = window.innerHeight * 0.9;
    const end = window.innerHeight * 0.45;
    const range = start - end;

    revealElements.forEach((element) => {
        const rect = element.getBoundingClientRect();

        const progress = Math.max(
            0,
            Math.min(1, (start - rect.top) / range)
        );

        const direction = element.classList.contains("reveal-left")
            ? -1
            : 1;

        const distance = direction * 80 * (1 - progress);

        element.style.opacity = progress;
        element.style.setProperty("--reveal-x", `${distance}px`);
    });
}

function generateOrderId() {
    const orders = JSON.parse(
        localStorage.getItem("lucoffe_orders") || "[]"
    );

    let orderId;

    do {
        const randomNumber = Math.floor(1000 + Math.random() * 9000);
        orderId = `LUCO-${randomNumber}`;
    } while (orders.some(order => order.id === orderId));

    return orderId;
}

window.addEventListener("scroll", updateScrollReveal, {
    passive: true
});

window.addEventListener("resize", updateScrollReveal);

updateScrollReveal();



const menuSections = document.querySelectorAll(".menu-section");

const backgrounds = {
    coffee: document.querySelector(".bg-coffee"),
    noncoffee: document.querySelector(".bg-noncoffee"),
    food: document.querySelector(".bg-food")
};

function updateCategoryBackground() {
    const centerY = window.innerHeight * 0.5;

    let activeSection = null;
    let smallestDistance = Infinity;

    menuSections.forEach((section) => {
        const rect = section.getBoundingClientRect();


        if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
            return;
        }

    
        const distance = Math.abs(
            (rect.top + rect.bottom) / 2 - centerY
        );

        if (distance < smallestDistance) {
            smallestDistance = distance;
            activeSection = section;
        }
    });

    if (!activeSection) return;

    const category = activeSection.dataset.category;

    Object.entries(backgrounds).forEach(([name, background]) => {
        if (!background) return;

        background.classList.toggle("active", name === category);
    });
}

window.addEventListener("scroll", updateCategoryBackground, {
    passive: true
});

window.addEventListener("resize", updateCategoryBackground);

updateCategoryBackground();




document.querySelectorAll("nav ul li a").forEach((link) => {
    link.classList.add("nav-magnetic");

    link.addEventListener("mousemove", (event) => {
        const rect = link.getBoundingClientRect();

        const x = event.clientX - (
            rect.left + rect.width / 2
        );

        const y = event.clientY - (
            rect.top + rect.height / 2
        );

        link.style.setProperty("--mag-x", `${x * 0.18}px`);
        link.style.setProperty("--mag-y", `${y * 0.18}px`);
    });

    link.addEventListener("mouseleave", () => {
        link.style.setProperty("--mag-x", "0px");
        link.style.setProperty("--mag-y", "0px");
    });
});

// ===================================
// LUCOFFe - SHOPPING CART SYSTEM
// ===================================

let cart = [];

const cartToggle = document.getElementById("cart-toggle");
const cartOverlay = document.getElementById("cart-overlay");
const cartClose = document.getElementById("cart-close");

const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");

// Buka keranjang
cartToggle.addEventListener("click", () => {
    cartOverlay.classList.add("active");
});

// Tutup keranjang
cartClose.addEventListener("click", () => {
    cartOverlay.classList.remove("active");
});

// Tutup ketika klik area luar
cartOverlay.addEventListener("click", (e) => {
    if (e.target === cartOverlay) {
        cartOverlay.classList.remove("active");
    }
});

// Ambil semua tombol produk
document.querySelectorAll(".menu-card").forEach(card => {

    const button = card.querySelector("button");

    button.addEventListener("click", () => {

        const name = card.querySelector("h3").textContent.trim();

        const priceText = card.querySelector("h4").textContent;

        const price = Number(priceText.replace(/\D/g, ""));

        const existingItem = cart.find(item => item.name === name);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                name,
                price,
                quantity: 1
            });
        }

        renderCart();
    });

});

// Render isi keranjang
function renderCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <p class="cart-empty">Keranjang kamu masih kosong.</p>
        `;
    }

    cart.forEach((item, index) => {

        const itemElement = document.createElement("div");

        itemElement.classList.add("cart-item");

        itemElement.innerHTML = `
            <div>
                <h4>${item.name}</h4>
                <p>Rp${item.price.toLocaleString("id-ID")}</p>
            </div>

            <div class="cart-quantity">
                <button onclick="changeQuantity(${index}, -1)">−</button>
                <span>${item.quantity}</span>
                <button onclick="changeQuantity(${index}, 1)">+</button>
            </div>
        `;

        cartItems.appendChild(itemElement);
    });

    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + (item.price * item.quantity), 0
    );

    cartCount.textContent = totalQuantity;
cartCount.style.display = totalQuantity === 0 ? "none" : "grid";

    cartTotal.textContent = "Rp" + totalPrice.toLocaleString("id-ID");

    checkoutBtn.disabled = cart.length === 0;
}

// Tambah atau kurangi jumlah produk
function changeQuantity(index, amount) {

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    renderCart();
}

// ===================================
// LUCOFFe - CHECKOUT FUNCTIONALITY
// ===================================

(() => {
    const checkoutButton = document.getElementById("checkout-btn");
    const checkoutOverlay = document.getElementById("checkout-overlay");
    const checkoutClose = document.getElementById("checkout-close");
    const checkoutForm = document.getElementById("checkout-form");
    const checkoutTotal = document.getElementById("checkout-total");
    const qrisContainer = document.getElementById("qris-container");
    const cartOverlay = document.getElementById("cart-overlay");

    // Buka halaman checkout
    checkoutButton.addEventListener("click", () => {
        if (cart.length === 0) return;

        const total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity, 0
        );

        checkoutTotal.textContent =
            "Rp" + total.toLocaleString("id-ID");

        cartOverlay.classList.remove("active");
        checkoutOverlay.classList.add("active");
    });

    // Tutup checkout
    checkoutClose.addEventListener("click", () => {
        checkoutOverlay.classList.remove("active");
    });

    // Tutup jika klik area luar
    checkoutOverlay.addEventListener("click", (event) => {
        if (event.target === checkoutOverlay) {
            checkoutOverlay.classList.remove("active");
        }
    });

    // Tampilkan area QRIS ketika dipilih
    checkoutForm.querySelectorAll(
        'input[name="payment-method"]'
    ).forEach((radio) => {
        radio.addEventListener("change", () => {
            qrisContainer.style.display =
                radio.value === "QRIS" && radio.checked
                    ? "block"
                    : "none";
        });
    });

    // Konfirmasi pesanan (SIMULASI)
   
checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (cart.length === 0) return;

    const customerName =
        document.getElementById("customer-name").value.trim();

    const customerPhone =
        document.getElementById("customer-phone").value.trim();

    const tableNumber =
        document.getElementById("table-number").value;

    const paymentMethod =
        checkoutForm.querySelector(
            'input[name="payment-method"]:checked'
        )?.value;

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const order = {
        id: generateOrderId(),
        date: new Date().toISOString(),

        customer: {
            name: customerName,
            phone: customerPhone
        },

        table: tableNumber,
        paymentMethod: paymentMethod,

        items: cart.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),

        total: total,
        status: "Menunggu konfirmasi"
    };

    const orders = JSON.parse(
        localStorage.getItem("lucoffe_orders") || "[]"
    );

    orders.push(order);

    localStorage.setItem(
        "lucoffe_orders",
        JSON.stringify(orders)
    );

    localStorage.setItem("lucoffe_last_order", order.id);

    cart.length = 0;
    renderCart();

    window.location.href =
        "orders.html?order=" + encodeURIComponent(order.id);
});

})();
