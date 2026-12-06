
let listaSecciones = [];
let listaAsignaturasSeccion = [];
let listaPeriodosSeccion = [];
let listaDocentesSeccion = [];
let seccionEditando = null;

const modalSeccion = new bootstrap.Modal(
    document.getElementById("modalSeccion")
);

const diasSemana = {
    1: "Lunes",
    2: "Martes",
    3: "Miércoles",
    4: "Jueves",
    5: "Viernes",
    6: "Sábado",
    7: "Domingo"
};



async function cargarSecciones() {
    try {
        const [
            respuestaSecciones,
            respuestaAsignaturas,
            respuestaPeriodos,
            respuestaUsuarios
        ] = await Promise.all([
            obtenerDatos("/secciones"),
            obtenerDatos("/asignaturas"),
            obtenerDatos("/periodos"),
            obtenerDatos("/usuarios")
        ]);

        listaSecciones = respuestaSecciones.datos;
        listaAsignaturasSeccion = respuestaAsignaturas.datos;
        listaPeriodosSeccion = respuestaPeriodos.datos;
        listaDocentesSeccion = respuestaUsuarios.datos.filter(
            usuario => usuario.rol === "docente" && usuario.estado === "activo"
        );

        actualizarEstadisticasSecciones();
        cargarAsignaturasSeccion();
        cargarPeriodosSeccion();
        cargarDocentesSeccion();
        cargarFiltrosSeccion();
        mostrarSecciones();

    } catch (error) {
        mostrarErrorSeccion(error.message);
    }
}


function actualizarEstadisticasSecciones() {
    const total = listaSecciones.length;

    const activas = listaSecciones.filter(
        seccion => seccion.estado === "activa"
    ).length;

    const inactivas = listaSecciones.filter(
        seccion => seccion.estado === "inactiva"
    ).length;

    document.getElementById("totalSecciones").textContent = total;
    document.getElementById("seccionesActivas").textContent = activas;
    document.getElementById("seccionesInactivas").textContent = inactivas;
}


function obtenerAsignaturaSeccion(id) {
    return listaAsignaturasSeccion.find(
        asignatura => asignatura._id === id
    );
}

function obtenerPeriodoSeccion(id) {
    return listaPeriodosSeccion.find(
        periodo => periodo._id === id
    );
}

function obtenerDocenteSeccion(id) {
    return listaDocentesSeccion.find(
        docente => docente._id === id
    );
}


function cargarAsignaturasSeccion() {
    const select = document.getElementById("asignaturaSeccion");

    const asignaturasActivas = listaAsignaturasSeccion.filter(
        asignatura => asignatura.estado === "activa"
    );

    select.innerHTML = `
        <option value="">Seleccionar asignatura</option>
    `;

    asignaturasActivas.forEach(asignatura => {
        select.innerHTML += `
            <option value="${escaparHTMLSeccion(asignatura._id)}">
                ${escaparHTMLSeccion(asignatura.codigo)} -
                ${escaparHTMLSeccion(asignatura.nombre)}
            </option>
        `;
    });
}


function cargarPeriodosSeccion() {
    const select = document.getElementById("periodoSeccion");

    const periodosActivos = listaPeriodosSeccion.filter(
        periodo => periodo.estado === "activo"
    );

    select.innerHTML = `
        <option value="">Seleccionar período</option>
    `;

    periodosActivos.forEach(periodo => {
        select.innerHTML += `
            <option value="${escaparHTMLSeccion(periodo._id)}">
                ${escaparHTMLSeccion(periodo.nombre)}
            </option>
        `;
    });
}


function cargarDocentesSeccion() {
    const select = document.getElementById("docenteSeccion");

    select.innerHTML = `
        <option value="">Seleccionar docente</option>
    `;

    listaDocentesSeccion.forEach(docente => {
        select.innerHTML += `
            <option value="${escaparHTMLSeccion(docente._id)}">
                ${escaparHTMLSeccion(docente.nombre_completo)}
            </option>
        `;
    });
}

