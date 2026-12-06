
let periodosDisponibles = [];
let seccionesDisponibles = [];
let seccionesSeleccionadas = [];

let periodoActual = null;
let matriculaAbierta = false;

document.addEventListener('DOMContentLoaded', () => {
    cargarPeriodos();

    document.getElementById('periodoSeleccionado')
        .addEventListener('change', seleccionarPeriodo);

    document.getElementById('contenedorSecciones')
        .addEventListener('change', seleccionarSeccion);

    document.getElementById('btnConfirmarMatricula')
        .addEventListener('click', confirmarMatricula);
});

async function cargarPeriodos() {
    const selector = document.getElementById('periodoSeleccionado');

    try {
        const respuesta = await obtenerDatos('/periodos');

        periodosDisponibles = respuesta.datos.filter(
            periodo => periodo.estado === 'activo'
        );

        selector.innerHTML = '<option value="">Selecciona un período</option>';

        periodosDisponibles.forEach(periodo => {
            const opcion = document.createElement('option');

            opcion.value = periodo._id;
            opcion.textContent = periodo.nombre;

            selector.appendChild(opcion);
        });

        if (periodosDisponibles.length === 0) {
            selector.innerHTML = '<option value="">No hay períodos activos</option>';
            mostrarMensaje('No existen períodos académicos activos.', 'warning');
        }

    } catch (error) {
        selector.innerHTML = '<option value="">Error al cargar períodos</option>';
        mostrarMensaje(error.message, 'danger');
    }
}

