
const usuario = obtenerSesion();



if (!usuario) {

    window.location.href = "../login.html";

} else {

    // Comprobar que el usuario sea estudiante
    if (usuario.rol !== "estudiante") {

        const rutas = {
            docente: "../docentes/inicio.html",
            administrador: "../administrador/inicio.html"
        };

        window.location.href = rutas[usuario.rol] || "../login.html";

    } else {

       
        document.getElementById("nombreEstudiante").textContent =
            usuario.nombre_completo;

    }

}

const botonCerrarSesion = document.getElementById("btnCerrarSesion");

botonCerrarSesion.addEventListener("click", function () {

    cerrarSesion();

    window.location.href = "../login.html";

});
