
document.addEventListener('DOMContentLoaded', () => {
    cargarPerfilEstudiante();
});

async function cargarPerfilEstudiante() {

    try {
        const respuesta = await obtenerDatos('/usuarios/mi-perfil');

        const estudiante = respuesta.datos;

        mostrarPerfilEstudiante(estudiante);

    } catch (error) {
        mostrarMensajePerfil(error.message, 'danger');
    }
}

function mostrarPerfilEstudiante(estudiante) {

    document.getElementById('nombrePerfil').textContent =
        estudiante.nombre_completo || '--';

    document.getElementById('cuentaPerfil').textContent =
        `Número de cuenta: ${estudiante.numero_cuenta || '--'}`;

    document.getElementById('nombreCompleto').textContent =
        estudiante.nombre_completo || '--';

    document.getElementById('identidadPerfil').textContent =
        estudiante.numero_identidad || '--';

    document.getElementById('fechaNacimiento').textContent =
        formatearFechaPerfil(estudiante.fecha_nacimiento);

    document.getElementById('correoPerfil').textContent =
        estudiante.correo || '--';

    document.getElementById('numeroCuenta').textContent =
        estudiante.numero_cuenta || '--';

    document.getElementById('codigoCarrera').textContent =
        estudiante.carrera_id?.id || '--';

    document.getElementById('nombreCarrera').textContent =
        estudiante.carrera_id?.nombre || '--';

    document.getElementById('rolPerfil').textContent =
        estudiante.rol === 'estudiante' ? 'Estudiante' : estudiante.rol;

    const estado = document.getElementById('estadoPerfil');

    estado.textContent =
        estudiante.estado === 'activo' ? 'Cuenta activa' : 'Cuenta inactiva';

    if (estudiante.estado !== 'activo') {
        estado.classList.add('inactivo');
    }
}

function formatearFechaPerfil(fecha) {

    if (!fecha) {
        return '--';
    }

    return new Date(fecha).toLocaleDateString('es-HN', {
        timeZone: 'UTC',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function mostrarMensajePerfil(mensaje, tipo) {

    const elemento = document.getElementById('mensajePerfil');

    elemento.className = `alert alert-${tipo}`;
    elemento.textContent = mensaje;
}
