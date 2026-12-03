
const API_BASE_URL = "http://localhost:3000/api";

// Función general para comunicarse con el backend
async function solicitarAPI(ruta, opciones = {}) {

    // Obtener el token guardado en la sesión
    const token = sessionStorage.getItem("token");

    // Configurar los encabezados de la solicitud
    const encabezados = {
        "Content-Type": "application/json",
        ...opciones.headers
    };

    // Agregar el token si existe
    if (token) {
        encabezados.Authorization = `Bearer ${token}`;
    }

    // se realiza la solicitud al backend si existe un token, de lo contrario se lanza un error
    const respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
        ...opciones,
        headers: encabezados
    });

    const datos = await respuesta.json();

    // comprobacion de si hay error
    if (!respuesta.ok) {
        throw new Error(
            datos.mensaje || "Ocurrió un error al comunicarse con el servidor."
        );
    }

    return datos;
}


// Obtener información mediante GET
async function obtenerDatos(ruta) {
    return await solicitarAPI(ruta, {
        method: "GET"
    });
}


// Enviar información mediante POST
async function enviarDatos(ruta, datos) {
    return await solicitarAPI(ruta, {
        method: "POST",
        body: JSON.stringify(datos)
    });
}
