
let matriculasEstudiante = [];

document.addEventListener('DOMContentLoaded', () => {
    cargarHistorial();

    document.getElementById('btnActualizarHistorial')
        .addEventListener('click', cargarHistorial);

    document.getElementById('tablaHistorial')
        .addEventListener('click', mostrarDetalleMatricula);
});

async function cargarHistorial() {
    const tabla = document.getElementById('tablaHistorial');

    tabla.innerHTML = `
        <tr>
            <td colspan="7" class="text-center py-4">
                Cargando historial académico...
            </td>
        </tr>
    `;

    try {
        const respuesta = await obtenerDatos('/matriculas/estudiante/mis-matriculas');

        matriculasEstudiante = respuesta.datos || [];

        mostrarEstadisticas();
        mostrarMatriculas();

    } catch (error) {
        tabla.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger py-4">
                    ${escaparHTML(error.message)}
                </td>
            </tr>
        `;

        mostrarMensajeHistorial(error.message, 'danger');
    }
}

function mostrarEstadisticas() {
    const totalAsignaturas = matriculasEstudiante.reduce(
        (total, matricula) => total + (matricula.detalle?.length || 0),
        0
    );

    const totalCreditos = matriculasEstudiante.reduce(
        (total, matricula) => total + (matricula.total_creditos || 0),
        0
    );

    document.getElementById('totalMatriculas').textContent =
        matriculasEstudiante.length;

    document.getElementById('totalAsignaturas').textContent =
        totalAsignaturas;

    document.getElementById('totalCreditos').textContent =
        totalCreditos;
}

function mostrarMatriculas() {
    const tabla = document.getElementById('tablaHistorial');

    if (matriculasEstudiante.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-5">
                    <i class="bi bi-journal-x fs-2 text-secondary"></i>
                    <p class="mt-2 mb-0">Todavía no tienes matrículas registradas.</p>
                </td>
            </tr>
        `;
        return;
    }

    tabla.innerHTML = matriculasEstudiante.map((matricula, indice) => {
        const periodo = matricula.periodo_id?.nombre || 'Período no disponible';

        const fecha = matricula.confirmada_en
            ? new Date(matricula.confirmada_en).toLocaleDateString(
                'es-HN',
                { timeZone: 'UTC' }
            )
            : 'No disponible';

        const estado = obtenerEstadoMatricula(matricula.estado);

        return `
            <tr>
                <td>${escaparHTML(matricula.codigo)}</td>
                <td>${escaparHTML(periodo)}</td>
                <td>${fecha}</td>
                <td>${matricula.detalle?.length || 0}</td>
                <td>${matricula.total_creditos || 0}</td>
                <td>
                    <span class="estado-matricula ${estado.clase}">
                        ${estado.texto}
                    </span>
                </td>
                <td>
                    <button class="btn-detalle-historial"
                        data-indice="${indice}"
                        title="Ver detalle">
                        <i class="bi bi-eye"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function mostrarDetalleMatricula(evento) {
    const boton = evento.target.closest('[data-indice]');

    if (!boton) {
        return;
    }

    const matricula = matriculasEstudiante[Number(boton.dataset.indice)];

    if (!matricula) {
        return;
    }

    const periodo = matricula.periodo_id?.nombre || 'No disponible';

    const detalles = (matricula.detalle || []).map(detalle => {
        const estado = detalle.estado === 'retirada'
            ? '<span class="estado-matricula estado-parcial">Retirada</span>'
            : '<span class="estado-matricula estado-confirmada">Activa</span>';

        const horarios = (detalle.horario || []).map(horario => `
            <p>
                <i class="bi bi-clock"></i>
                ${obtenerNombreDia(horario.dia)}
                ${escaparHTML(horario.hora_inicio)} - ${escaparHTML(horario.hora_fin)}
            </p>
        `).join('');

        return `
            <div class="detalle-matricula">
                <h6>${escaparHTML(detalle.nombre_asignatura)}</h6>

                <p><strong>Código:</strong> ${escaparHTML(detalle.codigo_asignatura)}</p>
                <p><strong>Sección:</strong> ${escaparHTML(detalle.codigo_seccion)}</p>
                <p><strong>Docente:</strong> ${escaparHTML(detalle.docente)}</p>
                <p><strong>Aula:</strong> ${escaparHTML(detalle.aula)}</p>
                <p><strong>Créditos:</strong> ${detalle.creditos}</p>
                <p><strong>Estado:</strong> ${estado}</p>

                ${horarios}
            </div>
        `;
    }).join('');

    document.getElementById('contenidoDetalleHistorial').innerHTML = `
        <div class="mb-4">
            <p><strong>Código de matrícula:</strong> ${escaparHTML(matricula.codigo)}</p>
            <p><strong>Período:</strong> ${escaparHTML(periodo)}</p>
            <p><strong>Créditos actuales:</strong> ${matricula.total_creditos}</p>
        </div>

        <h6 class="text-success fw-bold mb-3">Asignaturas de la matrícula</h6>

        ${detalles || '<p>No hay asignaturas registradas.</p>'}
    `;

    const modal = new bootstrap.Modal(
        document.getElementById('modalDetalleHistorial')
    );

    modal.show();
}

function obtenerEstadoMatricula(estado) {
    const estados = {
        confirmada: {
            texto: 'Confirmada',
            clase: 'estado-confirmada'
        },
        parcialmente_retirada: {
            texto: 'Parcialmente retirada',
            clase: 'estado-parcial'
        },
        cancelada: {
            texto: 'Cancelada',
            clase: 'estado-cancelada'
        }
    };

    return estados[estado] || {
        texto: estado || 'Desconocido',
        clase: 'estado-cancelada'
    };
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

function mostrarMensajeHistorial(mensaje, tipo) {
    const elemento = document.getElementById('mensajeHistorial');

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
