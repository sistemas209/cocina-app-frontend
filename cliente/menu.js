const API = "https://cocina-app-backend-production.up.railway.app";
let carrito = [];
let productoActual = null;
let ingActuales = [];
let extrasActuales = [];

const INGREDIENTES = {
    "Hamburguesa Clasica": {
        base: ["Pan brioche","Carne angus","Lechuga","Tomate","Queso cheddar","Cebolla","Pepinillo","Salsa especial"],
        extras: [{nombre:"Tocino",precio:20},{nombre:"Doble carne",precio:35},{nombre:"Aguacate",precio:15},{nombre:"Jalapenos",precio:10},{nombre:"Queso extra",precio:15}]
    },
    "Hamburguesa Clásica": {
        base: ["Pan brioche","Carne angus","Lechuga","Tomate","Queso cheddar","Cebolla","Pepinillo","Salsa especial"],
        extras: [{nombre:"Tocino",precio:20},{nombre:"Doble carne",precio:35},{nombre:"Aguacate",precio:15},{nombre:"Jalapenos",precio:10},{nombre:"Queso extra",precio:15}]
    },
    "Pizza Pepperoni": {
        base: ["Masa de pizza","Salsa de tomate","Queso mozzarella","Pepperoni","Oregano"],
        extras: [{nombre:"Champinones",precio:15},{nombre:"Pimiento",precio:10},{nombre:"Cebolla",precio:10},{nombre:"Aceitunas",precio:15},{nombre:"Chile flakes",precio:5}]
    },
    "Tacos de Pastor": {
        base: ["Tortilla de maiz","Carne al pastor","Cebolla","Cilantro","Pina","Salsa verde"],
        extras: [{nombre:"Guacamole",precio:15},{nombre:"Crema",precio:8},{nombre:"Queso",precio:10},{nombre:"Salsa roja",precio:5},{nombre:"Limon extra",precio:5}]
    },
    "Ensalada Cesar": {
        base: ["Lechuga romana","Pollo a la plancha","Crutones","Aderezo cesar","Queso parmesano"],
        extras: [{nombre:"Tocino",precio:20},{nombre:"Aguacate",precio:15},{nombre:"Huevo cocido",precio:12},{nombre:"Anchoas",precio:18},{nombre:"Aderezo extra",precio:8}]
    },
    "Ensalada César": {
        base: ["Lechuga romana","Pollo a la plancha","Crutones","Aderezo cesar","Queso parmesano"],
        extras: [{nombre:"Tocino",precio:20},{nombre:"Aguacate",precio:15},{nombre:"Huevo cocido",precio:12},{nombre:"Anchoas",precio:18},{nombre:"Aderezo extra",precio:8}]
    },
    "Refresco": {
        base: ["Refresco 355ml"],
        extras: [{nombre:"Con hielo",precio:0},{nombre:"Con limon",precio:0},{nombre:"Sin hielo",precio:0}]
    },
    "Agua Mineral": {
        base: ["Agua mineral 500ml"],
        extras: [{nombre:"Con hielo",precio:0},{nombre:"Con limon",precio:0},{nombre:"Natural sin gas",precio:0}]
    }
};

