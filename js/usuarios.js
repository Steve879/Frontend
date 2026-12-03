console.log("Módulo de gestión de usuarios iniciado correctamente");

let listaUsuarios = [];

async function cargarUsuarios() {
    try {
        const respuesta = await obtenerDatos("/usuarios");
        listaUsuarios = respuesta.datos;
        actualizarEstadisticas();
        buscarUsuarios();
    } catch (error) {
        console.error("Error al cargar los usuarios:", error);
        document.getElementById("tablaUsuarios").innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger">
                    No se pudieron cargar los usuarios.
                </td>
            </tr>
        `;
    }
}

function actualizarEstadisticas() {
    const total = listaUsuarios.length;

    const estudiantes = listaUsuarios.filter(
        usuario => usuario.rol === "estudiante"
    ).length;

    const docentes = listaUsuarios.filter(
        usuario => usuario.rol === "docente"
    ).length;

    document.getElementById("totalUsuarios").textContent = total;
    document.getElementById("totalEstudiantes").textContent = estudiantes;
    document.getElementById("totalDocentes").textContent = docentes;
}

function mostrarUsuarios(usuarios) {
    const tabla = document.getElementById("tablaUsuarios");
    tabla.innerHTML = "";

    if (usuarios.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    No se encontraron usuarios.
                </td>
            </tr>
        `;
        return;
    }

    usuarios.forEach(usuario => {
        const fila = document.createElement("tr");
        const estado = usuario.estado || "Sin estado";
        const claseEstado = estado.toLowerCase() === "activo"
            ? "bg-success"
            : "bg-secondary";

        fila.innerHTML = `
            <td>${escaparHTML(usuario.id)}</td>
            <td>${escaparHTML(usuario.nombre_completo)}</td>
            <td>${escaparHTML(usuario.correo)}</td>
            <td>${escaparHTML(usuario.rol)}</td>
            <td>
                <span class="badge ${claseEstado}">
                    ${escaparHTML(estado)}
                </span>
            </td>
            <td>
                <button type="button" class="btn btn-sm btn-outline-primary btn-editar-usuario"
                    data-id="${escaparHTML(usuario.id)}" title="Editar usuario">
                    <i class="bi bi-pencil-square"></i>
                </button>
                ${estado.toLowerCase() === "activo" ? `
                    <button type="button" class="btn btn-sm btn-outline-danger btn-desactivar-usuario"
                        data-id="${escaparHTML(usuario.id)}" title="Desactivar usuario">
                        <i class="bi bi-person-x"></i>
                    </button>
                ` : `
                    <span class="text-muted small ms-1">Desactivado</span>
                `}
            </td>
        `;

        tabla.appendChild(fila);
    });
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => {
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

function buscarUsuarios() {
    const busqueda = document.getElementById("buscarUsuario")
        .value.toLowerCase().trim();

    const rol = document.getElementById("filtroRol").value;
    const estado = document.getElementById("filtroEstado").value;

    const usuariosFiltrados = listaUsuarios.filter(usuario => {
        const coincideBusqueda =
            (usuario.id || "").toLowerCase().includes(busqueda) ||
            (usuario.nombre_completo || "").toLowerCase().includes(busqueda) ||
            (usuario.correo || "").toLowerCase().includes(busqueda) ||
            (usuario.numero_cuenta || "").toLowerCase().includes(busqueda);

        const coincideRol = rol === "" || usuario.rol === rol;
        const coincideEstado = estado === "" || usuario.estado === estado;

        return coincideBusqueda && coincideRol && coincideEstado;
    });

    mostrarUsuarios(usuariosFiltrados);
}

function mostrarCamposPorRol() {
    const rol = document.getElementById("rolUsuario").value;
    const contenedor = document.getElementById("camposEspecificosUsuario");
    contenedor.innerHTML = "";

    if (rol === "estudiante") {
        contenedor.innerHTML = `
            <h6 class="titulo-formulario mb-3">Datos del estudiante</h6>
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label" for="identidadUsuario">Número de identidad</label>
                    <input type="text" class="form-control" id="identidadUsuario" required>
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="cuentaUsuario">Número de cuenta</label>
                    <input type="text" class="form-control" id="cuentaUsuario" required>
                </div>
                <div class="col-md-12">
                    <label class="form-label" for="carreraUsuario">Carrera</label>
                    <select class="form-select" id="carreraUsuario" required>
                        <option value="">Seleccionar carrera</option>
                    </select>
                </div>
            </div>
        `;
        cargarCarrerasUsuario();
    } else if (rol === "docente") {
        contenedor.innerHTML = `
            <h6 class="titulo-formulario mb-3">Datos del docente</h6>
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label" for="identidadUsuario">Número de identidad</label>
                    <input type="text" class="form-control" id="identidadUsuario" required>
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="empleadoUsuario">Número de empleado</label>
                    <input type="text" class="form-control" id="empleadoUsuario" required>
                </div>
            </div>
        `;
    } else if (rol === "administrador") {
        contenedor.innerHTML = `
            <h6 class="titulo-formulario mb-3">Datos del administrador</h6>
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label" for="empleadoUsuario">Número de empleado</label>
                    <input type="text" class="form-control" id="empleadoUsuario" required>
                </div>
            </div>
        `;
    }
}

async function cargarCarrerasUsuario() {
    const campoCarrera = document.getElementById("carreraUsuario");

    try {
        campoCarrera.innerHTML = `<option value="">Cargando carreras...</option>`;
        const respuesta = await obtenerDatos("/carreras");
        const carreras = respuesta.datos;

        campoCarrera.innerHTML = `<option value="">Seleccionar carrera</option>`;

        carreras.forEach(function (carrera) {
            if (carrera.estado === "inactivo") {
                return;
            }

            const opcion = document.createElement("option");
            opcion.value = carrera._id;
            opcion.textContent = carrera.nombre;
            campoCarrera.appendChild(opcion);
        });

        if (campoCarrera.options.length === 1) {
            campoCarrera.innerHTML = `<option value="">No hay carreras disponibles</option>`;
        }
    } catch (error) {
        console.error("Error al cargar carreras:", error);
        campoCarrera.innerHTML = `<option value="">No se pudieron cargar las carreras</option>`;
    }
}

function mostrarErrorUsuario(mensaje) {
    const mensajeError = document.getElementById("mensajeErrorUsuario");
    mensajeError.textContent = mensaje;
    mensajeError.classList.remove("d-none");
}

async function registrarUsuario(evento) {
    evento.preventDefault();

    const formulario = document.getElementById("formularioUsuario");
    const mensajeError = document.getElementById("mensajeErrorUsuario");
    const botonRegistrar = formulario.querySelector('button[type="submit"]');
    mensajeError.classList.add("d-none");

    const rol = document.getElementById("rolUsuario").value;
    const id = document.getElementById("idUsuario").value.trim().toUpperCase();
    const nombre = document.getElementById("nombreUsuario").value.trim();
    const fechaNacimiento = document.getElementById("fechaNacimientoUsuario").value;
    const correo = document.getElementById("correoUsuario").value.trim().toLowerCase();
    const contrasena = document.getElementById("contrasenaUsuario").value;

    if (!rol) {
        mostrarErrorUsuario("Debes seleccionar un tipo de usuario.");
        return;
    }

    if (nombre.length < 3) {
        mostrarErrorUsuario("El nombre debe tener al menos 3 caracteres.");
        return;
    }

    if (rol === "estudiante" && !correo.endsWith("@unah.hn")) {
        mostrarErrorUsuario("El correo del estudiante debe terminar en @unah.hn.");
        return;
    }

    if (rol !== "estudiante" && !correo.endsWith("@unah.edu.hn")) {
        mostrarErrorUsuario("El correo debe terminar en @unah.edu.hn.");
        return;
    }

    if (contrasena.length < 8) {
        mostrarErrorUsuario("La contraseña debe tener al menos 8 caracteres.");
        return;
    }

    if (!fechaNacimiento || fechaNacimiento > new Date().toISOString().split("T")[0]) {
        mostrarErrorUsuario("La fecha de nacimiento no es válida.");
        return;
    }

    const datosUsuario = {
        id: id,
        nombre_completo: nombre,
        fecha_nacimiento: fechaNacimiento,
        correo: correo,
        contrasena: contrasena,
        rol: rol
    };

    if (rol === "estudiante") {
        const identidad = document.getElementById("identidadUsuario").value.trim();
        const numeroCuenta = document.getElementById("cuentaUsuario").value.trim();
        const carrera = document.getElementById("carreraUsuario").value;

        if (!identidad || !numeroCuenta || !carrera) {
            mostrarErrorUsuario("Debes completar todos los datos del estudiante.");
            return;
        }

        datosUsuario.numero_identidad = identidad;
        datosUsuario.numero_cuenta = numeroCuenta;
        datosUsuario.carrera_id = carrera;
    } else if (rol === "docente") {
        const identidad = document.getElementById("identidadUsuario").value.trim();
        const numeroEmpleado = document.getElementById("empleadoUsuario").value.trim();

        if (!identidad || !numeroEmpleado) {
            mostrarErrorUsuario("Debes completar los datos del docente.");
            return;
        }

        datosUsuario.numero_identidad = identidad;
        datosUsuario.numero_empleado = numeroEmpleado;
    } else if (rol === "administrador") {
        const numeroEmpleado = document.getElementById("empleadoUsuario").value.trim();

        if (!numeroEmpleado) {
            mostrarErrorUsuario("Debes ingresar el número de empleado.");
            return;
        }

        datosUsuario.numero_empleado = numeroEmpleado;
    }

    try {
        botonRegistrar.disabled = true;
        botonRegistrar.textContent = "Registrando...";

        const respuesta = await enviarDatos("/usuarios", datosUsuario);
        alert(respuesta.mensaje || "Usuario registrado correctamente.");

        formulario.reset();
        document.getElementById("camposEspecificosUsuario").innerHTML = "";
        mensajeError.classList.add("d-none");

        const elementoModal = document.getElementById("modalUsuario");
        bootstrap.Modal.getInstance(elementoModal).hide();

        await cargarUsuarios();
    } catch (error) {
        console.error("Error al registrar usuario:", error);
        mostrarErrorUsuario(error.message || "No fue posible registrar el usuario.");
    } finally {
        botonRegistrar.disabled = false;
        botonRegistrar.innerHTML = `<i class="bi bi-person-plus"></i> Guardar usuario`;
    }
}

function mostrarCamposEdicion(usuario) {
    const contenedor = document.getElementById("camposEspecificosEditarUsuario");
    contenedor.innerHTML = "";

    if (usuario.rol === "estudiante") {
        contenedor.innerHTML = `
            <h6 class="titulo-formulario mb-3">Datos del estudiante</h6>
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label" for="identidadEditarUsuario">Número de identidad</label>
                    <input type="text" class="form-control" id="identidadEditarUsuario" required>
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="cuentaEditarUsuario">Número de cuenta</label>
                    <input type="text" class="form-control" id="cuentaEditarUsuario" required>
                </div>
                <div class="col-md-12">
                    <label class="form-label" for="carreraEditarUsuario">Carrera</label>
                    <select class="form-select" id="carreraEditarUsuario" required>
                        <option value="">Cargando carreras...</option>
                    </select>
                </div>
            </div>
        `;

        cargarCarrerasEdicion(usuario.carrera_id);
    } else if (usuario.rol === "docente") {
        contenedor.innerHTML = `
            <h6 class="titulo-formulario mb-3">Datos del docente</h6>
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label" for="identidadEditarUsuario">Número de identidad</label>
                    <input type="text" class="form-control" id="identidadEditarUsuario" required>
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="empleadoEditarUsuario">Número de empleado</label>
                    <input type="text" class="form-control" id="empleadoEditarUsuario" required>
                </div>
            </div>
        `;
        document.getElementById("identidadEditarUsuario").value = usuario.numero_identidad || "";
        document.getElementById("empleadoEditarUsuario").value = usuario.numero_empleado || "";
    } else if (usuario.rol === "administrador") {
        contenedor.innerHTML = `
            <h6 class="titulo-formulario mb-3">Datos del administrador</h6>
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label" for="empleadoEditarUsuario">Número de empleado</label>
                    <input type="text" class="form-control" id="empleadoEditarUsuario" required>
                </div>
            </div>
        `;
        document.getElementById("empleadoEditarUsuario").value = usuario.numero_empleado || "";
    }

    if (usuario.rol === "estudiante") {
        document.getElementById("identidadEditarUsuario").value = usuario.numero_identidad || "";
        document.getElementById("cuentaEditarUsuario").value = usuario.numero_cuenta || "";
    }
}

async function cargarCarrerasEdicion(carreraActual) {
    const campoCarrera = document.getElementById("carreraEditarUsuario");

    try {
        const respuesta = await obtenerDatos("/carreras");
        const carreras = respuesta.datos;
        const idCarreraActual = carreraActual && carreraActual._id
            ? carreraActual._id
            : carreraActual;

        campoCarrera.innerHTML = `<option value="">Seleccionar carrera</option>`;

        carreras.forEach(carrera => {
            const esActual = String(carrera._id) === String(idCarreraActual);

            if (carrera.estado === "inactivo" && !esActual) {
                return;
            }

            const opcion = document.createElement("option");
            opcion.value = carrera._id;
            opcion.textContent = carrera.nombre + (carrera.estado === "inactivo" ? " (Inactiva)" : "");
            campoCarrera.appendChild(opcion);
        });

        if (idCarreraActual) {
            campoCarrera.value = String(idCarreraActual);
        }
    } catch (error) {
        console.error("Error al cargar carreras para edición:", error);
        campoCarrera.innerHTML = `<option value="">No se pudieron cargar las carreras</option>`;
    }
}

function abrirEdicionUsuario(idUsuario) {
    const usuario = listaUsuarios.find(elemento => elemento.id === idUsuario);

    if (!usuario) {
        alert("No se encontró la información del usuario.");
        return;
    }

    document.getElementById("idEditarUsuario").value = usuario.id || "";
    document.getElementById("rolEditarUsuario").value = usuario.rol || "";
    document.getElementById("nombreEditarUsuario").value = usuario.nombre_completo || "";
    document.getElementById("fechaNacimientoEditarUsuario").value =
        usuario.fecha_nacimiento ? new Date(usuario.fecha_nacimiento).toISOString().split("T")[0] : "";
    document.getElementById("correoEditarUsuario").value = usuario.correo || "";
    document.getElementById("estadoEditarUsuario").value = usuario.estado || "activo";
    document.getElementById("contrasenaEditarUsuario").value = "";

    document.getElementById("mensajeErrorEditarUsuario").classList.add("d-none");

    mostrarCamposEdicion(usuario);

    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalEditarUsuario")
    );
    modal.show();
}


async function desactivarUsuario(idUsuario) {
    const usuario = listaUsuarios.find(elemento => elemento.id === idUsuario);

    if (!usuario) {
        alert("No se encontró la información del usuario.");
        return;
    }

    const confirmar = confirm(
        `¿Estás seguro de que deseas desactivar a ${usuario.nombre_completo}?`
    );

    if (!confirmar) {
        return;
    }

    try {
        const respuesta = await eliminarDatos(`/usuarios/${encodeURIComponent(idUsuario)}`);
        alert(respuesta.mensaje || "Usuario desactivado correctamente.");
        await cargarUsuarios();
    } catch (error) {
        console.error("Error al desactivar usuario:", error);
        alert(error.message || "No fue posible desactivar el usuario.");
    }
}

function mostrarErrorEdicion(mensaje) {
    const mensajeError = document.getElementById("mensajeErrorEditarUsuario");
    mensajeError.textContent = mensaje;
    mensajeError.classList.remove("d-none");
}

async function editarUsuario(evento) {
    evento.preventDefault();

    const formulario = document.getElementById("formularioEditarUsuario");
    const botonGuardar = formulario.querySelector('button[type="submit"]');
    const id = document.getElementById("idEditarUsuario").value;
    const rol = document.getElementById("rolEditarUsuario").value;
    const nombre = document.getElementById("nombreEditarUsuario").value.trim();
    const fechaNacimiento = document.getElementById("fechaNacimientoEditarUsuario").value;
    const correo = document.getElementById("correoEditarUsuario").value.trim().toLowerCase();
    const estado = document.getElementById("estadoEditarUsuario").value;
    const contrasena = document.getElementById("contrasenaEditarUsuario").value;
    const mensajeError = document.getElementById("mensajeErrorEditarUsuario");

    mensajeError.classList.add("d-none");

    if (nombre.length < 3) {
        mostrarErrorEdicion("El nombre debe tener al menos 3 caracteres.");
        return;
    }

    if (rol === "estudiante" && !correo.endsWith("@unah.hn")) {
        mostrarErrorEdicion("El correo del estudiante debe terminar en @unah.hn.");
        return;
    }

    if (rol !== "estudiante" && !correo.endsWith("@unah.edu.hn")) {
        mostrarErrorEdicion("El correo debe terminar en @unah.edu.hn.");
        return;
    }

    if (!fechaNacimiento || fechaNacimiento > new Date().toISOString().split("T")[0]) {
        mostrarErrorEdicion("La fecha de nacimiento no es válida.");
        return;
    }

    if (contrasena && contrasena.length < 8) {
        mostrarErrorEdicion("La nueva contraseña debe tener al menos 8 caracteres.");
        return;
    }

    const datosUsuario = {
        nombre_completo: nombre,
        fecha_nacimiento: fechaNacimiento,
        correo: correo,
        estado: estado
    };

    if (contrasena) {
        datosUsuario.contrasena = contrasena;
    }

    if (rol === "estudiante") {
        const identidad = document.getElementById("identidadEditarUsuario").value.trim();
        const numeroCuenta = document.getElementById("cuentaEditarUsuario").value.trim();
        const carrera = document.getElementById("carreraEditarUsuario").value;

        if (!identidad || !numeroCuenta || !carrera) {
            mostrarErrorEdicion("Debes completar todos los datos del estudiante.");
            return;
        }

        datosUsuario.numero_identidad = identidad;
        datosUsuario.numero_cuenta = numeroCuenta;
        datosUsuario.carrera_id = carrera;
    } else if (rol === "docente") {
        const identidad = document.getElementById("identidadEditarUsuario").value.trim();
        const numeroEmpleado = document.getElementById("empleadoEditarUsuario").value.trim();

        if (!identidad || !numeroEmpleado) {
            mostrarErrorEdicion("Debes completar los datos del docente.");
            return;
        }

        datosUsuario.numero_identidad = identidad;
        datosUsuario.numero_empleado = numeroEmpleado;
    } else if (rol === "administrador") {
        const numeroEmpleado = document.getElementById("empleadoEditarUsuario").value.trim();

        if (!numeroEmpleado) {
            mostrarErrorEdicion("Debes ingresar el número de empleado.");
            return;
        }

        datosUsuario.numero_empleado = numeroEmpleado;
    }

    try {
        botonGuardar.disabled = true;
        botonGuardar.textContent = "Guardando...";

        const respuesta = await actualizarDatos(`/usuarios/${encodeURIComponent(id)}`, datosUsuario);
        alert(respuesta.mensaje || "Usuario actualizado correctamente.");

        bootstrap.Modal.getInstance(
            document.getElementById("modalEditarUsuario")
        ).hide();

        await cargarUsuarios();
    } catch (error) {
        console.error("Error al editar usuario:", error);
        mostrarErrorEdicion(error.message || "No fue posible actualizar el usuario.");
    } finally {
        botonGuardar.disabled = false;
        botonGuardar.innerHTML = `<i class="bi bi-floppy"></i> Guardar cambios`;
    }
}

document.addEventListener("DOMContentLoaded", function () {
    cargarUsuarios();

    document.getElementById("buscarUsuario")
        .addEventListener("input", buscarUsuarios);

    document.getElementById("filtroRol")
        .addEventListener("change", buscarUsuarios);

    document.getElementById("filtroEstado")
        .addEventListener("change", buscarUsuarios);

    document.getElementById("rolUsuario")
        .addEventListener("change", mostrarCamposPorRol);

    document.getElementById("formularioUsuario")
        .addEventListener("submit", registrarUsuario);

    document.getElementById("formularioEditarUsuario")
        .addEventListener("submit", editarUsuario);

    document.getElementById("tablaUsuarios")
        .addEventListener("click", function (evento) {
            const botonEditar = evento.target.closest(".btn-editar-usuario");
            const botonDesactivar = evento.target.closest(".btn-desactivar-usuario");

            if (botonEditar) {
                abrirEdicionUsuario(botonEditar.dataset.id);
            }

            if (botonDesactivar) {
                desactivarUsuario(botonDesactivar.dataset.id);
            }
        });

    const botonNuevoUsuario = document.getElementById("btnNuevoUsuario");
    const elementoModal = document.getElementById("modalUsuario");
    const modalUsuario = bootstrap.Modal.getOrCreateInstance(elementoModal);

    botonNuevoUsuario.addEventListener("click", function () {
        modalUsuario.show();
    });
});
