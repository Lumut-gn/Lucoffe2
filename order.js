
// ===================================
// LUCOFFe - CUSTOMER ORDER TRACKING
// ===================================

const searchForm = document.getElementById("search-form");
const orderIdInput = document.getElementById("order-id");
const phoneInput = document.getElementById("order-phone");

const orderResult = document.getElementById("order-result");
const searchMessage = document.getElementById("search-message");

const statuses = [
    "Menunggu konfirmasi",
    "Dalam antrean",
    "Sedang disiapkan",
    "Siap disajikan",
    "Selesai"
];

function rupiah(value) {
    return "Rp" + Number(value).toLocaleString("id-ID");
}

function showOrder(order) {
    document.getElementById("result-id").textContent = order.id;
    document.getElementById("result-status").textContent = order.status;

    document.getElementById("result-name").textContent =
        order.customer.name;

    document.getElementById("result-table").textContent =
        order.table;

    document.getElementById("result-payment").textContent =
        order.paymentMethod + " (Simulasi)";

    document.getElementById("result-date").textContent =
        new Date(order.date).toLocaleString("id-ID");

    document.getElementById("result-total").textContent =
        rupiah(order.total);

    // Tampilkan produk
    const itemsContainer = document.getElementById("result-items");
    itemsContainer.replaceChildren();

    (order.items || []).forEach(item => {
        const row = document.createElement("div");
        row.className = "item";

        const name = document.createElement("span");
        name.textContent = `${item.name} × ${item.quantity}`;

        const price = document.createElement("span");
        price.textContent = rupiah(item.price * item.quantity);

        row.append(name, price);
        itemsContainer.appendChild(row);
    });

    // Tampilkan timeline
    const timeline = document.getElementById("result-timeline");
    timeline.replaceChildren();

    if (order.status === "Dibatalkan") {
        const step = document.createElement("div");
        step.className = "step completed";

        const title = document.createElement("strong");
        title.textContent = "Pesanan dibatalkan";

        const description = document.createElement("p");
        description.textContent =
            "Pesanan ini telah dibatalkan oleh admin.";

        step.append(title, description);
        timeline.appendChild(step);
    } else {
        const currentIndex = statuses.indexOf(order.status);

        statuses.forEach((status, index) => {
            const step = document.createElement("div");

            step.className = "step";

            if (currentIndex >= 0 && index < currentIndex) {
                step.classList.add("completed");
            }

            if (index === currentIndex) {
                step.classList.add("completed", "current");
            }

            const title = document.createElement("strong");
            title.textContent = status;

            const description = document.createElement("p");

            if (index < currentIndex) {
                description.textContent = "Tahap telah dilewati";
            } else if (index === currentIndex) {
                description.textContent = "Status pesanan saat ini";
            } else {
                description.textContent = "Menunggu proses sebelumnya";
            }

            step.append(title, description);
            timeline.appendChild(step);
        });
    }

    orderResult.style.display = "block";
    searchMessage.textContent = "";
}

// Cari pesanan
function findOrder(event) {
    if (event) event.preventDefault();

    const orderId = orderIdInput.value.trim();
    const phone = phoneInput.value.replace(/\D/g, "");

    const orders = JSON.parse(
        localStorage.getItem("lucoffe_orders") || "[]"
    );

    const order = orders.find(item =>
        item.id === orderId &&
        String(item.customer?.phone || "").replace(/\D/g, "") === phone
    );

    if (!order) {
        orderResult.style.display = "none";
        searchMessage.textContent =
            "Pesanan tidak ditemukan. Periksa nomor pesanan dan WhatsApp kamu.";
        return;
    }

    showOrder(order);
}

searchForm.addEventListener("submit", findOrder);

// Isi nomor pesanan otomatis setelah checkout
const params = new URLSearchParams(window.location.search);
const lastOrderId = params.get("order");

if (lastOrderId) {
    orderIdInput.value = lastOrderId;
}

// Perbarui tampilan jika admin mengubah status
// pada tab browser lain dengan origin yang sama.
window.addEventListener("storage", event => {
    if (event.key === "lucoffe_orders" && orderResult.style.display === "block") {
        findOrder();
    }


});

const successNotice = document.getElementById("success-notice");
const successOrderId = document.getElementById("success-order-id");
const copyOrderBtn = document.getElementById("copy-order-btn");
const copyMessage = document.getElementById("copy-message");

// Tampilkan kode pesanan jika pelanggan datang dari checkout
if (lastOrderId) {
    successNotice.style.display = "block";
    successOrderId.textContent = lastOrderId;

    // Salin kode pesanan
    copyOrderBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(lastOrderId);
            copyMessage.textContent = "Kode pesanan berhasil disalin!";
        } catch (error) {
            copyMessage.textContent =
                "Gagal menyalin. Silakan salin kode secara manual.";
        }
    });
}
