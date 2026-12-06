
let listaSeccionesDocente = [];

const tablaSecciones = document.getElementById("tablaSecciones");
const totalSecciones = document.getElementById("totalSecciones");
const seccionesActivas = document.getElementById("seccionesActivas");
const totalEstudiantes = document.getElementById("totalEstudiantes");

const buscarSeccion = document.getElementById("buscarSeccion");
const filtroPeriodo = document.getElementById("filtroPeriodo");
const filtroEstadoSeccion = document.getElementById("filtroEstadoSeccion");

const modalDetalleSeccion = new bootstrap.Modal(
    document.getElementById("modalDetalleSeccion")
);

async function cargarSeccionesDocente() {
    try {
        const respuesta = await obtenerDatos("/secciones/docente/mis-secciones");

        listaSeccionesDocente = respuesta.datos || [];

        mostrarEstadisticasSecciones();
        cargarFiltroPeriodos();
        mostrarSeccionesDocente();

    } catch (error) {
        console.error("Error al cargar las secciones:", error);

        tablaSecciones.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger">
                    ${escaparHTML(error.message)}
                </td>
            </tr>
        `;
    }
}

function mostrarEstadisticasSecciones() {
    totalSecciones.textContent = listaSeccionesDocente.length;

    seccionesActivas.textContent = listaSeccionesDocente.filter(
        seccion => seccion.estado === "activa"
    ).length;

    const cantidadEstudiantes = listaSeccionesDocente.reduce(
        (total, seccion) => total + (seccion.matriculados || 0),
        0
    );

    totalEstudiantes.textContent = cantidadEstudiantes;
}

function cargarFiltroPeriodos() {
    const periodos = [];

    listaSeccionesDocente.forEach(seccion => {
        const periodo = seccion.periodo_id;

        if (periodo && !periodos.some(item => item.id === periodo._id)) {
            periodos.push({
                id: periodo._id,
                nombre: periodo.nombre
            });
        }
    });

    filtroPeriodo.innerHTML = '<option value="">Todos los períodos</option>';

    periodos.forEach(periodo => {
        filtroPeriodo.innerHTML += `
            <option value="${escaparAtributo(periodo.id)}">
                ${escaparHTML(periodo.nombre || "Período sin nombre")}
            </option>
        `;
    });
}

function mostrarSeccionesDocente() {
    const texto = buscarSeccion.value.toLowerCase().trim();
    const periodoSeleccionado = filtroPeriodo.value;
    const estadoSeleccionado = filtroEstadoSeccion.value;

    const seccionesFiltradas = listaSeccionesDocente.filter(seccion => {

        const asignatura = seccion.asignatura_id || {};
        const periodo = seccion.periodo_id || {};

        const coincideTexto =
            (seccion.codigo_seccion || "").toLowerCase().includes(texto) ||
            (seccion.id || "").toLowerCase().includes(texto) ||
            (asignatura.nombre || "").toLowerCase().includes(texto) ||
            (asignatura.codigo || "").toLowerCase().includes(texto);

        const coincidePeriodo =
            !periodoSeleccionado ||
            periodo._id === periodoSeleccionado;

        const coincideEstado =
            !estadoSeleccionado ||
            seccion.estado === estadoSeleccionado;

        return coincideTexto && coincidePeriodo && coincideEstado;
    });

    if (seccionesFiltradas.length === 0) {
        tablaSecciones.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    No se encontraron secciones asignadas.
                </td>
            </tr>
        `;
        return;
    }

    tablaSecciones.innerHTML = "";

    seccionesFiltradas.forEach(seccion => {
        const asignatura = seccion.asignatura_id || {};
        const periodo = seccion.periodo_id || {};

        const claseEstado = seccion.estado === "activa"
            ? "estado-seccion-activa"
            : "estado-seccion-inactiva";

        const cantidadMatriculados = seccion.matriculados || 0;

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${escaparHTML(seccion.codigo_seccion)}</td>
            <td>${escaparHTML(asignatura.nombre || "Sin nombre")}</td>
            <td>${escaparHTML(periodo.nombre || "Sin período")}</td>
            <td>${escaparHTML(seccion.aula)}</td>
            <td>${formatearHorarios(seccion.horario)}</td>
            <td>${cantidadMatriculados} / ${seccion.cupo_maximo}</td>
            <td>
                <span class="estado-seccion-docente ${claseEstado}">
                    ${escaparHTML(seccion.estado)}
                </span>
            </td>
            <td>
                <button class="btn btn-detalle-seccion"
                    onclick="consultarDetalleSeccion('${escaparAtributo(seccion.id)}')"
                    title="Ver detalles">
                    <i class="bi bi-eye"></i>
                </button>
            </td>
        `;

        tablaSecciones.appendChild(fila);
    });
}

function obtenerNombreDia(numeroDia) {
    const dias = {
        1: "Lunes",
        2: "Martes",
        3: "Miércoles",
        4: "Jueves",
        5: "Viernes",
        6: "Sábado",
        7: "Domingo"
    };

    return dias[numeroDia] || "Día desconocido";
}

function formatearHorarios(horarios) {
    if (!Array.isArray(horarios) || horarios.length === 0) {
        return "Sin horario";
    }

    return horarios.map(horario => `
        <div>
            ${obtenerNombreDia(horario.dia)}:
            ${escaparHTML(horario.hora_inicio)} -
            ${escaparHTML(horario.hora_fin)}
        </div>
    `).join("");
}

function consultarDetalleSeccion(id) {
    const seccion = listaSeccionesDocente.find(
        item => item.id === id
    );

    if (!seccion) {
        return;
    }

    const asignatura = seccion.asignatura_id || {};
    const periodo = seccion.periodo_id || {};

    const contenido = document.getElementById("contenidoDetalleSeccion");

    contenido.innerHTML = `
        <div class="detalle-seccion-docente">

            <div class="campo-detalle-seccion">
                <small>ID de sección</small>
                <strong>${escaparHTML(seccion.id)}</strong>
            </div>

            <div class="campo-detalle-seccion">
                <small>Código de sección</small>
                <strong>${escaparHTML(seccion.codigo_seccion)}</strong>
            </div>

            <div class="campo-detalle-seccion">
                <small>Asignatura</small>
                <strong>${escaparHTML(asignatura.nombre || "Sin nombre")}</strong>
            </div>

            <div class="campo-detalle-seccion">
                <small>Código de asignatura</small>
                <strong>${escaparHTML(asignatura.codigo || "No disponible")}</strong>
            </div>

            <div class="campo-detalle-seccion">
                <small>Período académico</small>
                <strong>${escaparHTML(periodo.nombre || "Sin período")}</strong>
            </div>

            <div class="campo-detalle-seccion">
                <small>Aula</small>
                <strong>${escaparHTML(seccion.aula)}</strong>
            </div>

            <div class="campo-detalle-seccion">
                <small>Cupo máximo</small>
                <strong>${seccion.cupo_maximo}</strong>
            </div>

            <div class="campo-detalle-seccion">
                <small>Estudiantes matriculados</small>
                <strong>${seccion.matriculados || 0}</strong>
            </div>

            <div class="campo-detalle-seccion">
                <small>Estado</small>
                <strong>${escaparHTML(seccion.estado)}</strong>
            </div>

            <div class="campo-detalle-seccion horarios-detalle-seccion">
                <small>Horario de clases</small>
                <strong>${formatearHorarios(seccion.horario)}</strong>
            </div>

        </div>
    `;

    modalDetalleSeccion.show();
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}

function escaparAtributo(valor) {
    return escaparHTML(valor);
}

buscarSeccion.addEventListener("input", mostrarSeccionesDocente);
filtroPeriodo.addEventListener("change", mostrarSeccionesDocente);
filtroEstadoSeccion.addEventListener("change", mostrarSeccionesDocente);

cargarSeccionesDocente();
