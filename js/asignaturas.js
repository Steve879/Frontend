let listaAsignaturas = [];
let listaDepartamentos = [];
let listaCarreras = [];
let asignaturaEditando = null;

const modalAsignatura = new bootstrap.Modal(
    document.getElementById("modalAsignatura")
);



async function cargarAsignaturas() {
    try {
        const [respuestaAsignaturas, respuestaDepartamentos, respuestaCarreras] =
            await Promise.all([
                obtenerDatos("/asignaturas"),
                obtenerDatos("/departamentos"),
                obtenerDatos("/carreras")
            ]);

        listaAsignaturas = respuestaAsignaturas.datos;
        listaDepartamentos = respuestaDepartamentos.datos;
        listaCarreras = respuestaCarreras.datos;

        actualizarEstadisticasAsignaturas();
        mostrarAsignaturas();
        cargarDepartamentos();
        cargarCarreras();

    } catch (error) {
        mostrarErrorAsignatura(error.message);
    }
}


function actualizarEstadisticasAsignaturas() {
    const total = listaAsignaturas.length;

    const activas = listaAsignaturas.filter(
        asignatura => asignatura.estado === "activa"
    ).length;

    const inactivas = listaAsignaturas.filter(
        asignatura => asignatura.estado === "inactiva"
    ).length;

    document.getElementById("totalAsignaturas").textContent = total;
    document.getElementById("asignaturasActivas").textContent = activas;
    document.getElementById("asignaturasInactivas").textContent = inactivas;
}


