let listaMovimientos = [];

const tablaMovimientos = document.getElementById("tablaMovimientos");
const buscarMovimiento = document.getElementById("buscarMovimiento");
const filtroAccionMovimiento = document.getElementById("filtroAccionMovimiento");
const filtroFechaMovimiento = document.getElementById("filtroFechaMovimiento");

const modalDetalleMovimiento = new bootstrap.Modal(
    document.getElementById("modalDetalleMovimiento")
);


async function cargarMovimientos() {

    try {

        const respuesta = await obtenerDatos("/movimientos-matricula");

        listaMovimientos = respuesta.datos || [];

        mostrarEstadisticasMovimientos();
        mostrarMovimientos(listaMovimientos);

    } catch (error) {

        console.error("Error al cargar movimientos:", error);

        tablaMovimientos.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger">
                    ${escaparHTML(error.message || "No se pudieron cargar los movimientos.")}
                </td>
            </tr>
        `;
    }
}


function mostrarEstadisticasMovimientos() {

    const total = listaMovimientos.length;

    const matricular = listaMovimientos.filter(
        movimiento => movimiento.accion === "MATRICULAR"
    ).length;

    const retirosCancelaciones = listaMovimientos.filter(
        movimiento =>
            movimiento.accion === "RETIRAR" ||
            movimiento.accion === "CANCELAR"
    ).length;

    document.getElementById("totalMovimientos").textContent = total;

    document.getElementById("totalMovimientosMatricular").textContent =
        matricular;

    document.getElementById("totalMovimientosRetiros").textContent =
        retirosCancelaciones;
}

function obtenerNombreAccion(accion) {

    const acciones = {
        MATRICULAR: "Matricular",
        RETIRAR: "Retirar",
        CANCELAR: "Cancelar"
    };

    return acciones[accion] || accion || "Sin acción";
}


function obtenerClaseAccion(accion) {

    const clases = {
        MATRICULAR: "estado-matricular",
        RETIRAR: "estado-retirar",
        CANCELAR: "estado-cancelar"
    };

    return clases[accion] || "";
}


function formatearFechaHora(fecha) {

    if (!fecha) return "—";

    const fechaMovimiento = new Date(fecha);

    if (Number.isNaN(fechaMovimiento.getTime())) {
        return "—";
    }

    return fechaMovimiento.toLocaleString("es-HN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}

function obtenerValorObjeto(objeto, campo) {

    if (!objeto) return "—";

    return objeto[campo] || "—";
}


function mostrarMovimientos(movimientos) {

    if (movimientos.length === 0) {

        tablaMovimientos.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    No hay movimientos registrados.
                </td>
            </tr>
        `;

        return;
    }

    tablaMovimientos.innerHTML = movimientos.map(movimiento => {

        const matricula = obtenerValorObjeto(
            movimiento.matricula_id,
            "id"
        );

        const estudiante = obtenerValorObjeto(
            movimiento.estudiante_id,
            "nombre_completo"
        );

        const seccion = obtenerValorObjeto(
            movimiento.seccion_id,
            "codigo_seccion"
        );

        const usuarioRealizador = obtenerValorObjeto(
            movimiento.realizado_por?.usuario_id,
            "nombre_completo"
        );

        return `
            <tr>

                <td>${escaparHTML(movimiento.id)}</td>

                <td>${escaparHTML(matricula)}</td>

                <td>${escaparHTML(estudiante)}</td>

                <td>${escaparHTML(seccion)}</td>

                <td>
                    <span class="estado-movimiento ${obtenerClaseAccion(movimiento.accion)}">
                        ${escaparHTML(obtenerNombreAccion(movimiento.accion))}
                    </span>
                </td>

                <td>${escaparHTML(usuarioRealizador)}</td>

                <td>${formatearFechaHora(movimiento.creado_en)}</td>

                <td class="text-nowrap">

                    <button
                        class="btn btn-sm btn-outline-primary"
                        onclick="consultarMovimiento('${escaparAtributo(movimiento.id)}')"
                        title="Consultar movimiento">

                        <i class="bi bi-eye"></i>

                    </button>

                </td>

            </tr>
        `;

    }).join("");
}


async function consultarMovimiento(id) {

    try {

        const respuesta = await obtenerDatos(
            `/movimientos-matricula/${encodeURIComponent(id)}`
        );

        const movimiento = respuesta.datos;

        if (!movimiento) {

            alert("No se encontró el movimiento.");

            return;
        }

        mostrarDetalleMovimiento(movimiento);

        modalDetalleMovimiento.show();

    } catch (error) {

        console.error("Error al consultar movimiento:", error);

        alert(error.message || "No se pudo consultar el movimiento.");
    }
}


