let listaPeriodos = [];
let periodoEditando = null;

const modalPeriodo = new bootstrap.Modal(
    document.getElementById("modalPeriodo")
);

const formularioPeriodo = document.getElementById("formularioPeriodo");

const tablaPeriodos = document.getElementById("tablaPeriodos");

const buscarPeriodo = document.getElementById("buscarPeriodo");

const filtroEstadoPeriodo = document.getElementById("filtroEstadoPeriodo");

async function cargarPeriodos() {
    try {
        const respuesta = await obtenerDatos("/periodos");

        listaPeriodos = respuesta.datos || [];

        mostrarEstadisticasPeriodos();
        mostrarPeriodos(listaPeriodos);

    } catch (error) {
        console.error("Error al cargar períodos:", error);

        tablaPeriodos.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-danger">
                    No se pudieron cargar los períodos.
                </td>
            </tr>
        `;
    }
}


function mostrarEstadisticasPeriodos() {
    const total = listaPeriodos.length;

    const activos = listaPeriodos.filter(
        periodo => periodo.estado === "activo"
    ).length;

    const inactivos = listaPeriodos.filter(
        periodo => periodo.estado === "inactivo"
    ).length;

    document.getElementById("totalPeriodos").textContent = total;
    document.getElementById("periodosActivos").textContent = activos;
    document.getElementById("periodosInactivos").textContent = inactivos;
}

function mostrarPeriodos(periodos) {

    if (periodos.length === 0) {
        tablaPeriodos.innerHTML = `
            <tr>
                <td colspan="9" class="text-center">
                    No hay períodos registrados.
                </td>
            </tr>
        `;
        return;
    }

    tablaPeriodos.innerHTML = periodos.map(periodo => {

        const estado = periodo.estado === "activo"
            ? `<span class="estado-periodo estado-activo">Activo</span>`
            : `<span class="estado-periodo estado-inactivo">Inactivo</span>`;

        return `
            <tr>
                <td>${escaparHTML(periodo.id)}</td>
                <td>${escaparHTML(periodo.nombre)}</td>
                <td>${formatearFecha(periodo.fecha_inicio)}</td>
                <td>${formatearFecha(periodo.inicio_matricula)}</td>
                <td>${formatearFecha(periodo.fin_matricula)}</td>
                <td>${formatearFecha(periodo.fecha_limite_retiro)}</td>
                <td>${periodo.creditos_maximos}</td>
                <td>${estado}</td>

                <td class="text-nowrap">

                    <button
                        class="btn btn-sm btn-outline-primary"
                        onclick="consultarPeriodo('${escaparAtributo(periodo.id)}')"
                        title="Consultar período">
                        <i class="bi bi-eye"></i>
                    </button>

                    <button
                        class="btn btn-sm btn-outline-warning"
                        onclick="editarPeriodo('${escaparAtributo(periodo.id)}')"
                        title="Editar período">
                        <i class="bi bi-pencil-square"></i>
                    </button>

                    <button
                        class="btn btn-sm ${periodo.estado === "activo" ? "btn-outline-danger" : "btn-outline-success"}"
                        onclick="cambiarEstadoPeriodo('${escaparAtributo(periodo.id)}')"
                        title="${periodo.estado === "activo" ? "Desactivar período" : "Reactivar período"}">
                        <i class="bi ${periodo.estado === "activo" ? "bi-trash" : "bi-arrow-counterclockwise"}"></i>
                    </button>

                </td>
            </tr>
        `;

    }).join("");
}

function formatearFecha(fecha) {

    if (!fecha) return "—";

    const fechaISO = new Date(fecha).toISOString().split("T")[0];
    const [anio, mes, dia] = fechaISO.split("-");

    return `${dia}/${mes}/${anio}`;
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

document.getElementById("btnNuevoPeriodo").addEventListener("click", () => {

    periodoEditando = null;

    formularioPeriodo.reset();

    document.getElementById("idPeriodo").disabled = false;

    document.getElementById("tituloModalPeriodo").textContent = "Registrar período";

    document.getElementById("btnGuardarPeriodo").innerHTML = `
        <i class="bi bi-save me-2"></i>
        Guardar período
    `;

    document.getElementById("mensajeErrorPeriodo").textContent = "";

    modalPeriodo.show();
});


formularioPeriodo.addEventListener("submit", async (event) => {

    event.preventDefault();

    const datosPeriodo = {
        id: document.getElementById("idPeriodo").value.trim(),
        nombre: document.getElementById("nombrePeriodo").value.trim(),
        fecha_inicio: document.getElementById("fechaInicioPeriodo").value,
        inicio_matricula: document.getElementById("inicioMatricula").value,
        fin_matricula: document.getElementById("finMatricula").value,
        fecha_limite_retiro: document.getElementById("fechaLimiteRetiro").value,
        creditos_maximos: Number(document.getElementById("creditosMaximos").value),
        estado: document.getElementById("estadoPeriodo").value
    };

    const mensajeError = document.getElementById("mensajeErrorPeriodo");

    try {

        if (periodoEditando) {

            await actualizarDatos(
                `/periodos/${encodeURIComponent(periodoEditando)}`,
                datosPeriodo
            );

            alert("Período actualizado correctamente.");

        } else {

            await enviarDatos("/periodos", datosPeriodo);

            alert("Período registrado correctamente.");
        }

        modalPeriodo.hide();

        formularioPeriodo.reset();

        await cargarPeriodos();

    } catch (error) {

        console.error("Error al guardar período:", error);

        mensajeError.textContent = error.message || "No se pudo guardar el período.";
    }

});


async function editarPeriodo(id) {

    try {

        const respuesta = await obtenerDatos(
            `/periodos/${encodeURIComponent(id)}`
        );

        const periodo = respuesta.datos;

        if (!periodo) {
            alert("No se encontró el período.");
            return;
        }

        periodoEditando = periodo.id;

        formularioPeriodo.reset();

        document.getElementById("idPeriodo").value = periodo.id;
        document.getElementById("idPeriodo").disabled = true;

        document.getElementById("nombrePeriodo").value = periodo.nombre;

        document.getElementById("fechaInicioPeriodo").value =
            convertirFechaInput(periodo.fecha_inicio);

        document.getElementById("inicioMatricula").value =
            convertirFechaInput(periodo.inicio_matricula);

        document.getElementById("finMatricula").value =
            convertirFechaInput(periodo.fin_matricula);

        document.getElementById("fechaLimiteRetiro").value =
            convertirFechaInput(periodo.fecha_limite_retiro);

        document.getElementById("creditosMaximos").value =
            periodo.creditos_maximos;

        document.getElementById("estadoPeriodo").value = periodo.estado;

        document.getElementById("tituloModalPeriodo").textContent = "Editar período";

        document.getElementById("btnGuardarPeriodo").innerHTML = `
            <i class="bi bi-save me-2"></i>
            Actualizar período
        `;

        document.getElementById("mensajeErrorPeriodo").textContent = "";

        modalPeriodo.show();

    } catch (error) {

        console.error("Error al consultar período:", error);

        alert(error.message || "No se pudo cargar el período.");
    }
}


function convertirFechaInput(fecha) {

    if (!fecha) return "";

    return new Date(fecha).toISOString().split("T")[0];
}


async function consultarPeriodo(id) {

    try {

        const respuesta = await obtenerDatos(
            `/periodos/${encodeURIComponent(id)}`
        );

        const periodo = respuesta.datos;

        if (!periodo) {
            alert("No se encontró el período.");
            return;
        }

        alert(
            `INFORMACIÓN DEL PERÍODO\n\n` +
            `ID: ${periodo.id}\n` +
            `Nombre: ${periodo.nombre}\n` +
            `Fecha de inicio: ${formatearFecha(periodo.fecha_inicio)}\n` +
            `Inicio de matrícula: ${formatearFecha(periodo.inicio_matricula)}\n` +
            `Fin de matrícula: ${formatearFecha(periodo.fin_matricula)}\n` +
            `Fecha límite de retiro: ${formatearFecha(periodo.fecha_limite_retiro)}\n` +
            `Créditos máximos: ${periodo.creditos_maximos}\n` +
            `Estado: ${periodo.estado}`
        );

    } catch (error) {

        console.error("Error al consultar período:", error);

        alert(error.message || "No se pudo consultar el período.");
    }
}


async function cambiarEstadoPeriodo(id) {

    const periodo = listaPeriodos.find(
        periodo => periodo.id === id
    );

    if (!periodo) return;

    if (periodo.estado === "activo") {

        const confirmar = confirm(
            `¿Estás seguro de desactivar el período ${periodo.nombre}?`
        );

        if (!confirmar) return;

        try {

            await eliminarDatos(
                `/periodos/${encodeURIComponent(id)}`
            );

            alert("Período desactivado correctamente.");

            await cargarPeriodos();

        } catch (error) {

            console.error("Error al desactivar período:", error);

            alert(error.message || "No se pudo desactivar el período.");
        }

    } else {

        const confirmar = confirm(
            `¿Deseas reactivar el período ${periodo.nombre}?`
        );

        if (!confirmar) return;

        try {

            await actualizarDatos(
                `/periodos/${encodeURIComponent(id)}`,
                { estado: "activo" }
            );

            alert("Período reactivado correctamente.");

            await cargarPeriodos();

        } catch (error) {

            console.error("Error al reactivar período:", error);

            alert(error.message || "No se pudo reactivar el período.");
        }
    }
}


function filtrarPeriodos() {

    const texto = buscarPeriodo.value.toLowerCase().trim();

    const estado = filtroEstadoPeriodo.value;

    const periodosFiltrados = listaPeriodos.filter(periodo => {

        const coincideTexto =
            periodo.id.toLowerCase().includes(texto) ||
            periodo.nombre.toLowerCase().includes(texto);

        const coincideEstado =
            estado === "" || periodo.estado === estado;

        return coincideTexto && coincideEstado;
    });

    mostrarPeriodos(periodosFiltrados);
}

buscarPeriodo.addEventListener("input", filtrarPeriodos);

filtroEstadoPeriodo.addEventListener("change", filtrarPeriodos);


cargarPeriodos();
