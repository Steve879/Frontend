let listaMatriculas = [];
let matriculaSeleccionada = null;

const modalDetalleMatricula = new bootstrap.Modal(
    document.getElementById("modalDetalleMatricula")
);

const modalRetirarAsignatura = new bootstrap.Modal(
    document.getElementById("modalRetirarAsignatura")
);

const modalCancelarMatricula = new bootstrap.Modal(
    document.getElementById("modalCancelarMatricula")
);

async function cargarMatriculas() {
    try {
        const respuesta = await obtenerDatos("/matriculas");

        listaMatriculas = respuesta.datos;

        actualizarEstadisticasMatricula();
        cargarFiltroPeriodosMatricula();
        mostrarMatriculas();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}


function actualizarEstadisticasMatricula() {
    const total = listaMatriculas.length;

    const confirmadas = listaMatriculas.filter(
        matricula => matricula.estado === "confirmada"
    ).length;

    const canceladas = listaMatriculas.filter(
        matricula => matricula.estado === "cancelada"
    ).length;

    document.getElementById("totalMatriculas").textContent = total;

    document.getElementById("matriculasConfirmadas").textContent =
        confirmadas;

    document.getElementById("matriculasCanceladas").textContent =
        canceladas;
}


function cargarFiltroPeriodosMatricula() {
    const select = document.getElementById("filtroPeriodoMatricula");

    const periodos = [];

    listaMatriculas.forEach(matricula => {
        const periodo = matricula.periodo_id;

        if (
            periodo &&
            typeof periodo === "object" &&
            !periodos.some(item => item._id === periodo._id)
        ) {
            periodos.push(periodo);
        }
    });

    select.innerHTML = `
        <option value="">Todos los períodos</option>
    `;

    periodos.forEach(periodo => {
        select.innerHTML += `
            <option value="${escaparHTMLMatricula(periodo._id)}">
                ${escaparHTMLMatricula(periodo.nombre)}
            </option>
        `;
    });
}


function escaparHTMLMatricula(texto) {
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


function formatearFechaMatricula(fecha) {
    if (!fecha) {
        return "No disponible";
    }

    const fechaConvertida = new Date(fecha);

    if (isNaN(fechaConvertida.getTime())) {
        return "No disponible";
    }

    return fechaConvertida.toLocaleDateString("es-HN");
}


function obtenerEstadoMatricula(estado) {
    const estados = {
        confirmada: {
            texto: "Confirmada",
            clase: "estado-confirmada"
        },

        parcialmente_retirada: {
            texto: "Parcialmente retirada",
            clase: "estado-parcial"
        },

        cancelada: {
            texto: "Cancelada",
            clase: "estado-cancelada"
        }
    };

    const informacion = estados[estado] || {
        texto: estado,
        clase: "estado-cancelada"
    };

    return `
        <span class="estado-matricula ${informacion.clase}">
            ${escaparHTMLMatricula(informacion.texto)}
        </span>
    `;
}

function mostrarMatriculas() {
    mostrarMatriculasFiltradas(listaMatriculas);
}

function mostrarMatriculasFiltradas(matriculas) {
    const tabla = document.getElementById("tablaMatriculas");

    if (matriculas.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="10" class="text-center">
                    No se encontraron matrículas.
                </td>
            </tr>
        `;
        return;
    }

    tabla.innerHTML = matriculas.map(matricula => {

        const estudiante = matricula.estudiante_id;
        const periodo = matricula.periodo_id;

        const nombreEstudiante =
            estudiante && typeof estudiante === "object"
                ? estudiante.nombre_completo
                : "No disponible";

        const numeroCuenta =
            estudiante && typeof estudiante === "object"
                ? estudiante.numero_cuenta
                : "No disponible";

        const nombrePeriodo =
            periodo && typeof periodo === "object"
                ? periodo.nombre
                : "No disponible";

        const asignaturasActivas = matricula.detalle.filter(
            detalle => detalle.estado === "activa"
        ).length;

        return `
            <tr>

                <td>${escaparHTMLMatricula(matricula.id)}</td>

                <td>${escaparHTMLMatricula(matricula.codigo)}</td>

                <td>${escaparHTMLMatricula(nombreEstudiante)}</td>

                <td>${escaparHTMLMatricula(numeroCuenta)}</td>

                <td>${escaparHTMLMatricula(nombrePeriodo)}</td>

                <td>${asignaturasActivas}</td>

                <td>${matricula.total_creditos}</td>

                <td>${formatearFechaMatricula(matricula.confirmada_en)}</td>

                <td>${obtenerEstadoMatricula(matricula.estado)}</td>

                <td class="text-nowrap">

                    <button type="button"
                        class="btn btn-sm btn-outline-primary btn-detalle-matricula"
                        data-id="${escaparHTMLMatricula(matricula.id)}"
                        title="Ver detalle">

                        <i class="bi bi-eye"></i>

                    </button>

                    ${matricula.estado !== "cancelada" ? `

                        <button type="button"
                            class="btn btn-sm btn-outline-warning btn-retirar-matricula"
                            data-id="${escaparHTMLMatricula(matricula.id)}"
                            title="Retirar asignatura">

                            <i class="bi bi-journal-minus"></i>

                        </button>

                        <button type="button"
                            class="btn btn-sm btn-outline-danger btn-cancelar-matricula"
                            data-id="${escaparHTMLMatricula(matricula.id)}"
                            title="Cancelar matrícula">

                            <i class="bi bi-x-circle"></i>

                        </button>

                    ` : ""}

                </td>

            </tr>
        `;

    }).join("");
}



function buscarMatriculas() {
    const busqueda = document.getElementById("buscarMatricula")
        .value.toLowerCase().trim();

    const filtroPeriodo =
        document.getElementById("filtroPeriodoMatricula").value;

    const filtroEstado =
        document.getElementById("filtroEstadoMatricula").value;

    const matriculasFiltradas = listaMatriculas.filter(matricula => {

        const estudiante = matricula.estudiante_id;

        const nombreEstudiante =
            estudiante && typeof estudiante === "object"
                ? estudiante.nombre_completo
                : "";

        const numeroCuenta =
            estudiante && typeof estudiante === "object"
                ? estudiante.numero_cuenta
                : "";

        const coincideBusqueda = [
            matricula.id,
            matricula.codigo,
            nombreEstudiante,
            numeroCuenta
        ].some(valor =>
            String(valor || "").toLowerCase().includes(busqueda)
        );

        const coincidePeriodo =
            filtroPeriodo === "" ||
            (matricula.periodo_id &&
                matricula.periodo_id._id === filtroPeriodo);

        const coincideEstado =
            filtroEstado === "" ||
            matricula.estado === filtroEstado;

        return coincideBusqueda &&
            coincidePeriodo &&
            coincideEstado;
    });

    mostrarMatriculasFiltradas(matriculasFiltradas);
}


async function verDetalleMatricula(id) {
    try {
        const respuesta = await obtenerDatos(
            `/matriculas/${encodeURIComponent(id)}`
        );

        matriculaSeleccionada = respuesta.datos;

        mostrarDetalleMatricula(matriculaSeleccionada);

        modalDetalleMatricula.show();

    } catch (error) {
        alert(error.message);
    }
}


function mostrarDetalleMatricula(matricula) {
    const contenedor =
        document.getElementById("contenidoDetalleMatricula");

    const estudiante = matricula.estudiante_id;
    const periodo = matricula.periodo_id;

    const nombreEstudiante =
        estudiante && typeof estudiante === "object"
            ? estudiante.nombre_completo
            : "No disponible";

    const numeroCuenta =
        estudiante && typeof estudiante === "object"
            ? estudiante.numero_cuenta
            : "No disponible";

    const nombrePeriodo =
        periodo && typeof periodo === "object"
            ? periodo.nombre
            : "No disponible";

    const filas = matricula.detalle.map(detalle => {

        const horario = Array.isArray(detalle.horario)
            ? detalle.horario.map(bloque => `
                <div class="small">
                    ${obtenerDiaMatricula(bloque.dia)}
                    ${escaparHTMLMatricula(bloque.hora_inicio)}
                    -
                    ${escaparHTMLMatricula(bloque.hora_fin)}
                </div>
            `).join("")
            : "No disponible";

        return `
            <tr>

                <td>${escaparHTMLMatricula(detalle.codigo_asignatura)}</td>

                <td>${escaparHTMLMatricula(detalle.nombre_asignatura)}</td>

                <td>${escaparHTMLMatricula(detalle.codigo_seccion)}</td>

                <td>${detalle.creditos}</td>

                <td>${escaparHTMLMatricula(detalle.docente)}</td>

                <td>${escaparHTMLMatricula(detalle.aula)}</td>

                <td>${horario}</td>

                <td>
                    ${detalle.estado === "activa"
                        ? '<span class="badge bg-success">Activa</span>'
                        : '<span class="badge bg-secondary">Retirada</span>'
                    }
                </td>

            </tr>
        `;

    }).join("");

    contenedor.innerHTML = `
        <div class="row g-3 mb-4">

            <div class="col-md-6">
                <strong>Identificador:</strong>
                ${escaparHTMLMatricula(matricula.id)}
            </div>

            <div class="col-md-6">
                <strong>Código:</strong>
                ${escaparHTMLMatricula(matricula.codigo)}
            </div>

            <div class="col-md-6">
                <strong>Estudiante:</strong>
                ${escaparHTMLMatricula(nombreEstudiante)}
            </div>

            <div class="col-md-6">
                <strong>Número de cuenta:</strong>
                ${escaparHTMLMatricula(numeroCuenta)}
            </div>

            <div class="col-md-6">
                <strong>Período:</strong>
                ${escaparHTMLMatricula(nombrePeriodo)}
            </div>

            <div class="col-md-6">
                <strong>Fecha de confirmación:</strong>
                ${formatearFechaMatricula(matricula.confirmada_en)}
            </div>

            <div class="col-md-6">
                <strong>Créditos totales:</strong>
                ${matricula.total_creditos}
            </div>

            <div class="col-md-6">
                <strong>Estado:</strong>
                ${obtenerEstadoMatricula(matricula.estado)}
            </div>

        </div>

        <h6 class="titulo-formulario">
            Asignaturas de la matrícula
        </h6>

        <div class="table-responsive">

            <table class="table detalle-matricula-tabla">

                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Asignatura</th>
                        <th>Sección</th>
                        <th>Créditos</th>
                        <th>Docente</th>
                        <th>Aula</th>
                        <th>Horario</th>
                        <th>Estado</th>
                    </tr>
                </thead>

                <tbody>
                    ${filas}
                </tbody>

            </table>

        </div>
    `;
}


function obtenerDiaMatricula(dia) {
    const dias = {
        1: "Lunes",
        2: "Martes",
        3: "Miércoles",
        4: "Jueves",
        5: "Viernes",
        6: "Sábado",
        7: "Domingo"
    };

    return dias[dia] || "Día no disponible";
}


function abrirRetiroMatricula(id) {
    const matricula = listaMatriculas.find(
        item => item.id === id
    );

    if (!matricula) {
        return;
    }

    if (matricula.estado === "cancelada") {
        alert("Esta matrícula ya está cancelada.");
        return;
    }

    matriculaSeleccionada = matricula;

    const select = document.getElementById("asignaturaRetiro");

    const asignaturasActivas = matricula.detalle.filter(
        detalle => detalle.estado === "activa"
    );

    select.innerHTML = `
        <option value="">Seleccionar asignatura</option>
    `;

    asignaturasActivas.forEach(detalle => {
        select.innerHTML += `
            <option value="${escaparHTMLMatricula(detalle.seccion_id)}">
                ${escaparHTMLMatricula(detalle.codigo_asignatura)}
                -
                ${escaparHTMLMatricula(detalle.nombre_asignatura)}
                (${escaparHTMLMatricula(detalle.codigo_seccion)})
            </option>
        `;
    });

    document.getElementById("idMatriculaRetiro").value = id;

    document.getElementById("mensajeErrorRetiro").classList.add("d-none");

    modalRetirarAsignatura.show();
}


async function retirarAsignatura(evento) {
    evento.preventDefault();

    const id = document.getElementById("idMatriculaRetiro").value;

    const seccionId = document.getElementById("asignaturaRetiro").value;

    const alerta = document.getElementById("mensajeErrorRetiro");

    alerta.classList.add("d-none");

    try {
        if (!seccionId) {
            throw new Error("Selecciona una asignatura para retirar.");
        }

        await actualizarDatos(
            `/matriculas/${encodeURIComponent(id)}/retirar`,
            {
                seccion_id: seccionId
            }
        );

        alert("Asignatura retirada correctamente.");

        modalRetirarAsignatura.hide();

        await cargarMatriculas();

    } catch (error) {
        alerta.textContent = error.message;
        alerta.classList.remove("d-none");
    }
}


function abrirCancelarMatricula(id) {
    const matricula = listaMatriculas.find(
        item => item.id === id
    );

    if (!matricula) {
        return;
    }

    if (matricula.estado === "cancelada") {
        alert("Esta matrícula ya está cancelada.");
        return;
    }

    document.getElementById("idMatriculaCancelar").value = id;

    document.getElementById("mensajeErrorCancelar")
        .classList.add("d-none");

    modalCancelarMatricula.show();
}


async function cancelarMatricula(evento) {
    evento.preventDefault();

    const id = document.getElementById("idMatriculaCancelar").value;

    const alerta = document.getElementById("mensajeErrorCancelar");

    alerta.classList.add("d-none");

    const confirmar = confirm(
        "¿Estás seguro de que deseas cancelar completamente esta matrícula?"
    );

    if (!confirmar) {
        return;
    }

    try {
        await actualizarDatos(
            `/matriculas/${encodeURIComponent(id)}/cancelar`,
            {}
        );

        alert("Matrícula cancelada correctamente.");

        modalCancelarMatricula.hide();

        await cargarMatriculas();

    } catch (error) {
        alerta.textContent = error.message;
        alerta.classList.remove("d-none");
    }
}


document.addEventListener("DOMContentLoaded", function() {

    cargarMatriculas();

    document.getElementById("buscarMatricula")
        .addEventListener("input", buscarMatriculas);

    document.getElementById("filtroPeriodoMatricula")
        .addEventListener("change", buscarMatriculas);

    document.getElementById("filtroEstadoMatricula")
        .addEventListener("change", buscarMatriculas);

    document.getElementById("formularioRetiro")
        .addEventListener("submit", retirarAsignatura);

    document.getElementById("formularioCancelarMatricula")
        .addEventListener("submit", cancelarMatricula);

    document.getElementById("tablaMatriculas")
        .addEventListener("click", function(evento) {

            const botonDetalle = evento.target.closest(
                ".btn-detalle-matricula"
            );

            const botonRetirar = evento.target.closest(
                ".btn-retirar-matricula"
            );

            const botonCancelar = evento.target.closest(
                ".btn-cancelar-matricula"
            );

            if (botonDetalle) {
                verDetalleMatricula(botonDetalle.dataset.id);
            }

            if (botonRetirar) {
                abrirRetiroMatricula(botonRetirar.dataset.id);
            }

            if (botonCancelar) {
                abrirCancelarMatricula(botonCancelar.dataset.id);
            }
        });

});