function mostrarDetalleMovimiento(movimiento) {

    const contenido = document.getElementById(
        "contenidoDetalleMovimiento"
    );

    const matricula = movimiento.matricula_id;
    const estudiante = movimiento.estudiante_id;
    const seccion = movimiento.seccion_id;
    const realizador = movimiento.realizado_por?.usuario_id;

    const motivo = movimiento.motivo || "No aplica";

    contenido.innerHTML = `

        <div class="detalle-movimiento">

            <div class="campo-detalle-movimiento">
                <h6>ID del movimiento</h6>
                <p>${escaparHTML(movimiento.id)}</p>
            </div>

            <div class="campo-detalle-movimiento">
                <h6>Acción realizada</h6>
                <p>
                    <span class="estado-movimiento ${obtenerClaseAccion(movimiento.accion)}">
                        ${escaparHTML(obtenerNombreAccion(movimiento.accion))}
                    </span>
                </p>
            </div>

            <div class="campo-detalle-movimiento">
                <h6>ID de matrícula</h6>
                <p>${escaparHTML(obtenerValorObjeto(matricula, "id"))}</p>
            </div>

            <div class="campo-detalle-movimiento">
                <h6>Código de matrícula</h6>
                <p>${escaparHTML(obtenerValorObjeto(matricula, "codigo"))}</p>
            </div>

            <div class="campo-detalle-movimiento">
                <h6>Estudiante</h6>
                <p>${escaparHTML(obtenerValorObjeto(estudiante, "nombre_completo"))}</p>
            </div>

            <div class="campo-detalle-movimiento">
                <h6>Identificador del estudiante</h6>
                <p>${escaparHTML(obtenerValorObjeto(estudiante, "id"))}</p>
            </div>

            <div class="campo-detalle-movimiento">
                <h6>Número de cuenta</h6>
                <p>${escaparHTML(obtenerValorObjeto(estudiante, "numero_cuenta"))}</p>
            </div>

            <div class="campo-detalle-movimiento">
                <h6>Sección afectada</h6>
                <p>${escaparHTML(obtenerValorObjeto(seccion, "codigo_seccion"))}</p>
            </div>

            <div class="campo-detalle-movimiento">
                <h6>Usuario que realizó el movimiento</h6>
                <p>${escaparHTML(obtenerValorObjeto(realizador, "nombre_completo"))}</p>
            </div>

            <div class="campo-detalle-movimiento">
                <h6>Rol del usuario</h6>
                <p>${escaparHTML(movimiento.realizado_por?.rol || "—")}</p>
            </div>

            <div class="campo-detalle-movimiento">
                <h6>Estado de la matrícula</h6>
                <p>${escaparHTML(obtenerValorObjeto(matricula, "estado"))}</p>
            </div>

            <div class="campo-detalle-movimiento">
                <h6>Fecha y hora</h6>
                <p>${formatearFechaHora(movimiento.creado_en)}</p>
            </div>

            <div class="campo-detalle-movimiento motivo-movimiento">
                <h6>Motivo del movimiento</h6>
                <p>${escaparHTML(motivo)}</p>
            </div>

        </div>

    `;
}


function escaparHTML(texto) {

    return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}


function escaparAtributo(texto) {

    return escaparHTML(texto);
}

function filtrarMovimientos() {

    const texto = buscarMovimiento.value.toLowerCase().trim();

    const accion = filtroAccionMovimiento.value;

    const fecha = filtroFechaMovimiento.value;

    const movimientosFiltrados = listaMovimientos.filter(movimiento => {

        const matricula = movimiento.matricula_id?.id || "";

        const estudiante = movimiento.estudiante_id?.nombre_completo || "";

        const idMovimiento = movimiento.id || "";

        const numeroCuenta = movimiento.estudiante_id?.numero_cuenta || "";

        const coincideTexto =
            idMovimiento.toLowerCase().includes(texto) ||
            matricula.toLowerCase().includes(texto) ||
            estudiante.toLowerCase().includes(texto) ||
            numeroCuenta.toLowerCase().includes(texto);

        const coincideAccion =
            accion === "" || movimiento.accion === accion;

        const fechaMovimiento = movimiento.creado_en
            ? new Date(movimiento.creado_en).toISOString().split("T")[0]
            : "";

        const coincideFecha =
            fecha === "" || fechaMovimiento === fecha;

        return coincideTexto && coincideAccion && coincideFecha;

    });

    mostrarMovimientos(movimientosFiltrados);
}


buscarMovimiento.addEventListener("input", filtrarMovimientos);

filtroAccionMovimiento.addEventListener("change", filtrarMovimientos);

filtroFechaMovimiento.addEventListener("change", filtrarMovimientos);

cargarMovimientos();
