async function iniciarSesion() {
    const usuario = document.getElementById("usuario").value.trim();
    const password = document.getElementById("password").value;
    const errorMsg = document.getElementById("errorMsg");
    const btn = document.querySelector(".btn-primary");

    errorMsg.style.display = "none";

    if (!usuario || !password) {
        errorMsg.textContent = "Por favor ingresa tu correo y contraseña.";
        errorMsg.style.display = "block";
        return;
    }

    btn.textContent = "Ingresando...";
    btn.classList.add("loading");

    try {
        const response = await fetch("https://cocina-app-backend-production.up.railway.app/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usuario, password })
        });

        const data = await response.json();

        if (!response.ok) {
            errorMsg.textContent = data.error || "Credenciales incorrectas";
            errorMsg.style.display = "block";
            return;
        }

        localStorage.setItem("rol", data.rol);
        localStorage.setItem("nombre", data.nombre);
        if (data.id) localStorage.setItem("id_cliente", data.id);

        if (data.rol === "ADMIN") {
            window.location.href = "../admin/dashboard.html";
        } else if (data.rol === "CLIENTE") {
            window.location.href = "../cliente/menu.html";
        } else if (data.rol === "COCINA") {
            window.location.href = "../cocina/pedidos.html";
        } else {
            errorMsg.textContent = "Rol no reconocido.";
            errorMsg.style.display = "block";
        }

    } catch (error) {
        console.error(error);
        errorMsg.textContent = "No se pudo conectar con el servidor. ¿Está corriendo el backend?";
        errorMsg.style.display = "block";
    } finally {
        btn.textContent = "Ingresar";
        btn.classList.remove("loading");
    }
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") iniciarSesion();
});
