
const usuario = obtenerSesion();

if (!usuario) {
    window.location.href = "../login.html";
} else {

    if (usuario.rol !== "docente") {

        const rutas = {
            estudiante: "../estudiantes/inicio.html",
            administrador: "../administrador/inicio.html"
        };

        window.location.href = rutas[usuario.rol] || "../login.html";

    } else {

        const nombreDocente = document.getElementById("nombreDocente");

        if (nombreDocente) {
            nombreDocente.textContent = usuario.nombre_completo;
        }
    }
}

const botonCerrarSesion = document.getElementById("btnCerrarSesion");

if (botonCerrarSesion) {
    botonCerrarSesion.addEventListener("click", function () {
        cerrarSesion();
        window.location.href = "../login.html";
    });
}