function cargarFiltrosSeccion() {
    const filtroAsignatura = document.getElementById("filtroAsignaturaSeccion");
    const filtroPeriodo = document.getElementById("filtroPeriodoSeccion");

    filtroAsignatura.innerHTML = `
        <option value="">Todas las asignaturas</option>
    `;

    filtroPeriodo.innerHTML = `
        <option value="">Todos los períodos</option>
    `;

    listaAsignaturasSeccion.forEach(asignatura => {
        filtroAsignatura.innerHTML += `
            <option value="${escaparHTMLSeccion(asignatura._id)}">
                ${escaparHTMLSeccion(asignatura.nombre)}
            </option>
        `;
    });

    listaPeriodosSeccion.forEach(periodo => {
        filtroPeriodo.innerHTML += `
            <option value="${escaparHTMLSeccion(periodo._id)}">
                ${escaparHTMLSeccion(periodo.nombre)}
            </option>
        `;
    });
}


function obtenerHorarioTexto(horarios) {
    if (!Array.isArray(horarios) || horarios.length === 0) {
        return "Sin horario";
    }

    return horarios.map(horario => `
        <div class="small text-nowrap">
            ${diasSemana[horario.dia] || "Día no válido"}
            ${escaparHTMLSeccion(horario.hora_inicio)}
            -
            ${escaparHTMLSeccion(horario.hora_fin)}
        </div>
    `).join("");
}


function mostrarSecciones() {
    mostrarSeccionesFiltradas(listaSecciones);
}