function mostrarAsignaturas() {
    const tabla = document.getElementById("tablaAsignaturas");

    if (listaAsignaturas.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    No hay asignaturas registradas.
                </td>
            </tr>
        `;
        return;
    }

    tabla.innerHTML = listaAsignaturas.map(asignatura => {

        const departamento = listaDepartamentos.find(
            item => item._id === asignatura.departamento_id
        );

        const nombreDepartamento = departamento
            ? departamento.nombre
            : "Departamento no disponible";

        const estado = asignatura.estado;

        const tipo = obtenerNombreTipo(asignatura.tipo);

        return `
            <tr>
                <td>${escaparHTMLAsignatura(asignatura.id)}</td>

                <td>${escaparHTMLAsignatura(asignatura.codigo)}</td>

                <td>${escaparHTMLAsignatura(asignatura.nombre)}</td>

                <td>${asignatura.creditos}</td>

                <td>${escaparHTMLAsignatura(nombreDepartamento)}</td>

                <td>${escaparHTMLAsignatura(tipo)}</td>

                <td>
                    <span class="badge ${
                        estado === "activa" ? "bg-success" : "bg-secondary"
                    }">
                        ${estado}
                    </span>
                </td>

                <td>
                    <button type="button"
                        class="btn btn-sm btn-outline-primary btn-editar-asignatura"
                        data-id="${escaparHTMLAsignatura(asignatura.id)}"
                        title="Editar asignatura">
                        <i class="bi bi-pencil-square"></i>
                    </button>

                    ${estado === "activa" ? `
                        <button type="button"
                            class="btn btn-sm btn-outline-danger btn-desactivar-asignatura"
                            data-id="${escaparHTMLAsignatura(asignatura.id)}"
                            title="Desactivar asignatura">
                            <i class="bi bi-person-x"></i>
                        </button>
                    ` : ""}
                </td>
            </tr>
        `;

    }).join("");
}

function obtenerNombreTipo(tipo) {
    const tipos = {
        carrera: "Carrera",
        general: "General",
        extracurricular: "Extracurricular"
    };

    return tipos[tipo] || tipo;
}


function escaparHTMLAsignatura(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, caracter => {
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



function cargarDepartamentos() {
    const select = document.getElementById("departamentoAsignatura");

    const departamentosActivos = listaDepartamentos.filter(
        departamento => departamento.estado === "activo"
    );

    select.innerHTML = `
        <option value="">Seleccionar departamento</option>
    `;

    departamentosActivos.forEach(departamento => {
        select.innerHTML += `
            <option value="${departamento._id}">
                ${escaparHTMLAsignatura(departamento.nombre)}
            </option>
        `;
    });
}


function cargarCarreras() {
    const select = document.getElementById("carrerasAsignatura");

    const carrerasActivas = listaCarreras.filter(
        carrera => carrera.estado === "activa"
    );

    select.innerHTML = "";

    carrerasActivas.forEach(carrera => {
        select.innerHTML += `
            <option value="${carrera._id}">
                ${escaparHTMLAsignatura(carrera.nombre)}
            </option>
        `;
    });
}


function cargarPrerequisitos(idActual = null) {
    const select = document.getElementById("prerequisitosAsignatura");

    const asignaturasActivas = listaAsignaturas.filter(
        asignatura =>
            asignatura.estado === "activa" &&
            asignatura.id !== idActual
    );

    select.innerHTML = "";

    asignaturasActivas.forEach(asignatura => {
        select.innerHTML += `
            <option value="${asignatura._id}">
                ${escaparHTMLAsignatura(asignatura.codigo)} -
                ${escaparHTMLAsignatura(asignatura.nombre)}
            </option>
        `;
    });
}


function mostrarErrorAsignatura(mensaje) {
    const alerta = document.getElementById("mensajeErrorAsignatura");

    alerta.textContent = mensaje;
    alerta.classList.remove("d-none");
}

function ocultarErrorAsignatura() {
    const alerta = document.getElementById("mensajeErrorAsignatura");

    alerta.textContent = "";
    alerta.classList.add("d-none");
}


function buscarAsignaturas() {
    const busqueda = document.getElementById("buscarAsignatura")
        .value.toLowerCase().trim();

    const filtroTipo = document.getElementById("filtroTipoAsignatura").value;

    const filtroEstado = document.getElementById("filtroEstadoAsignatura").value;

    const asignaturasFiltradas = listaAsignaturas.filter(asignatura => {

        const coincideBusqueda =
            asignatura.codigo.toLowerCase().includes(busqueda) ||
            asignatura.nombre.toLowerCase().includes(busqueda);

        const coincideTipo =
            filtroTipo === "" || asignatura.tipo === filtroTipo;

        const coincideEstado =
            filtroEstado === "" || asignatura.estado === filtroEstado;

        return coincideBusqueda && coincideTipo && coincideEstado;
    });

    mostrarAsignaturasFiltradas(asignaturasFiltradas);
}


function mostrarAsignaturasFiltradas(asignaturas) {
    const tabla = document.getElementById("tablaAsignaturas");

    if (asignaturas.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    No se encontraron asignaturas.
                </td>
            </tr>
        `;
        return;
    }

    tabla.innerHTML = asignaturas.map(asignatura => {

        const departamento = listaDepartamentos.find(
            item => item._id === asignatura.departamento_id
        );

        const nombreDepartamento = departamento
            ? departamento.nombre
            : "Departamento no disponible";

        return `
            <tr>
                <td>${escaparHTMLAsignatura(asignatura.id)}</td>

                <td>${escaparHTMLAsignatura(asignatura.codigo)}</td>

                <td>${escaparHTMLAsignatura(asignatura.nombre)}</td>

                <td>${asignatura.creditos}</td>

                <td>${escaparHTMLAsignatura(nombreDepartamento)}</td>

                <td>${escaparHTMLAsignatura(obtenerNombreTipo(asignatura.tipo))}</td>

                <td>
                    <span class="badge ${
                        asignatura.estado === "activa"
                            ? "bg-success"
                            : "bg-secondary"
                    }">
                        ${asignatura.estado}
                    </span>
                </td>

                <td>
                    <button type="button"
                        class="btn btn-sm btn-outline-primary btn-editar-asignatura"
                        data-id="${escaparHTMLAsignatura(asignatura.id)}"
                        title="Editar asignatura">
                        <i class="bi bi-pencil-square"></i>
                    </button>

                    ${asignatura.estado === "activa" ? `
                        <button type="button"
                            class="btn btn-sm btn-outline-danger btn-desactivar-asignatura"
                            data-id="${escaparHTMLAsignatura(asignatura.id)}"
                            title="Desactivar asignatura">
                            <i class="bi bi-person-x"></i>
                        </button>
                    ` : ""}
                </td>
            </tr>
        `;

    }).join("");
}


function abrirRegistroAsignatura() {
    asignaturaEditando = null;

    document.getElementById("formularioAsignatura").reset();

    document.getElementById("tituloModalAsignatura").textContent =
        "Registrar asignatura";

    document.getElementById("idAsignatura").readOnly = false;

    document.getElementById("estadoAsignatura").value = "activa";

    cargarPrerequisitos();

    ocultarErrorAsignatura();

    modalAsignatura.show();
}


