console.log("Módulo de gestión de carreras iniciado correctamente");

let listaCarreras = [];
let carreraEditando = null;

async function cargarCarreras() {

    try {

        const respuesta = await obtenerDatos("/carreras");

        listaCarreras = respuesta.datos;

        actualizarEstadisticasCarreras();

        buscarCarreras();

    } catch (error) {

        console.error("Error al cargar las carreras:", error);

        document.getElementById("tablaCarreras").innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger">
                    No se pudieron cargar las carreras.
                </td>
            </tr>
        `;

    }

}

function actualizarEstadisticasCarreras() {

    const total = listaCarreras.length;

    const activas = listaCarreras.filter(
        carrera => carrera.estado === "activa"
    ).length;

    const inactivas = listaCarreras.filter(
        carrera => carrera.estado === "inactiva"
    ).length;

    document.getElementById("totalCarreras").textContent = total;

    document.getElementById("carrerasActivas").textContent = activas;

    document.getElementById("carrerasInactivas").textContent = inactivas;

}



function mostrarCarreras(carreras) {

    const tabla = document.getElementById("tablaCarreras");

    tabla.innerHTML = "";

    if (carreras.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    No se encontraron carreras.
                </td>
            </tr>
        `;

        return;

    }

    carreras.forEach(carrera => {

        const fila = document.createElement("tr");

        const estado = carrera.estado || "Sin estado";

        const claseEstado = estado === "activa"
            ? "bg-success"
            : "bg-secondary";

        fila.innerHTML = `
    <td>${escaparHTMLCarrera(carrera.id)}</td>
    <td>${escaparHTMLCarrera(carrera.codigo)}</td>
    <td>${escaparHTMLCarrera(carrera.nombre)}</td>
    <td>${escaparHTMLCarrera(carrera.descripcion)}</td>
    <td>
        <span class="badge ${claseEstado}">
            ${escaparHTMLCarrera(estado)}
        </span>
    </td>
    <td>
        <button type="button"
            class="btn btn-sm btn-outline-primary btn-editar-carrera"
            data-id="${escaparHTMLCarrera(carrera.id)}"
            title="Editar carrera">
            <i class="bi bi-pencil-square"></i>
        </button>

        ${estado === "activa" ? `
            <button type="button"
                class="btn btn-sm btn-outline-danger btn-desactivar-carrera"
                data-id="${escaparHTMLCarrera(carrera.id)}"
                title="Desactivar carrera">
                <i class="bi bi-x-circle"></i>
            </button>
        ` : ""}
    </td>
`;

        tabla.appendChild(fila);

    });

}

function escaparHTMLCarrera(valor) {

    return String(valor ?? "").replace(/[&<>"']/g, caracter => {

        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return caracteres[caracter];

    });

}

function buscarCarreras() {

    const busqueda = document.getElementById("buscarCarrera")
        .value.toLowerCase().trim();

    const estado = document.getElementById("filtroEstadoCarrera").value;

    const carrerasFiltradas = listaCarreras.filter(carrera => {

        const coincideBusqueda =
            (carrera.codigo || "").toLowerCase().includes(busqueda) ||
            (carrera.nombre || "").toLowerCase().includes(busqueda);

        const coincideEstado =
            estado === "" || carrera.estado === estado;

        return coincideBusqueda && coincideEstado;

    });

    mostrarCarreras(carrerasFiltradas);

}

function mostrarErrorCarrera(mensaje) {

    const mensajeError = document.getElementById("mensajeErrorCarrera");

    mensajeError.textContent = mensaje;

    mensajeError.classList.remove("d-none");

}


function abrirEdicionCarrera(idCarrera) {

    const carrera = listaCarreras.find(
        elemento => elemento.id === idCarrera
    );

    if (!carrera) {

        alert("No se encontró la información de la carrera.");

        return;

    }

    carreraEditando = carrera;

    document.getElementById("tituloModalCarrera").textContent = "Editar carrera";

    document.getElementById("idCarrera").value = carrera.id || "";

    document.getElementById("codigoCarrera").value = carrera.codigo || "";

    document.getElementById("nombreCarrera").value = carrera.nombre || "";

    document.getElementById("descripcionCarrera").value = carrera.descripcion || "";

    document.getElementById("estadoCarrera").value = carrera.estado || "activa";

    document.getElementById("idCarrera").readOnly = true;

    document.getElementById("mensajeErrorCarrera").classList.add("d-none");

    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalCarrera")
    );

    modal.show();

}

async function guardarCarrera(evento) {

    evento.preventDefault();

    if (carreraEditando) {

        await editarCarrera();

    } else {

        await registrarCarrera();

    }

}


