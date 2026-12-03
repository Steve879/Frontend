const formularioRegistro = document.getElementById("formularioRegistro");
const campoId = document.getElementById("id");
const campoNombre = document.getElementById("nombre_completo");
const campoIdentidad = document.getElementById("numero_identidad");
const campoFecha = document.getElementById("fecha_nacimiento");
const campoNumeroCuenta = document.getElementById("numero_cuenta");
const campoCarrera = document.getElementById("carrera_id");
const campoCorreo = document.getElementById("correo");
const campoContrasena = document.getElementById("contrasena");
const campoConfirmar = document.getElementById("confirmar_contrasena");

const botonVerContrasena = document.getElementById("btnVerContrasena");
const botonVerConfirmacion = document.getElementById("btnVerConfirmacion");

const mensajeRegistro = document.getElementById("mensajeRegistro");



function configurarVisibilidadContrasena(campo, boton) {

    boton.addEventListener("click", function () {

        if (campo.type === "password") {

            campo.type = "text";
            boton.innerHTML = '<i class="bi bi-eye-slash"></i>';

        } else {

            campo.type = "password";
            boton.innerHTML = '<i class="bi bi-eye"></i>';

        }

    });

}

configurarVisibilidadContrasena(campoContrasena, botonVerContrasena);
configurarVisibilidadContrasena(campoConfirmar, botonVerConfirmacion);


function mostrarMensaje(mensaje, tipo) {

    mensajeRegistro.textContent = mensaje;
    mensajeRegistro.className = "mensaje-registro " + tipo;

}


function validarIdEstudiante(id) {

    const formatoCorrecto = /^EST-\d{3}$/;

    return formatoCorrecto.test(id.trim().toUpperCase());

}

async function cargarCarreras() {

    try {

        campoCarrera.innerHTML =
            '<option value="">Cargando carreras...</option>';

        const respuesta = await obtenerDatos("/carreras");

        const carreras = respuesta.datos;

        campoCarrera.innerHTML =
            '<option value="">Selecciona tu carrera</option>';

        carreras.forEach(function (carrera) {

            if (carrera.estado === "inactivo") {
                return;
            }

            const opcion = document.createElement("option");

            // Se utiliza el ObjectId de MongoDB
            opcion.value = carrera._id;

            opcion.textContent = carrera.nombre;

            campoCarrera.appendChild(opcion);

        });

        if (campoCarrera.options.length === 1) {

            campoCarrera.innerHTML =
                '<option value="">No hay carreras disponibles</option>';

        }

    } catch (error) {

        console.error("Error al cargar carreras:", error);

        campoCarrera.innerHTML =
            '<option value="">No se pudieron cargar las carreras</option>';

        mostrarMensaje(
            "No fue posible cargar las carreras. Verifica que el backend esté funcionando.",
            "error"
        );

    }

}


const fechaActual = new Date();

const fechaMaxima = new Date(
    fechaActual.getTime() -
    fechaActual.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

campoFecha.max = fechaMaxima;




formularioRegistro.addEventListener("submit", async function (evento) {

    evento.preventDefault();

    // Obtener los valores del formulario

    const id = campoId.value.trim().toUpperCase();
    const nombre = campoNombre.value.trim();
    const identidad = campoIdentidad.value.trim();
    const fechaNacimiento = campoFecha.value;
    const numeroCuenta = campoNumeroCuenta.value.trim();
    const carrera = campoCarrera.value;
    const correo = campoCorreo.value.trim().toLowerCase();
    const contrasena = campoContrasena.value;
    const confirmarContrasena = campoConfirmar.value;


    // VALIDAR CAMPOS VACÍOS

    if (
        id === "" ||
        nombre === "" ||
        identidad === "" ||
        fechaNacimiento === "" ||
        numeroCuenta === "" ||
        carrera === "" ||
        correo === "" ||
        contrasena === "" ||
        confirmarContrasena === ""
    ) {
        mostrarMensaje("Debes completar todos los campos.", "error");
        return;
    }


    // VALIDAR ID

    if (!validarIdEstudiante(id)) {
        mostrarMensaje("El ID debe tener el formato EST-001.", "error");
        campoId.focus();
        return;
    }

    campoId.value = id;


    // VALIDAR NOMBRE

    if (nombre.length < 3) {
        mostrarMensaje("El nombre debe tener al menos 3 caracteres.", "error");
        campoNombre.focus();
        return;
    }


    // VALIDAR CORREO

    if (!correo.endsWith("@unah.hn")) {
        mostrarMensaje("El correo debe terminar en @unah.hn.", "error");
        campoCorreo.focus();
        return;
    }


    // VALIDAR CONTRASEÑA

    if (contrasena.length < 8) {
        mostrarMensaje("La contraseña debe tener al menos 8 caracteres.", "error");
        campoContrasena.focus();
        return;
    }


    // CONFIRMAR CONTRASEÑA

    if (contrasena !== confirmarContrasena) {
        mostrarMensaje("Las contraseñas no coinciden.", "error");
        campoConfirmar.focus();
        return;
    }


    // VALIDAR FECHA

    if (fechaNacimiento > fechaMaxima) {
        mostrarMensaje("La fecha de nacimiento no puede ser futura.", "error");
        campoFecha.focus();
        return;
    }


    // PREPARAR DATOS PARA EL BACKEND

    const datosEstudiante = {
        id: id,
        nombre_completo: nombre,
        numero_identidad: identidad,
        fecha_nacimiento: fechaNacimiento,
        numero_cuenta: numeroCuenta,
        carrera_id: carrera,
        correo: correo,
        contrasena: contrasena
    };


    // ENVIAR REGISTRO AL BACKEND

    try {

        mostrarMensaje("Registrando estudiante...", "exito");

        const botonRegistrar = formularioRegistro.querySelector(
            'button[type="submit"]'
        );

        if (botonRegistrar) {
            botonRegistrar.disabled = true;
        }

        const respuesta = await enviarDatos(
            "/usuarios/registro-estudiante",
            datosEstudiante
        );

        mostrarMensaje(
            respuesta.mensaje + ". ID registrado: " + respuesta.datos.id,
            "exito"
        );

        // Limpiar formulario después del registro exitoso

        formularioRegistro.reset();

        campoContrasena.value = "";
        campoConfirmar.value = "";

    } catch (error) {

        console.error("Error al registrar estudiante:", error);

        mostrarMensaje(
            error.message || "No fue posible registrar al estudiante.",
            "error"
        );

    } finally {

        const botonRegistrar = formularioRegistro.querySelector(
            'button[type="submit"]'
        );

        if (botonRegistrar) {
            botonRegistrar.disabled = false;
        }

    }

});



cargarCarreras();
