async function registrarse() {
    const nombre = document.getElementById("nombre").value.trim();
    const apellido = document.getElementById("apellido").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const password = document.getElementById("password").value;

    const errorMsg = document.getElementById("errorMsg");
    const successMsg = document.getElementById("successMsg");
    const btn = document.querySelector(".btn-primary");

    errorMsg.style.display = "none";
    successMsg.style.display = "none";

    if (!nombre || !apellido || !correo || !password) {
        errorMsg.textContent = "Por favor completa todos los campos.";
        errorMsg.style.display = "block";
        return;
    }

    if (password.length < 6) {
        errorMsg.textContent = "La contraseña debe tener al menos 6 caracteres.";
        errorMsg.style.display = "block";
        return;
    }

    btn.textContent = "Registrando...";
    btn.disabled = true;

    try {
        const response = await fetch("https://cocina-app-backend-production.up.railway.app/registro", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nombre: `${nombre} ${apellido}`,
                correo,
                password,
                telefono: ""
            })
        });

        const data = await response.json();

        if (!response.ok) {
            errorMsg.textContent = data.error || "Error al registrar";
            errorMsg.style.display = "block";
            return;
        }

        successMsg.textContent = "¡Cuenta creada exitosamente! Redirigiendo...";
        successMsg.style.display = "block";

        setTimeout(() => {
            window.location.href = "../Login/login.html";
        }, 1500);

    } catch (error) {
        console.error(error);
        errorMsg.textContent = "No se pudo conectar con el servidor.";
        errorMsg.style.display = "block";
    } finally {
        btn.textContent = "Crear mi cuenta";
        btn.disabled = false;
    }
}
