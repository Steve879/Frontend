const formularioLogin = document.getElementById("formularioLogin");
const campoUsuario = document.getElementById("usuario");
const campoContrasena = document.getElementById("contrasena");
const botonVerContrasena = document.getElementById("btnVerContrasena");
const mensajeLogin = document.getElementById("mensajeLogin");
const enlaceRecuperar = document.getElementById("enlaceRecuperar");



botonVerContrasena.addEventListener("click", function () {

    if (campoContrasena.type === "password") {

        campoContrasena.type = "text";

        botonVerContrasena.innerHTML =
            '<i class="bi bi-eye-slash"></i>';

        botonVerContrasena.setAttribute(
            "aria-label",
            "Ocultar contraseña"
        );

    } else {

        campoContrasena.type = "password";

        botonVerContrasena.innerHTML =
            '<i class="bi bi-eye"></i>';

        botonVerContrasena.setAttribute(
            "aria-label",
            "Mostrar contraseña"
        );

    }

});


function mostrarMensaje(mensaje, tipo) {

    mensajeLogin.textContent = mensaje;

    mensajeLogin.className = "mensaje-login " + tipo;

}


function redirigirSegunRol(rol) {

    const rutas = {
        estudiante: "estudiantes/inicio.html",
        docente: "docentes/inicio.html",
        administrador: "administrador/inicio.html"
    };

    const destino = rutas[rol];

    if (!destino) {

        mostrarMensaje(
            "El rol del usuario no tiene un panel asignado.",
            "error"
        );

        return;

    }
    window.location.href = destino;

}


formularioLogin.addEventListener("submit", async function (evento) {

    evento.preventDefault();

    const identificador = campoUsuario.value.trim();

    const contrasena = campoContrasena.value;



    if (identificador === "" || contrasena === "") {

        mostrarMensaje(
            "Debes completar todos los campos.",
            "error"
        );

        return;

    }

    const botonIngresar = formularioLogin.querySelector(
        'button[type="submit"]'
    );

    try {

        // deshabilitar el boton para evitar muchos clics mientras se procesa la solicitud

        botonIngresar.disabled = true;

        mostrarMensaje(
            "Verificando credenciales...",
            "exito"
        );

    //se envian los datos al backend para verificar si el usuario existe y si la contraseña es correcta

        const respuesta = await enviarDatos(
            "/usuarios/login",
            {
                identificador: identificador,
                contrasena: contrasena
            }
        );

    

        const token = respuesta.datos.token;

        const usuario = respuesta.datos.usuario;



       guardarSesion(usuario, token);


        redirigirSegunRol(usuario.rol);


    } catch (error) {

        console.error("Error al iniciar sesión:", error);

        mostrarMensaje(
            error.message || "No fue posible iniciar sesión.",
            "error"
        );

    } finally {

        botonIngresar.disabled = false;

    }

});


enlaceRecuperar.addEventListener("click", function (evento) {

    evento.preventDefault();

    mostrarMensaje(
        "La recuperación de contraseña estará disponible próximamente.",
        "error"
    );
});
