window.onload = cargarPedidos;

setInterval(cargarPedidos, 30000);

async function cargarPedidos() {
    try {
        const response = await fetch("https://cocina-app-backend-production.up.railway.app/pedidos");
        const data = await response.json();
        renderPedidos(data);
    } catch (error) {
        console.error(error);
        document.getElementById("ordersContainer").innerHTML = `
            <div class="empty-state">
                <div class="icon">⚠️</div>
                <p>No se pudo conectar con el servidor</p>
            </div>
        `;
    }
}

function renderPedidos(pedidos) {
    const container = document.getElementById("ordersContainer");

    const pendientes = pedidos.filter(p => p.estado !== "terminado");
    const terminados = pedidos.filter(p => p.estado === "terminado");
    const ordenados = [...pendientes, ...terminados];

    if (ordenados.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="icon">✅</div>
                <p>No hay pedidos en este momento</p>
            </div>
        `;
        return;
    }

    container.innerHTML = ordenados.map(pedido => `
        <div class="order-card ${pedido.estado === 'terminado' ? 'done' : ''}">
            <div class="order-header">
                <span class="order-id">Pedido #${pedido.id_pedido || pedido.id}</span>
                <span class="order-badge ${pedido.estado === 'terminado' ? 'badge-terminado' : 'badge-pendiente'}">
                    ${pedido.estado}
                </span>
            </div>
            <div class="order-client">👤 ${pedido.cliente || "Cliente"}</div>
            <div class="order-total">Total: $${pedido.total || 0}</div>
            <button class="done-btn" 
                onclick="marcarListo(${pedido.id_pedido || pedido.id})"
                ${pedido.estado === 'terminado' ? 'disabled' : ''}>
                ${pedido.estado === 'terminado' ? '✓ Completado' : '✅ Marcar como listo'}
            </button>
        </div>
    `).join("");
}

async function marcarListo(id) {
    try {
        await fetch(`https://cocina-app-backend-production.up.railway.app/pedido/${id}`, { method: "PUT" });
        showToast("✅ Pedido marcado como listo");
        cargarPedidos();
    } catch (error) {
        console.error(error);
        showToast("❌ Error al actualizar");
    }
}

function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2500);
}
