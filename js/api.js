const API_BASE_URL = "http://localhost:3000/api";

// Función general para comunicarse con el backend
async function solicitarAPI(ruta, opciones = {}) {
    const token = sessionStorage.getItem("token");

    const encabezados = {
        "Content-Type": "application/json",
        ...opciones.headers
    };

    if (token) {
        encabezados.Authorization = `Bearer ${token}`;
    }

    const respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
        ...opciones,
        headers: encabezados
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
    throw new Error(
        datos.mensaje || datos.message || "Ocurrió un error al comunicarse con el servidor."
    );
}

    return datos;
}


async function obtenerDatos(ruta) {
    return await solicitarAPI(ruta, {
        method: "GET"
    });
}


async function enviarDatos(ruta, datos) {
    return await solicitarAPI(ruta, {
        method: "POST",
        body: JSON.stringify(datos)
    });
}


async function actualizarDatos(ruta, datos) {
    return await solicitarAPI(ruta, {
        method: "PUT",
        body: JSON.stringify(datos)
    });
}


async function eliminarDatos(ruta) {
    return await solicitarAPI(ruta, {
        method: "DELETE"
    });
}
