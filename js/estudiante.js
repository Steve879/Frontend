
const usuario = obtenerSesion();

if (!usuario) {

    window.location.href = "../login.html";

} else {

  
    if (usuario.rol !== "estudiante") {

        const rutas = {
            docente: "../docentes/inicio.html",
            administrador: "../administrador/inicio.html"
        };

        window.location.href = rutas[usuario.rol] || "../login.html";

    } else {

        // Mostrar el nombre solamente si existe el elemento
        const nombreEstudiante = document.getElementById("nombreEstudiante");

        if (nombreEstudiante) {
            nombreEstudiante.textContent = usuario.nombre_completo;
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