async function seleccionarPeriodo() {
    const periodoId = document.getElementById('periodoSeleccionado').value;

    seccionesSeleccionadas = [];
    seccionesDisponibles = [];
    periodoActual = periodosDisponibles.find(
        periodo => periodo._id === periodoId
    ) || null;

    actualizarResumen();
    mostrarMensaje('');

    const contenedor = document.getElementById('contenedorSecciones');

    if (!periodoActual) {
        contenedor.innerHTML = `
            <div class="col-12">
                <div class="mensaje-vacio">
                    <i class="bi bi-calendar2-week"></i>
                    <p>Selecciona un período para visualizar las secciones.</p>
                </div>
            </div>
        `;

        document.getElementById('informacionPeriodo').textContent =
            'Selecciona un período para consultar sus secciones.';

        actualizarEstadoConfirmacion();
        return;
    }

    matriculaAbierta = verificarFechaMatricula(periodoActual);

    mostrarInformacionPeriodo();

    contenedor.innerHTML = `
        <div class="col-12">
            <div class="mensaje-vacio">
                <i class="bi bi-hourglass-split"></i>
                <p>Cargando secciones disponibles...</p>
            </div>
        </div>
    `;

    try {
        const respuesta = await obtenerDatos(
            `/secciones/disponibles/${periodoActual._id}`
        );

        seccionesDisponibles = respuesta.datos;

        mostrarSecciones();
        actualizarResumen();
        actualizarEstadoConfirmacion();

    } catch (error) {
        contenedor.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger">
                    ${escaparHTML(error.message)}
                </div>
            </div>
        `;

        document.getElementById('contadorSecciones').textContent =
            '0 secciones';
    }
}

function verificarFechaMatricula(periodo) {
    const ahora = new Date();
    const inicio = new Date(periodo.inicio_matricula);
    const fin = new Date(periodo.fin_matricula);

    return ahora >= inicio && ahora <= fin;
}


function mostrarInformacionPeriodo() {
    const informacion = document.getElementById('informacionPeriodo');

    const opcionesFecha = {
        timeZone: 'UTC',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    };

    const inicio = new Date(periodoActual.inicio_matricula)
        .toLocaleDateString('es-HN', opcionesFecha);

    const fin = new Date(periodoActual.fin_matricula)
        .toLocaleDateString('es-HN', opcionesFecha);

    const creditos = periodoActual.creditos_maximos;

    informacion.innerHTML = `
        <p class="mb-1">
            <strong>Inicio de matrícula:</strong> ${inicio}
        </p>
        <p class="mb-1">
            <strong>Fin de matrícula:</strong> ${fin}
        </p>
        <p class="mb-1">
            <strong>Máximo de créditos:</strong> ${creditos}
        </p>
        ${
            matriculaAbierta
                ? '<div class="alert alert-success mt-3 mb-0">El período está dentro de las fechas de matrícula.</div>'
                : '<div class="alert alert-warning mt-3 mb-0">El período está fuera de las fechas de matrícula. Puedes consultar sus secciones, pero no confirmar la matrícula.</div>'
        }
    `;

    document.getElementById('creditosMaximos').textContent = creditos;
}


function mostrarSecciones() {
    const contenedor = document.getElementById('contenedorSecciones');

    document.getElementById('contadorSecciones').textContent =
        `${seccionesDisponibles.length} secciones`;

    if (seccionesDisponibles.length === 0) {
        contenedor.innerHTML = `
            <div class="col-12">
                <div class="mensaje-vacio">
                    <i class="bi bi-inbox"></i>
                    <p>No hay secciones disponibles para este período.</p>
                </div>
            </div>
        `;
        return;
    }

    contenedor.innerHTML = seccionesDisponibles.map(seccion => {
        const asignatura = seccion.asignatura_id;
        const docente = seccion.docente_id;

        const seleccionada = seccionesSeleccionadas.some(
            item => item._id === seccion._id
        );

        const horarios = seccion.horario.map(horario => `
            <p>
                <i class="bi bi-clock"></i>
                ${obtenerNombreDia(horario.dia)}
                ${escaparHTML(horario.hora_inicio)} - ${escaparHTML(horario.hora_fin)}
            </p>
        `).join('');

        return `
            <div class="col-md-6 col-xl-4">
                <div class="tarjeta-seccion ${seleccionada ? 'seleccionada' : ''}">

                    <h5>${escaparHTML(asignatura.nombre)}</h5>

                    <span class="codigo-asignatura">
                        ${escaparHTML(asignatura.codigo)} |
                        ${asignatura.creditos} créditos
                    </span>

                    <div class="datos-seccion">

                        <p>
                            <i class="bi bi-bookmark"></i>
                            Sección: ${escaparHTML(seccion.codigo_seccion)}
                        </p>

                        <p>
                            <i class="bi bi-person"></i>
                            ${escaparHTML(docente.nombre_completo)}
                        </p>

                        <p>
                            <i class="bi bi-geo-alt"></i>
                            ${escaparHTML(seccion.aula)}
                        </p>

                        ${horarios}

                        <p>
                            <i class="bi bi-people"></i>
                            ${seccion.matriculados} de ${seccion.cupo_maximo} matriculados
                        </p>

                        <span class="etiqueta-cupos">
                            ${seccion.cupos_disponibles} cupos disponibles
                        </span>

                    </div>

                    <label class="seleccion-seccion">
                        <input
                            type="checkbox"
                            value="${seccion._id}"
                            ${seleccionada ? 'checked' : ''}
                            ${seccion.cupos_disponibles <= 0 ? 'disabled' : ''}
                        >
                        Seleccionar sección
                    </label>

                </div>
            </div>
        `;
    }).join('');
}

function seleccionarSeccion(evento) {
    if (!evento.target.matches('input[type="checkbox"]')) {
        return;
    }

    const seccionId = evento.target.value;

    const seccion = seccionesDisponibles.find(
        item => item._id === seccionId
    );

    if (!seccion) {
        return;
    }

    if (evento.target.checked) {
        const asignaturaId = seccion.asignatura_id._id;

        const asignaturaRepetida = seccionesSeleccionadas.some(
            item => item.asignatura_id._id === asignaturaId
        );

        if (asignaturaRepetida) {
            evento.target.checked = false;
            mostrarMensaje(
                'No puedes seleccionar dos secciones de la misma asignatura.',
                'warning'
            );
            return;
        }

        const horarioCruzado = seccionesSeleccionadas.some(
            item => horariosSeCruzan(item.horario, seccion.horario)
        );

        if (horarioCruzado) {
            evento.target.checked = false;
            mostrarMensaje(
                'La sección seleccionada tiene un cruce de horario.',
                'warning'
            );
            return;
        }

        const creditosActuales = calcularCreditos();

        const creditosNuevos =
            creditosActuales + seccion.asignatura_id.creditos;

        if (creditosNuevos > periodoActual.creditos_maximos) {
            evento.target.checked = false;
            mostrarMensaje(
                `No puedes superar los ${periodoActual.creditos_maximos} créditos permitidos.`,
                'warning'
            );
            return;
        }

        seccionesSeleccionadas.push(seccion);

    } else {
        seccionesSeleccionadas = seccionesSeleccionadas.filter(
            item => item._id !== seccionId
        );
    }

    mostrarMensaje('');
    mostrarSecciones();
    actualizarResumen();
    actualizarEstadoConfirmacion();
}

function horariosSeCruzan(horario1, horario2) {
    return horario1.some(h1 =>
        horario2.some(h2 =>
            h1.dia === h2.dia &&
            h1.hora_inicio < h2.hora_fin &&
            h2.hora_inicio < h1.hora_fin
        )
    );
}

function calcularCreditos() {
    return seccionesSeleccionadas.reduce(
        (total, seccion) => total + seccion.asignatura_id.creditos,
        0
    );
}

function actualizarResumen() {
    document.getElementById('totalSecciones').textContent =
        seccionesSeleccionadas.length;

    document.getElementById('totalCreditos').textContent =
        calcularCreditos();

    document.getElementById('creditosMaximos').textContent =
        periodoActual ? periodoActual.creditos_maximos : 0;
}

function actualizarEstadoConfirmacion() {
    const boton = document.getElementById('btnConfirmarMatricula');

    boton.disabled = !(
        periodoActual &&
        matriculaAbierta &&
        seccionesSeleccionadas.length > 0
    );
}

async function confirmarMatricula() {
    if (!periodoActual || seccionesSeleccionadas.length === 0) {
        return;
    }

    const confirmar = window.confirm(
        '¿Estás seguro de que deseas confirmar tu matrícula?'
    );

    if (!confirmar) {
        return;
    }

    const boton = document.getElementById('btnConfirmarMatricula');

    boton.disabled = true;
    boton.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Procesando...';

    try {
        const datosMatricula = {
            periodo_id: periodoActual._id,
            secciones_ids: seccionesSeleccionadas.map(
                seccion => seccion._id
            )
        };

        const respuesta = await enviarDatos(
            '/matriculas/estudiante',
            datosMatricula
        );

        const matricula = respuesta.datos;

        document.getElementById('contenidoResultadoMatricula').innerHTML = `
            <div class="text-center">
                <i class="bi bi-check-circle-fill text-success" style="font-size: 55px;"></i>
                <h5 class="mt-3 text-success">¡Matrícula realizada correctamente!</h5>
                <p>Tu matrícula ha sido registrada.</p>
                <p><strong>Código:</strong> ${escaparHTML(matricula.codigo)}</p>
                <p><strong>ID:</strong> ${escaparHTML(matricula.id)}</p>
                <p><strong>Créditos:</strong> ${matricula.total_creditos}</p>
            </div>
        `;

        const modal = new bootstrap.Modal(
            document.getElementById('modalResultadoMatricula')
        );

        modal.show();

        seccionesSeleccionadas = [];

        await seleccionarPeriodo();

    } catch (error) {
        mostrarMensaje(error.message, 'danger');

    } finally {
        boton.innerHTML = '<i class="bi bi-check-circle"></i> Confirmar matrícula';
        actualizarEstadoConfirmacion();
    }
}

function obtenerNombreDia(dia) {
    const dias = {
        1: 'Lunes',
        2: 'Martes',
        3: 'Miércoles',
        4: 'Jueves',
        5: 'Viernes',
        6: 'Sábado',
        7: 'Domingo'
    };

    return dias[dia] || 'Día no definido';
}

function mostrarMensaje(mensaje, tipo = '') {
    const elemento = document.getElementById('mensajeGeneral');

    if (!mensaje) {
        elemento.className = 'alert d-none';
        elemento.textContent = '';
        return;
    }

    elemento.className = `alert alert-${tipo}`;
    elemento.textContent = mensaje;
}

function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caracter => {
        const caracteres = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };

        return caracteres[caracter];
    });
}
