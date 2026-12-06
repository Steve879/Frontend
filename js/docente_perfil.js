
async function cargarPerfilDocente() {
    try {
        const respuesta = await obtenerDatos("/usuarios/perfil");

        const docente = respuesta.datos;

        mostrarPerfilDocente(docente);

    } catch (error) {
        console.error("Error al cargar el perfil:", error);

        const mensaje = document.getElementById("mensajeErrorPerfil");

        mensaje.textContent = error.message;
        mensaje.classList.remove("d-none");

        document.getElementById("nombrePerfilDocente").textContent =
            "No se pudo cargar el perfil";
    }
}

function mostrarPerfilDocente(docente) {

    document.getElementById("nombrePerfilDocente").textContent =
        docente.nombre_completo || "No disponible";

    document.getElementById("correoPerfilDocente").textContent =
        docente.correo || "No disponible";

    document.getElementById("idPerfilDocente").textContent =
        docente.id || "No disponible";

    document.getElementById("nombreCompletoPerfil").textContent =
        docente.nombre_completo || "No disponible";

    document.getElementById("identidadPerfilDocente").textContent =
        docente.numero_identidad || "No disponible";

    document.getElementById("fechaNacimientoPerfil").textContent =
        formatearFechaPerfil(docente.fecha_nacimiento);

    document.getElementById("empleadoPerfilDocente").textContent =
        docente.numero_empleado || "No disponible";

    document.getElementById("correoInstitucionalPerfil").textContent =
        docente.correo || "No disponible";

    document.getElementById("rolPerfilDocente").textContent =
        docente.rol === "docente" ? "Docente" : docente.rol || "No disponible";

    document.getElementById("registroPerfilDocente").textContent =
        formatearFechaPerfil(docente.creado_en);

    const estado = document.getElementById("estadoPerfilDocente");

    estado.textContent = docente.estado || "No disponible";

    estado.classList.remove(
        "estado-perfil-activo",
        "estado-perfil-inactivo"
    );

    if (docente.estado === "activo") {
        estado.classList.add("estado-perfil-activo");
    } else {
        estado.classList.add("estado-perfil-inactivo");
    }
}

function formatearFechaPerfil(fecha) {

    if (!fecha) {
        return "No disponible";
    }

    const fechaConvertida = new Date(fecha);

    if (Number.isNaN(fechaConvertida.getTime())) {
        return "No disponible";
    }

    return fechaConvertida.toLocaleDateString("es-HN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "UTC"
    });
}

cargarPerfilDocente();