function mostrarSeccionesFiltradas(secciones) {
    const tabla = document.getElementById("tablaSecciones");

    if (secciones.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="10" class="text-center">
                    No hay secciones registradas.
                </td>
            </tr>
        `;
        return;
    }

    tabla.innerHTML = secciones.map(seccion => {

        const asignatura = obtenerAsignaturaSeccion(seccion.asignatura_id);
        const periodo = obtenerPeriodoSeccion(seccion.periodo_id);
        const docente = obtenerDocenteSeccion(seccion.docente_id);

        const nombreAsignatura = asignatura
            ? asignatura.nombre
            : "No disponible";

        const nombrePeriodo = periodo
            ? periodo.nombre
            : "No disponible";

        const nombreDocente = docente
            ? docente.nombre_completo
            : "No disponible";

        const cuposDisponibles =
            seccion.cupo_maximo - seccion.matriculados;

        return `
            <tr>
                <td>${escaparHTMLSeccion(seccion.id)}</td>

                <td>${escaparHTMLSeccion(seccion.codigo_seccion)}</td>

                <td>${escaparHTMLSeccion(nombreAsignatura)}</td>

                <td>${escaparHTMLSeccion(nombrePeriodo)}</td>

                <td>${escaparHTMLSeccion(nombreDocente)}</td>

                <td>${escaparHTMLSeccion(seccion.aula)}</td>

                <td>${obtenerHorarioTexto(seccion.horario)}</td>

                <td>
                    <div class="small">
                        <strong>${seccion.matriculados}</strong>
                        / ${seccion.cupo_maximo}
                    </div>
                    <span class="text-muted small">
                        ${cuposDisponibles} disponibles
                    </span>
                </td>

                <td>
                    <span class="badge ${
                        seccion.estado === "activa"
                            ? "bg-success"
                            : "bg-secondary"
                    }">
                        ${seccion.estado}
                    </span>
                </td>

                <td class="text-nowrap">
                    <button type="button"
                        class="btn btn-sm btn-outline-primary btn-editar-seccion"
                        data-id="${escaparHTMLSeccion(seccion.id)}"
                        title="Editar sección">
                        <i class="bi bi-pencil-square"></i>
                    </button>

                    ${seccion.estado === "activa" ? `
                        <button type="button"
                            class="btn btn-sm btn-outline-danger btn-desactivar-seccion"
                            data-id="${escaparHTMLSeccion(seccion.id)}"
                            title="Desactivar sección"
                            ${seccion.matriculados > 0 ? "disabled" : ""}>
                            <i class="bi bi-person-x"></i>
                        </button>
                    ` : ""}
                </td>
            </tr>
        `;

    }).join("");
}


function escaparHTMLSeccion(texto) {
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


function buscarSecciones() {
    const busqueda = document.getElementById("buscarSeccion")
        .value.toLowerCase().trim();

    const filtroAsignatura =
        document.getElementById("filtroAsignaturaSeccion").value;

    const filtroPeriodo =
        document.getElementById("filtroPeriodoSeccion").value;

    const filtroEstado =
        document.getElementById("filtroEstadoSeccion").value;

    const seccionesFiltradas = listaSecciones.filter(seccion => {

        const coincideBusqueda =
            seccion.codigo_seccion.toLowerCase().includes(busqueda);

        const coincideAsignatura =
            filtroAsignatura === "" ||
            seccion.asignatura_id === filtroAsignatura;

        const coincidePeriodo =
            filtroPeriodo === "" ||
            seccion.periodo_id === filtroPeriodo;

        const coincideEstado =
            filtroEstado === "" ||
            seccion.estado === filtroEstado;

        return coincideBusqueda &&
            coincideAsignatura &&
            coincidePeriodo &&
            coincideEstado;
    });

    mostrarSeccionesFiltradas(seccionesFiltradas);
}


function mostrarErrorSeccion(mensaje) {
    const alerta = document.getElementById("mensajeErrorSeccion");

    alerta.textContent = mensaje;
    alerta.classList.remove("d-none");
}

function ocultarErrorSeccion() {
    const alerta = document.getElementById("mensajeErrorSeccion");

    alerta.textContent = "";
    alerta.classList.add("d-none");
}


function agregarHorario(horario = null) {
    const contenedor = document.getElementById("contenedorHorarios");

    const filaOriginal = contenedor.querySelector(".fila-horario");

    const nuevaFila = filaOriginal.cloneNode(true);

    nuevaFila.querySelector(".dia-horario").value =
        horario ? horario.dia : "";

    nuevaFila.querySelector(".hora-inicio").value =
        horario ? horario.hora_inicio : "";

    nuevaFila.querySelector(".hora-fin").value =
        horario ? horario.hora_fin : "";

    nuevaFila.querySelector(".btn-eliminar-horario").disabled = false;

    contenedor.appendChild(nuevaFila);

    actualizarBotonesHorario();
}


function actualizarBotonesHorario() {
    const filas = document.querySelectorAll(".fila-horario");

    filas.forEach((fila, indice) => {
        const boton = fila.querySelector(".btn-eliminar-horario");

        boton.disabled = filas.length === 1;
    });
}


function eliminarHorario(boton) {
    const filas = document.querySelectorAll(".fila-horario");

    if (filas.length <= 1) {
        return;
    }

    boton.closest(".fila-horario").remove();

    actualizarBotonesHorario();
}


function limpiarHorarios() {
    const contenedor = document.getElementById("contenedorHorarios");

    contenedor.innerHTML = `
        <div class="fila-horario row g-3 align-items-end mb-3">

            <div class="col-md-4">
                <label class="form-label">Día</label>

                <select class="form-select dia-horario" required>
                    <option value="">Seleccionar día</option>
                    <option value="1">Lunes</option>
                    <option value="2">Martes</option>
                    <option value="3">Miércoles</option>
                    <option value="4">Jueves</option>
                    <option value="5">Viernes</option>
                    <option value="6">Sábado</option>
                    <option value="7">Domingo</option>
                </select>
            </div>

            <div class="col-md-3">
                <label class="form-label">Hora de inicio</label>
                <input type="time" class="form-control hora-inicio" required>
            </div>

            <div class="col-md-3">
                <label class="form-label">Hora de finalización</label>
                <input type="time" class="form-control hora-fin" required>
            </div>

            <div class="col-md-2">
                <button type="button"
                    class="btn btn-outline-danger btn-eliminar-horario w-100"
                    title="Eliminar horario"
                    disabled>
                    <i class="bi bi-trash"></i>
                </button>
            </div>

        </div>
    `;
}


function obtenerHorariosFormulario() {
    const filas = document.querySelectorAll(".fila-horario");

    const horarios = [];

    for (const fila of filas) {
        const dia = fila.querySelector(".dia-horario").value;
        const horaInicio = fila.querySelector(".hora-inicio").value;
        const horaFin = fila.querySelector(".hora-fin").value;

        if (!dia || !horaInicio || !horaFin) {
            throw new Error("Completa todos los campos de los horarios.");
        }

        if (horaFin <= horaInicio) {
            throw new Error(
                "La hora de finalización debe ser posterior a la hora de inicio."
            );
        }

        horarios.push({
            dia: Number(dia),
            hora_inicio: horaInicio,
            hora_fin: horaFin
        });
    }

    return horarios;
}


function validarCrucesHorarios(horarios) {
    for (let i = 0; i < horarios.length; i++) {
        for (let j = i + 1; j < horarios.length; j++) {

            if (
                horarios[i].dia === horarios[j].dia &&
                horarios[i].hora_inicio < horarios[j].hora_fin &&
                horarios[i].hora_fin > horarios[j].hora_inicio
            ) {
                throw new Error(
                    "Hay horarios que se cruzan en el mismo día."
                );
            }
        }
    }
}


function abrirRegistroSeccion() {
    seccionEditando = null;

    document.getElementById("formularioSeccion").reset();

    document.getElementById("tituloModalSeccion").textContent =
        "Registrar sección";

    document.getElementById("idSeccion").readOnly = false;

    document.getElementById("matriculadosSeccion").value = 0;

    document.getElementById("estadoSeccion").value = "activa";

    limpiarHorarios();

    ocultarErrorSeccion();

    modalSeccion.show();
}


function abrirEdicionSeccion(id) {
    const seccion = listaSecciones.find(
        item => item.id === id
    );

    if (!seccion) {
        return;
    }

    seccionEditando = id;

    document.getElementById("formularioSeccion").reset();

    document.getElementById("tituloModalSeccion").textContent =
        "Editar sección";

    document.getElementById("idSeccion").value = seccion.id;
    document.getElementById("idSeccion").readOnly = true;

    document.getElementById("codigoSeccion").value =
        seccion.codigo_seccion;

    document.getElementById("asignaturaSeccion").value =
        seccion.asignatura_id;

    document.getElementById("periodoSeccion").value =
        seccion.periodo_id;

    document.getElementById("docenteSeccion").value =
        seccion.docente_id;

    document.getElementById("aulaSeccion").value =
        seccion.aula;

    document.getElementById("cupoMaximoSeccion").value =
        seccion.cupo_maximo;

    document.getElementById("matriculadosSeccion").value =
        seccion.matriculados;

    document.getElementById("estadoSeccion").value =
        seccion.estado;

    limpiarHorarios();

    seccion.horario.forEach((horario, indice) => {
        if (indice === 0) {
            const fila = document.querySelector(".fila-horario");

            fila.querySelector(".dia-horario").value = horario.dia;
            fila.querySelector(".hora-inicio").value = horario.hora_inicio;
            fila.querySelector(".hora-fin").value = horario.hora_fin;
        } else {
            agregarHorario(horario);
        }
    });

    const tieneMatriculados = seccion.matriculados > 0;

    const camposAcademicos = [
        "asignaturaSeccion",
        "periodoSeccion",
        "docenteSeccion",
        "aulaSeccion"
    ];

    camposAcademicos.forEach(idCampo => {
        document.getElementById(idCampo).disabled = tieneMatriculados;
    });

    document.getElementById("contenedorHorarios")
        .querySelectorAll("input, select, button")
        .forEach(elemento => {
            elemento.disabled = tieneMatriculados;
        });

    ocultarErrorSeccion();

    modalSeccion.show();
}



async function guardarSeccion(evento) {
    evento.preventDefault();

    ocultarErrorSeccion();

    try {
        const horarios = obtenerHorariosFormulario();

        validarCrucesHorarios(horarios);

        const seccionAnterior = seccionEditando
            ? listaSecciones.find(seccion => seccion.id === seccionEditando)
            : null;

        const tieneMatriculados =
            seccionAnterior && seccionAnterior.matriculados > 0;

        const datosSeccion = {
            codigo_seccion: document.getElementById("codigoSeccion").value.trim(),
            cupo_maximo: Number(
                document.getElementById("cupoMaximoSeccion").value
            ),
            estado: document.getElementById("estadoSeccion").value
        };

        if (!seccionEditando) {
            datosSeccion.id =
                document.getElementById("idSeccion").value.trim();

            datosSeccion.asignatura_id =
                document.getElementById("asignaturaSeccion").value;

            datosSeccion.periodo_id =
                document.getElementById("periodoSeccion").value;

            datosSeccion.docente_id =
                document.getElementById("docenteSeccion").value;

            datosSeccion.aula =
                document.getElementById("aulaSeccion").value.trim();

            datosSeccion.horario = horarios;

        } else if (!tieneMatriculados) {
            datosSeccion.asignatura_id =
                document.getElementById("asignaturaSeccion").value;

            datosSeccion.periodo_id =
                document.getElementById("periodoSeccion").value;

            datosSeccion.docente_id =
                document.getElementById("docenteSeccion").value;

            datosSeccion.aula =
                document.getElementById("aulaSeccion").value.trim();

            datosSeccion.horario = horarios;
        }

        if (
            !Number.isInteger(datosSeccion.cupo_maximo) ||
            datosSeccion.cupo_maximo < 1
        ) {
            throw new Error("El cupo máximo debe ser un número entero mayor que cero.");
        }

        if (
            seccionAnterior &&
            datosSeccion.cupo_maximo < seccionAnterior.matriculados
        ) {
            throw new Error(
                "El cupo máximo no puede ser menor que los estudiantes matriculados."
            );
        }

        if (seccionEditando) {
            await actualizarDatos(
                `/secciones/${encodeURIComponent(seccionEditando)}`,
                datosSeccion
            );

            alert("Sección actualizada correctamente.");

        } else {
            await enviarDatos("/secciones", datosSeccion);

            alert("Sección registrada correctamente.");
        }

        modalSeccion.hide();

        await cargarSecciones();

    } catch (error) {
        mostrarErrorSeccion(error.message);
    }
}


async function desactivarSeccion(id) {
    const seccion = listaSecciones.find(
        item => item.id === id
    );

    if (!seccion) {
        return;
    }

    if (seccion.matriculados > 0) {
        alert(
            "No se puede desactivar esta sección porque tiene estudiantes matriculados."
        );
        return;
    }

    const confirmar = confirm(
        "¿Estás seguro de que deseas desactivar esta sección?"
    );

    if (!confirmar) {
        return;
    }

    try {
        await eliminarDatos(`/secciones/${encodeURIComponent(id)}`);

        alert("Sección desactivada correctamente.");

        await cargarSecciones();

    } catch (error) {
        alert(error.message);
    }
}


document.addEventListener("DOMContentLoaded", function() {

    cargarSecciones();

    document.getElementById("btnNuevaSeccion")
        .addEventListener("click", abrirRegistroSeccion);

    document.getElementById("formularioSeccion")
        .addEventListener("submit", guardarSeccion);

    document.getElementById("buscarSeccion")
        .addEventListener("input", buscarSecciones);

    document.getElementById("filtroAsignaturaSeccion")
        .addEventListener("change", buscarSecciones);

    document.getElementById("filtroPeriodoSeccion")
        .addEventListener("change", buscarSecciones);

    document.getElementById("filtroEstadoSeccion")
        .addEventListener("change", buscarSecciones);

    document.getElementById("btnAgregarHorario")
        .addEventListener("click", function() {
            agregarHorario();
        });

    document.getElementById("contenedorHorarios")
        .addEventListener("click", function(evento) {

            const botonEliminar = evento.target.closest(
                ".btn-eliminar-horario"
            );

            if (botonEliminar) {
                eliminarHorario(botonEliminar);
            }
        });

    document.getElementById("tablaSecciones")
        .addEventListener("click", function(evento) {

            const botonEditar = evento.target.closest(
                ".btn-editar-seccion"
            );

            const botonDesactivar = evento.target.closest(
                ".btn-desactivar-seccion"
            );

            if (botonEditar) {
                abrirEdicionSeccion(botonEditar.dataset.id);
            }

            if (botonDesactivar) {
                desactivarSeccion(botonDesactivar.dataset.id);
            }
        });

    document.getElementById("modalSeccion")
        .addEventListener("hidden.bs.modal", function() {

            document.getElementById("formularioSeccion").reset();

            document.getElementById("idSeccion").readOnly = false;

            [
                "asignaturaSeccion",
                "periodoSeccion",
                "docenteSeccion",
                "aulaSeccion"
            ].forEach(idCampo => {
                document.getElementById(idCampo).disabled = false;
            });

            limpiarHorarios();

            seccionEditando = null;

            ocultarErrorSeccion();
        });

});