async function registrarCarrera() {

    const formulario = document.getElementById("formularioCarrera");

    const botonGuardar = formulario.querySelector('button[type="submit"]');

    const id = document.getElementById("idCarrera").value.trim().toUpperCase();

    const codigo = document.getElementById("codigoCarrera").value.trim().toUpperCase();

    const nombre = document.getElementById("nombreCarrera").value.trim();

    const descripcion = document.getElementById("descripcionCarrera").value.trim();

    const estado = document.getElementById("estadoCarrera").value;


    if (!id || !codigo || !nombre) {

        mostrarErrorCarrera("Debes completar el identificador, código y nombre.");

        return;

    }

    if (nombre.length < 3) {

        mostrarErrorCarrera("El nombre de la carrera debe tener al menos 3 caracteres.");

        return;

    }


    const datosCarrera = {
        id: id,
        codigo: codigo,
        nombre: nombre,
        descripcion: descripcion,
        estado: estado
    };


    try {

        botonGuardar.disabled = true;

        botonGuardar.textContent = "Registrando...";

        const respuesta = await enviarDatos("/carreras", datosCarrera);

        alert(respuesta.mensaje || "Carrera registrada correctamente.");

        formulario.reset();

        document.getElementById("mensajeErrorCarrera").classList.add("d-none");

        bootstrap.Modal.getInstance(
            document.getElementById("modalCarrera")
        ).hide();

        await cargarCarreras();

    } catch (error) {

        console.error("Error al registrar carrera:", error);

        mostrarErrorCarrera(error.message || "No fue posible registrar la carrera.");

    } finally {

        botonGuardar.disabled = false;

        botonGuardar.innerHTML = `
            <i class="bi bi-floppy"></i>
            Guardar carrera
        `;

    }

}


async function editarCarrera() {

    const formulario = document.getElementById("formularioCarrera");
    const botonGuardar = formulario.querySelector('button[type="submit"]');
    const id = document.getElementById("idCarrera").value;
    const codigo = document.getElementById("codigoCarrera").value.trim().toUpperCase();
    const nombre = document.getElementById("nombreCarrera").value.trim();
    const descripcion = document.getElementById("descripcionCarrera").value.trim();
    const estado = document.getElementById("estadoCarrera").value;


    if (!codigo || !nombre) {

        mostrarErrorCarrera("Debes completar el código y nombre de la carrera.");

        return;

    }

    if (nombre.length < 3) {

        mostrarErrorCarrera("El nombre de la carrera debe tener al menos 3 caracteres.");

        return;

    }


    const datosCarrera = {
        codigo: codigo,
        nombre: nombre,
        descripcion: descripcion,
        estado: estado
    };


    try {

        botonGuardar.disabled = true;

        botonGuardar.textContent = "Guardando...";

        const respuesta = await actualizarDatos(
            `/carreras/${encodeURIComponent(id)}`,
            datosCarrera
        );

        alert(respuesta.mensaje || "Carrera actualizada correctamente.");

        carreraEditando = null;

        formulario.reset();

        document.getElementById("idCarrera").readOnly = false;

        document.getElementById("mensajeErrorCarrera").classList.add("d-none");

        bootstrap.Modal.getInstance(
            document.getElementById("modalCarrera")
        ).hide();

        await cargarCarreras();

    } catch (error) {

        console.error("Error al editar carrera:", error);

        mostrarErrorCarrera(error.message || "No fue posible actualizar la carrera.");

    } finally {

        botonGuardar.disabled = false;

        botonGuardar.innerHTML = `
            <i class="bi bi-floppy"></i>
            Guardar carrera
        `;

    }

}


async function desactivarCarrera(idCarrera) {

    const carrera = listaCarreras.find(
        elemento => elemento.id === idCarrera
    );

    if (!carrera) {
        alert("No se encontró la carrera.");
        return;
    }

    const confirmar = confirm(
        `¿Estás seguro de desactivar la carrera ${carrera.nombre}?`
    );

    if (!confirmar) {
        return;
    }

    try {

        const respuesta = await eliminarDatos(
            `/carreras/${encodeURIComponent(idCarrera)}`
        );

        alert(respuesta.mensaje || "Carrera desactivada correctamente.");

        await cargarCarreras();

    } catch (error) {

        console.error("Error al desactivar carrera:", error);

        alert(error.message || "No fue posible desactivar la carrera.");

    }

}

document.addEventListener("DOMContentLoaded", function () {

    cargarCarreras();

    document.getElementById("buscarCarrera")
        .addEventListener("input", buscarCarreras);

    document.getElementById("filtroEstadoCarrera")
        .addEventListener("change", buscarCarreras);

    document.getElementById("formularioCarrera")
        .addEventListener("submit", guardarCarrera);



    const botonNuevaCarrera = document.getElementById("btnNuevaCarrera");

    const elementoModal = document.getElementById("modalCarrera");

    const modalCarrera = bootstrap.Modal.getOrCreateInstance(elementoModal);

    botonNuevaCarrera.addEventListener("click", function () {

        carreraEditando = null;

        document.getElementById("formularioCarrera").reset();

        document.getElementById("tituloModalCarrera").textContent = "Registrar carrera";

        document.getElementById("idCarrera").readOnly = false;

        document.getElementById("mensajeErrorCarrera").classList.add("d-none");

        modalCarrera.show();

    });


    document.getElementById("tablaCarreras")
    .addEventListener("click", function (evento) {

        const botonEditar = evento.target.closest(".btn-editar-carrera");

        const botonDesactivar = evento.target.closest(".btn-desactivar-carrera");

        if (botonEditar) {

            abrirEdicionCarrera(botonEditar.dataset.id);

        }

        if (botonDesactivar) {

            desactivarCarrera(botonDesactivar.dataset.id);

        }

    });


    elementoModal.addEventListener("hidden.bs.modal", function () {

        carreraEditando = null;

        document.getElementById("idCarrera").readOnly = false;

    });

});
