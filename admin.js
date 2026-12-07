
// ===================================
// LUCOFFe - ADMIN DASHBOARD
// ===================================

const ordersList = document.getElementById("orders-list");

const totalOrders = document.getElementById("total-orders");
const pendingOrders = document.getElementById("pending-orders");
const completedOrders = document.getElementById("completed-orders");

const orderStatuses = [
    "Menunggu konfirmasi",
    "Dalam antrean",
    "Sedang disiapkan",
    "Siap disajikan",
    "Selesai",
    "Dibatalkan"
];

// Membaca pesanan dari localStorage
function getOrders() {
    try {
        return JSON.parse(
            localStorage.getItem("lucoffe_orders") || "[]"
        );
    } catch (error) {
        console.error("Data pesanan tidak valid:", error);
        return [];
    }
}

// Format Rupiah
function formatRupiah(number) {
    return "Rp" + Number(number).toLocaleString("id-ID");
}

// Mencegah teks data pesanan dianggap sebagai HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Render dashboard
function renderOrders() {
    const orders = getOrders();

    totalOrders.textContent = orders.length;

    pendingOrders.textContent = orders.filter(
        order => order.status === "Menunggu konfirmasi"
    ).length;

    completedOrders.textContent = orders.filter(
        order => order.status === "Selesai"
    ).length;

    if (orders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-state">
                <h3>Belum ada pesanan</h3>
                <p>Pesanan pelanggan akan muncul di sini.</p>
            </div>
        `;
        return;
    }

    ordersList.innerHTML = [...orders].reverse().map(order => {
        const date = new Date(order.date);
        const formattedDate = isNaN(date.getTime())
            ? "-"
            : date.toLocaleString("id-ID");

        const products = (order.items || []).map(item => `
            <div class="product-row">
                <span>
                    ${escapeHTML(item.name)} × ${Number(item.quantity) || 0}
                </span>
                <span>
                    ${formatRupiah(
                        (Number(item.price) || 0) *
                        (Number(item.quantity) || 0)
                    )}
                </span>
            </div>
        `).join("");

        const statusOptions = orderStatuses.map(status => `
            <option value="${escapeHTML(status)}"
                ${order.status === status ? "selected" : ""}>
                ${escapeHTML(status)}
            </option>
        `).join("");

        return `
            <article class="order-card">

                <div class="order-top">
                    <div>
                        <div class="order-id">
                            ${escapeHTML(order.id)}
                        </div>
                        <div class="order-date">
                            ${escapeHTML(formattedDate)}
                        </div>
                    </div>

                    <span class="order-status">
                        ${escapeHTML(order.status)}
                    </span>
                </div>

                <div class="order-info">
                    <div>
                        <div class="info-label">PELANGGAN</div>
                        <div class="info-value">
                            ${escapeHTML(order.customer?.name)}
                        </div>
                    </div>

                    <div>
                        <div class="info-label">WHATSAPP</div>
                        <div class="info-value">
                            ${escapeHTML(order.customer?.phone)}
                        </div>
                    </div>

                    <div>
                        <div class="info-label">NOMOR MEJA</div>
                        <div class="info-value">
                            ${escapeHTML(order.table)}
                        </div>
                    </div>

                    <div>
                        <div class="info-label">PEMBAYARAN</div>
                        <div class="info-value">
                            ${escapeHTML(order.paymentMethod)}
                            (Simulasi)
                        </div>
                    </div>
                </div>

                <div class="order-products">
                    <h3>DETAIL PESANAN</h3>
                    ${products || "<p>Tidak ada detail produk.</p>"}
                </div>

                <div class="order-bottom">
                    <div class="order-total">
                        ${formatRupiah(order.total)}
                    </div>

                    <div class="status-controls">
                        <select class="status-select"
                            data-order-id="${escapeHTML(order.id)}">
                            ${statusOptions}
                        </select>

                        <button class="update-status"
                            data-order-id="${escapeHTML(order.id)}">
                            UPDATE STATUS
                        </button>
                    </div>
                </div>

            </article>
        `;
    }).join("");
}

// Update status pesanan
ordersList.addEventListener("click", event => {
    const button = event.target.closest(".update-status");

    if (!button) return;

    const orderId = button.dataset.orderId;

    const select = ordersList.querySelector(
        `.status-select[data-order-id="${CSS.escape(orderId)}"]`
    );

    if (!select) return;

    const orders = getOrders();

    const order = orders.find(item => item.id === orderId);

    if (!order) {
        alert("Pesanan tidak ditemukan.");
        return;
    }

    order.status = select.value;

    localStorage.setItem(
        "lucoffe_orders",
        JSON.stringify(orders)
    );

    renderOrders();

    alert("Status pesanan berhasil diperbarui!");
});

// Tampilkan data saat halaman dibuka
renderOrders();
