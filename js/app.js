
console.log("Sistema Integral de Matrícula iniciado correctamente");

let usuarioActual = null;
let tokenActual = null;


function guardarSesion(usuario, token) {

    usuarioActual = usuario;
    tokenActual = token;

    sessionStorage.setItem("usuario", JSON.stringify(usuario));
    sessionStorage.setItem("token", token);

}

function obtenerSesion() {

    const usuarioGuardado = sessionStorage.getItem("usuario");
    const tokenGuardado = sessionStorage.getItem("token");

    if (usuarioGuardado && tokenGuardado) {

        usuarioActual = JSON.parse(usuarioGuardado);
        tokenActual = tokenGuardado;

        return usuarioActual;

    }

    return null;

}

function cerrarSesion() {

    usuarioActual = null;
    tokenActual = null;

    sessionStorage.removeItem("usuario");
    sessionStorage.removeItem("token");

}
