
let listaEstudiantesDocente = [];

const tablaEstudiantesDocente = document.getElementById("tablaEstudiantesDocente");
const totalEstudiantesDocente = document.getElementById("totalEstudiantesDocente");
const totalSeccionesEstudiantes = document.getElementById("totalSeccionesEstudiantes");
const totalInscripcionesActivas = document.getElementById("totalInscripcionesActivas");

const buscarEstudianteDocente = document.getElementById("buscarEstudianteDocente");
const filtroSeccionEstudiante = document.getElementById("filtroSeccionEstudiante");

const modalDetalleEstudianteDocente = new bootstrap.Modal(
    document.getElementById("modalDetalleEstudianteDocente")
);

async function cargarEstudiantesDocente() {
    try {
        const respuesta = await obtenerDatos("/matriculas/docente/estudiantes");

        listaEstudiantesDocente = respuesta.datos || [];

        mostrarEstadisticasEstudiantes();
        cargarFiltroSeccionesEstudiantes();
        mostrarEstudiantesDocente();

    } catch (error) {
        console.error("Error al cargar los estudiantes:", error);

        tablaEstudiantesDocente.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger">
                    ${escaparHTML(error.message)}
                </td>
            </tr>
        `;
    }
}

function mostrarEstadisticasEstudiantes() {

    const estudiantesUnicos = new Set(
        listaEstudiantesDocente
            .filter(item => item.estudiante)
            .map(item => item.estudiante._id)
    );

    const seccionesUnicas = new Set(
        listaEstudiantesDocente
            .filter(item => item.seccion)
            .map(item => item.seccion._id)
    );

    totalEstudiantesDocente.textContent = estudiantesUnicos.size;
    totalSeccionesEstudiantes.textContent = seccionesUnicas.size;
    totalInscripcionesActivas.textContent = listaEstudiantesDocente.length;
}

function cargarFiltroSeccionesEstudiantes() {

    const seccionesUnicas = [];

    listaEstudiantesDocente.forEach(item => {

        const seccion = item.seccion;

        if (
            seccion &&
            !seccionesUnicas.some(
                existente => existente.id === seccion._id
            )
        ) {
            seccionesUnicas.push({
                id: seccion._id,
                codigo: seccion.codigo_seccion,
                asignatura: item.asignatura?.nombre || "Sin asignatura"
            });
        }
    });

    filtroSeccionEstudiante.innerHTML =
        '<option value="">Todas las secciones</option>';

    seccionesUnicas.forEach(seccion => {

        filtroSeccionEstudiante.innerHTML += `
            <option value="${escaparAtributo(seccion.id)}">
                ${escaparHTML(seccion.codigo)} - ${escaparHTML(seccion.asignatura)}
            </option>
        `;
    });
}

function mostrarEstudiantesDocente() {

    const texto = buscarEstudianteDocente.value.toLowerCase().trim();
    const seccionSeleccionada = filtroSeccionEstudiante.value;

    const estudiantesFiltrados = listaEstudiantesDocente.filter(item => {

        const estudiante = item.estudiante || {};
        const asignatura = item.asignatura || {};
        const seccion = item.seccion || {};

        const coincideTexto =
            (estudiante.nombre_completo || "").toLowerCase().includes(texto) ||
            (estudiante.numero_cuenta || "").toLowerCase().includes(texto) ||
            (estudiante.correo || "").toLowerCase().includes(texto) ||
            (asignatura.nombre || "").toLowerCase().includes(texto);

        const coincideSeccion =
            !seccionSeleccionada ||
            seccion._id === seccionSeleccionada;

        return coincideTexto && coincideSeccion;
    });

    if (estudiantesFiltrados.length === 0) {
        tablaEstudiantesDocente.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-4">
                    No se encontraron estudiantes matriculados.
                </td>
            </tr>
        `;
        return;
    }

    tablaEstudiantesDocente.innerHTML = "";

    estudiantesFiltrados.forEach((item, indice) => {

        const estudiante = item.estudiante || {};
        const asignatura = item.asignatura || {};
        const seccion = item.seccion || {};
        const periodo = item.periodo || {};

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${escaparHTML(estudiante.nombre_completo || "Sin nombre")}</td>
            <td>${escaparHTML(estudiante.numero_cuenta || "No disponible")}</td>
            <td>${escaparHTML(estudiante.correo || "No disponible")}</td>
            <td>${escaparHTML(asignatura.nombre || "Sin asignatura")}</td>
            <td>${escaparHTML(seccion.codigo_seccion || "Sin sección")}</td>
            <td>${escaparHTML(periodo.nombre || "Sin período")}</td>
            <td>
                <button class="btn btn-detalle-estudiante"
                    onclick="consultarDetalleEstudiante(${indice})"
                    title="Ver detalles">
                    <i class="bi bi-eye"></i>
                </button>
            </td>
        `;

        tablaEstudiantesDocente.appendChild(fila);
    });
}

function consultarDetalleEstudiante(indice) {

    const texto = buscarEstudianteDocente.value.toLowerCase().trim();
    const seccionSeleccionada = filtroSeccionEstudiante.value;

    const estudiantesFiltrados = listaEstudiantesDocente.filter(item => {

        const estudiante = item.estudiante || {};
        const asignatura = item.asignatura || {};
        const seccion = item.seccion || {};

        const coincideTexto =
            (estudiante.nombre_completo || "").toLowerCase().includes(texto) ||
            (estudiante.numero_cuenta || "").toLowerCase().includes(texto) ||
            (estudiante.correo || "").toLowerCase().includes(texto) ||
            (asignatura.nombre || "").toLowerCase().includes(texto);

        const coincideSeccion =
            !seccionSeleccionada ||
            seccion._id === seccionSeleccionada;

        return coincideTexto && coincideSeccion;
    });

    const item = estudiantesFiltrados[indice];

    if (!item) {
        return;
    }

    const estudiante = item.estudiante || {};
    const asignatura = item.asignatura || {};
    const seccion = item.seccion || {};
    const periodo = item.periodo || {};

    document.getElementById("contenidoDetalleEstudianteDocente").innerHTML = `
        <div class="detalle-estudiante-docente">

            <div class="campo-detalle-estudiante">
                <small>Nombre completo</small>
                <strong>${escaparHTML(estudiante.nombre_completo || "No disponible")}</strong>
            </div>

            <div class="campo-detalle-estudiante">
                <small>Número de cuenta</small>
                <strong>${escaparHTML(estudiante.numero_cuenta || "No disponible")}</strong>
            </div>

            <div class="campo-detalle-estudiante">
                <small>Identificación</small>
                <strong>${escaparHTML(estudiante.id || "No disponible")}</strong>
            </div>

            <div class="campo-detalle-estudiante">
                <small>Correo electrónico</small>
                <strong>${escaparHTML(estudiante.correo || "No disponible")}</strong>
            </div>

            <div class="campo-detalle-estudiante">
                <small>Asignatura</small>
                <strong>${escaparHTML(asignatura.nombre || "No disponible")}</strong>
            </div>

            <div class="campo-detalle-estudiante">
                <small>Código de asignatura</small>
                <strong>${escaparHTML(asignatura.codigo || "No disponible")}</strong>
            </div>

            <div class="campo-detalle-estudiante">
                <small>Sección</small>
                <strong>${escaparHTML(seccion.codigo_seccion || "No disponible")}</strong>
            </div>

            <div class="campo-detalle-estudiante">
                <small>Período académico</small>
                <strong>${escaparHTML(periodo.nombre || "No disponible")}</strong>
            </div>

            <div class="campo-detalle-estudiante">
                <small>Créditos</small>
                <strong>${asignatura.creditos ?? "No disponible"}</strong>
            </div>

            <div class="campo-detalle-estudiante">
                <small>ID de matrícula</small>
                <strong>${escaparHTML(item.matricula_id || "No disponible")}</strong>
            </div>

        </div>
    `;

    modalDetalleEstudianteDocente.show();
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

buscarEstudianteDocente.addEventListener("input", mostrarEstudiantesDocente);
filtroSeccionEstudiante.addEventListener("change", mostrarEstudiantesDocente);

cargarEstudiantesDocente();
