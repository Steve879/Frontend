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

        document.getElementById("nombreDocente").textContent =
            usuario.nombre_completo;

    }

}

const botonCerrarSesion = document.getElementById("btnCerrarSesion");

botonCerrarSesion.addEventListener("click", function () {

    cerrarSesion();

    window.location.href = "../login.html";

});