function abrirEdicionAsignatura(id) {
    const asignatura = listaAsignaturas.find(
        item => item.id === id
    );

    if (!asignatura) {
        return;
    }

    asignaturaEditando = id;

    document.getElementById("formularioAsignatura").reset();

    document.getElementById("tituloModalAsignatura").textContent =
        "Editar asignatura";

    document.getElementById("idAsignatura").value = asignatura.id;
    document.getElementById("idAsignatura").readOnly = true;

    document.getElementById("codigoAsignatura").value = asignatura.codigo;
    document.getElementById("nombreAsignatura").value = asignatura.nombre;
    document.getElementById("creditosAsignatura").value = asignatura.creditos;
    document.getElementById("descripcionAsignatura").value = asignatura.descripcion;

    document.getElementById("departamentoAsignatura").value =
        asignatura.departamento_id;

    document.getElementById("tipoAsignatura").value = asignatura.tipo;

    document.getElementById("estadoAsignatura").value = asignatura.estado;

    cargarPrerequisitos(asignatura.id);

    const carrerasSeleccionadas = asignatura.carrera_ids || [];

    Array.from(document.getElementById("carrerasAsignatura").options)
        .forEach(opcion => {
            opcion.selected = carrerasSeleccionadas.includes(opcion.value);
        });

    const prerequisitosSeleccionados = asignatura.prerequisitos_ids || [];

    Array.from(document.getElementById("prerequisitosAsignatura").options)
        .forEach(opcion => {
            opcion.selected = prerequisitosSeleccionados.includes(opcion.value);
        });

    ocultarErrorAsignatura();

    modalAsignatura.show();
}


function obtenerValoresSeleccionados(idSelect) {
    const select = document.getElementById(idSelect);

    return Array.from(select.selectedOptions).map(opcion => opcion.value);
}


async function guardarAsignatura(evento) {
    evento.preventDefault();

    ocultarErrorAsignatura();

    const tipo = document.getElementById("tipoAsignatura").value;

    const carrerasSeleccionadas = obtenerValoresSeleccionados(
        "carrerasAsignatura"
    );

    if (tipo === "carrera" && carrerasSeleccionadas.length === 0) {
        mostrarErrorAsignatura(
            "Las asignaturas de tipo carrera deben tener al menos una carrera asociada."
        );
        return;
    }

    const datosAsignatura = {
        id: document.getElementById("idAsignatura").value.trim(),
        codigo: document.getElementById("codigoAsignatura").value.trim(),
        nombre: document.getElementById("nombreAsignatura").value.trim(),
        creditos: Number(document.getElementById("creditosAsignatura").value),
        descripcion: document.getElementById("descripcionAsignatura").value.trim(),
        departamento_id: document.getElementById("departamentoAsignatura").value,
        tipo: tipo,
        carrera_ids: carrerasSeleccionadas,
        prerequisitos_ids: obtenerValoresSeleccionados("prerequisitosAsignatura"),
        estado: document.getElementById("estadoAsignatura").value
    };

    try {
        if (asignaturaEditando) {
            await actualizarDatos(
                `/asignaturas/${encodeURIComponent(asignaturaEditando)}`,
                datosAsignatura
            );

            alert("Asignatura actualizada correctamente.");

        } else {
            await enviarDatos("/asignaturas", datosAsignatura);

            alert("Asignatura registrada correctamente.");
        }

        modalAsignatura.hide();

        document.getElementById("formularioAsignatura").reset();

        await cargarAsignaturas();

    } catch (error) {
        mostrarErrorAsignatura(error.message);
    }
}


async function desactivarAsignatura(id) {
    const confirmar = confirm(
        "¿Estás seguro de que deseas desactivar esta asignatura?"
    );

    if (!confirmar) {
        return;
    }

    try {
        await eliminarDatos(`/asignaturas/${encodeURIComponent(id)}`);

        alert("Asignatura desactivada correctamente.");

        await cargarAsignaturas();

    } catch (error) {
        alert(error.message);
    }
}



document.addEventListener("DOMContentLoaded", function() {

    cargarAsignaturas();

    document.getElementById("btnNuevaAsignatura")
        .addEventListener("click", abrirRegistroAsignatura);

    document.getElementById("formularioAsignatura")
        .addEventListener("submit", guardarAsignatura);

    document.getElementById("buscarAsignatura")
        .addEventListener("input", buscarAsignaturas);

    document.getElementById("filtroTipoAsignatura")
        .addEventListener("change", buscarAsignaturas);

    document.getElementById("filtroEstadoAsignatura")
        .addEventListener("change", buscarAsignaturas);

    document.getElementById("tablaAsignaturas")
        .addEventListener("click", function(evento) {

            const botonEditar = evento.target.closest(
                ".btn-editar-asignatura"
            );

            const botonDesactivar = evento.target.closest(
                ".btn-desactivar-asignatura"
            );

            if (botonEditar) {
                abrirEdicionAsignatura(botonEditar.dataset.id);
            }

            if (botonDesactivar) {
                desactivarAsignatura(botonDesactivar.dataset.id);
            }

        });

});