const productosDemo = [
    {id_producto:1,nombre:"Hamburguesa Clásica",descripcion:"Carne angus, lechuga, tomate, queso cheddar",precio:120,img:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80"},
    {id_producto:2,nombre:"Pizza Pepperoni",descripcion:"Salsa de tomate, queso mozzarella, pepperoni",precio:150,img:"https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&q=80"},
    {id_producto:3,nombre:"Tacos de Pastor",descripcion:"Tortilla de maiz, carne al pastor, pina y cilantro",precio:80,img:"https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400&q=80"},
    {id_producto:4,nombre:"Ensalada César",descripcion:"Lechuga romana, pollo a la plancha, aderezo cesar",precio:95,img:"https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400&q=80"},
    {id_producto:5,nombre:"Refresco",descripcion:"Coca-Cola, Sprite o Fanta 355ml",precio:30,img:"https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80"},
    {id_producto:6,nombre:"Agua Mineral",descripcion:"Agua natural o mineral 500ml",precio:20,img:"https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&q=80"}
];

window.addEventListener("DOMContentLoaded", function() {
    document.getElementById("orderBtn").addEventListener("click", function(e) {
        e.stopPropagation();
        irAPago();
    });
});

// ── Carrito persistente por usuario ──────────────────────────
// Usa una key única por usuario para que al cerrar sesión
// e iniciar con otra cuenta no quede el carrito anterior.
function getCarritoKey() {
    var id = localStorage.getItem("id_cliente") || localStorage.getItem("correo") || "guest";
    return "carrito_" + id;
}

function guardarCarrito() {
    localStorage.setItem(getCarritoKey(), JSON.stringify(carrito));
}

function recuperarCarrito() {
    var guardado = localStorage.getItem(getCarritoKey());
    if (guardado) {
        try { carrito = JSON.parse(guardado); } catch(e) { carrito = []; }
    }
}
// ─────────────────────────────────────────────────────────────

window.onload = function() {
    var nombre = localStorage.getItem("nombre");
    if (nombre) document.getElementById("welcomeMsg").textContent = "Hola, " + nombre.split(" ")[0];
    if (localStorage.getItem("rol") === "ADMIN") {
        document.getElementById("btnAdmin").style.display = "inline-flex";
        document.getElementById("btnLogout").style.display = "inline-flex";
    }
    // Recuperar carrito del usuario actual al cargar la página
    recuperarCarrito();
    if (carrito.length > 0) pintarCarrito();
    cargarMenu();
};

function cerrarSesion() {
    // Limpiar carrito del usuario antes de cerrar sesión
    localStorage.removeItem(getCarritoKey());
    localStorage.clear();
    window.location.href = "../Login/login.html";
}

function cargarMenu() {
    fetch(API + "/menu")
        .then(function(r) { return r.json(); })
        .then(function(p) { renderProductos(p.length > 0 ? p : productosDemo); })
        .catch(function() { renderProductos(productosDemo); });
}

function renderProductos(productos) {
    var grid = document.getElementById("productsGrid");
    grid.innerHTML = "";
    for (var x = 0; x < productos.length; x++) {
        (function(p) {
            // FIX: parsear precio a entero desde el inicio
            p.precio = Math.round(parseFloat(p.precio));
            var div = document.createElement("div");
            div.className = "product-card";
            var imgHTML = p.img
                ? '<img src="' + p.img + '" class="product-img" onerror="this.style.display=\'none\'">'
                : '<div class="product-img-emoji">' + (p.emoji || "?") + '</div>';
            div.innerHTML = imgHTML +
                '<div class="product-body"><div class="product-name">' + p.nombre + '</div>' +
                '<div class="product-desc">' + (p.descripcion || "") + '</div>' +
                '<div class="product-footer"><span class="product-price">$' + p.precio + '</span>' +
                '<button class="add-btn">+</button></div></div>' +
                '<div class="customize-hint">Toca para personalizar</div>';
            div.onclick = function() { abrirModal(p); };
            div.querySelector(".add-btn").onclick = function(e) { e.stopPropagation(); abrirModal(p); };
            grid.appendChild(div);
        })(productos[x]);
    }
}

function abrirModal(p) {
    // FIX: asegurar que el precio sea entero al abrir el modal
    p.precio = Math.round(parseFloat(p.precio));
    productoActual = p;
    var ing = INGREDIENTES[p.nombre] || {base:[], extras:[]};
    ingActuales = ing.base.map(function(n) { return {nombre:n, activo:true}; });
    extrasActuales = ing.extras.map(function(e) { return {nombre:e.nombre, precio:e.precio, activo:false}; });
    document.getElementById("modalTitle").textContent = p.nombre;
    document.getElementById("modalPrice").textContent = "$" + p.precio;
    document.getElementById("noteInput").value = "";
    var imgContainer = document.getElementById("modalImgContainer");
    if (p.img) {
        imgContainer.innerHTML = '<img src="' + p.img + '" class="modal-img">';
    } else {
        imgContainer.innerHTML = '<div class="modal-img-emoji">' + (p.emoji || "?") + '</div>';
    }
    pintarIngredientes();
    pintarExtras();
    document.getElementById("modalOverlay").classList.add("open");
    document.body.style.overflow = "hidden";
}

function cerrarModal() {
    document.getElementById("modalOverlay").classList.remove("open");
    document.body.style.overflow = "";
    productoActual = null;
}

function cerrarModalSiOverlay(e) {
    if (e.target === document.getElementById("modalOverlay")) cerrarModal();
}

function pintarIngredientes() {
    var html = "";
    for (var i = 0; i < ingActuales.length; i++) {
        var cls = ingActuales[i].activo ? "ing-tag" : "ing-tag removed";
        var icon = ingActuales[i].activo ? "✓" : "✕";
        html += '<div class="' + cls + '" onclick="toggleIng(' + i + ')">' + icon + ' ' + ingActuales[i].nombre + '</div>';
    }
    document.getElementById("ingList").innerHTML = html || '<span>Sin ingredientes</span>';
}

function pintarExtras() {
    var html = "";
    for (var i = 0; i < extrasActuales.length; i++) {
        var e = extrasActuales[i];
        var cls = e.activo ? "extra-tag added" : "extra-tag";
        var icon = e.activo ? "✓" : "+";
        var precioHTML = e.precio > 0 ? ' <span style="font-size:11px">+$' + e.precio + '</span>' : '';
        html += '<div class="' + cls + '" onclick="toggleExtra(' + i + ')">' + icon + ' ' + e.nombre + precioHTML + '</div>';
    }
    document.getElementById("extraList").innerHTML = html || '<span>Sin extras</span>';
    actualizarPrecio();
}

function actualizarPrecio() {
    if (!productoActual) return;
    var extra = 0;
    for (var i = 0; i < extrasActuales.length; i++) {
        if (extrasActuales[i].activo) extra += extrasActuales[i].precio;
    }
    // FIX: usar parseInt para evitar concatenación de strings
    var base = Math.round(parseFloat(productoActual.precio));
    var txt = extra > 0
        ? "$" + base + " + $" + extra + " extras = $" + (base + extra)
        : "$" + base;
    document.getElementById("modalPrice").textContent = txt;
}

function toggleIng(i) { ingActuales[i].activo = !ingActuales[i].activo; pintarIngredientes(); }
function toggleExtra(i) { extrasActuales[i].activo = !extrasActuales[i].activo; pintarExtras(); }

function agregarAlCarritoDesdeModal() {
    if (!productoActual) return;
    var quitados = [];
    var agregados = [];
    var extraTotal = 0;
    for (var i = 0; i < ingActuales.length; i++) {
        if (!ingActuales[i].activo) quitados.push(ingActuales[i].nombre);
    }
    for (var j = 0; j < extrasActuales.length; j++) {
        if (extrasActuales[j].activo) {
            agregados.push(extrasActuales[j]);
            extraTotal += extrasActuales[j].precio;
        }
    }
    var nota = document.getElementById("noteInput").value.trim();
    var partes = [];
    if (quitados.length > 0) partes.push("Sin: " + quitados.join(", "));
    if (agregados.length > 0) {
        partes.push("Extra: " + agregados.map(function(e) {
            return e.precio > 0 ? e.nombre + "(+$" + e.precio + ")" : e.nombre;
        }).join(", "));
    }
    if (nota) partes.push(nota);
    var notaFinal = partes.join(" | ");
    // FIX: parseInt en precioFinal
    var precioFinal = Math.round(parseFloat(productoActual.precio)) + extraTotal;
    var encontrado = false;
    for (var k = 0; k < carrito.length; k++) {
        if (carrito[k].id_producto === productoActual.id_producto && carrito[k].nota === notaFinal) {
            carrito[k].cantidad++;
            encontrado = true;
            break;
        }
    }
    if (!encontrado) {
        carrito.push({
            id_producto: productoActual.id_producto,
            nombre: productoActual.nombre,
            precio: precioFinal,
            precioBase: Math.round(parseFloat(productoActual.precio)),
            extrasTotal: extraTotal,
            cantidad: 1,
            nota: notaFinal
        });
    }
    pintarCarrito();
    cerrarModal();
    showToast(productoActual.nombre + " agregado ✓");
}

function cambiarCantidad(i, d) {
    carrito[i].cantidad += d;
    if (carrito[i].cantidad <= 0) carrito.splice(i, 1);
    pintarCarrito();
}

function pintarCarrito() {
    var items = document.getElementById("cartItems");
    var totalDiv = document.getElementById("cartTotal");
    var totalSpan = document.getElementById("totalAmount");
    var btn = document.getElementById("orderBtn");
    var countEl = document.getElementById("cartCount");
    var total = 0;
    var n = 0;
    for (var i = 0; i < carrito.length; i++) {
        // FIX: parseInt en acumulación del total
        total += Math.round(parseFloat(carrito[i].precio)) * carrito[i].cantidad;
        n += carrito[i].cantidad;
    }
    countEl.textContent = n;
    if (carrito.length === 0) {
        items.innerHTML = '<p class="cart-empty">Tu carrito está vacío</p>';
        totalDiv.style.display = "none";
        btn.disabled = true;
        guardarCarrito(); // limpiar también en localStorage
        return;
    }
    var html = "";
    for (var j = 0; j < carrito.length; j++) {
        var it = carrito[j];
        html += '<div class="cart-item">';
        html += '<div class="cart-item-row"><span class="cart-item-name">' + it.nombre + '</span>';
        // FIX: parseInt en precio por item
        html += '<span class="cart-item-price">$' + (Math.round(parseFloat(it.precio)) * it.cantidad) + '</span></div>';
        if (it.extrasTotal > 0) html += '<div class="cart-item-note" style="color:#FF6B35">+$' + it.extrasTotal + ' en extras</div>';
        if (it.nota) html += '<div class="cart-item-note">' + it.nota + '</div>';
        html += '<div class="cart-item-qty">';
        html += '<button class="qty-btn qty-minus" data-index="' + j + '">-</button>';
        html += '<span>' + it.cantidad + '</span>';
        html += '<button class="qty-btn qty-plus" data-index="' + j + '">+</button>';
        html += '</div></div>';
    }
    items.innerHTML = html;

    items.querySelectorAll(".qty-minus").forEach(function(btn) {
        btn.addEventListener("click", function(e) {
            e.stopPropagation();
            cambiarCantidad(parseInt(this.getAttribute("data-index")), -1);
        });
    });
    items.querySelectorAll(".qty-plus").forEach(function(btn) {
        btn.addEventListener("click", function(e) {
            e.stopPropagation();
            cambiarCantidad(parseInt(this.getAttribute("data-index")), 1);
        });
    });

    totalDiv.style.display = "flex";
    // FIX: parseInt en total final
    totalSpan.textContent = "$" + Math.round(parseFloat(total));
    btn.disabled = false;
    // Guardar carrito en localStorage cada vez que cambia
    guardarCarrito();
}

function irAPago() {
    if (carrito.length === 0) return;
    cerrarModal();
    sessionStorage.setItem("carritoCheckout", JSON.stringify(carrito));
    // Limpiar carrito guardado al proceder al pago
    localStorage.removeItem(getCarritoKey());
    window.location.href = "pago.html";
}

function scrollToCart() {
    document.getElementById("cartPanel").scrollIntoView({behavior: "smooth"});
}

function showToast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(function() { t.classList.remove("show"); }, 2500);
}

document.addEventListener("keydown", function(e) {
    if (e.key === "Escape") cerrarModal();
});
