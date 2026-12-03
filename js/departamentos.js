
let listaDepartamentos = [];
let departamentoEditando = null;


async function cargarDepartamentos() {
    try {
        const respuesta = await obtenerDatos("/departamentos");

        listaDepartamentos = respuesta.datos;

        actualizarEstadisticasDepartamentos();
        mostrarDepartamentos();

    } catch (error) {
        console.error("Error al cargar departamentos:", error);
        mostrarErrorDepartamento(error.message);
    }
}


function actualizarEstadisticasDepartamentos() {
    const total = listaDepartamentos.length;

    const activos = listaDepartamentos.filter(
        departamento => departamento.estado === "activo"
    ).length;

    const inactivos = listaDepartamentos.filter(
        departamento => departamento.estado === "inactivo"
    ).length;

    document.getElementById("totalDepartamentos").textContent = total;
    document.getElementById("departamentosActivos").textContent = activos;
    document.getElementById("departamentosInactivos").textContent = inactivos;
}


function mostrarDepartamentos() {
    const tabla = document.getElementById("tablaDepartamentos");

    if (listaDepartamentos.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    No hay departamentos registrados.
                </td>
            </tr>
        `;
        return;
    }

    tabla.innerHTML = listaDepartamentos.map(departamento => `
        <tr>
            <td>${escaparHTMLDepartamento(departamento.id)}</td>
            <td>${escaparHTMLDepartamento(departamento.codigo)}</td>
            <td>${escaparHTMLDepartamento(departamento.nombre)}</td>
            <td>${escaparHTMLDepartamento(departamento.descripcion || "Sin descripción")}</td>
          <td>
    <span class="badge ${departamento.estado === "activo" ? "bg-success" : "bg-secondary"}">
        ${departamento.estado}
    </span>
</td>
           <td>
    <button type="button"
        class="btn btn-sm btn-outline-primary btn-editar-departamento"
        data-id="${escaparHTMLDepartamento(departamento.id)}"
        title="Editar departamento">
        <i class="bi bi-pencil-square"></i>
    </button>

    ${departamento.estado === "activo" ? `
        <button type="button"
            class="btn btn-sm btn-outline-danger btn-desactivar-departamento"
            data-id="${escaparHTMLDepartamento(departamento.id)}"
            title="Desactivar departamento">
            <i class="bi bi-person-x"></i>
        </button>
    ` : `
        <span class="text-muted small ms-1">Desactivado</span>
    `}
</td>
        </tr>
    `).join("");
}


function escaparHTMLDepartamento(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}


function buscarDepartamentos() {
    const busqueda = document.getElementById("buscarDepartamento")
        .value.toLowerCase().trim();

    const estado = document.getElementById("filtroEstadoDepartamento").value;

    const departamentosFiltrados = listaDepartamentos.filter(departamento => {
        const coincideBusqueda =
            departamento.codigo.toLowerCase().includes(busqueda) ||
            departamento.nombre.toLowerCase().includes(busqueda);

        const coincideEstado = estado === "" || departamento.estado === estado;

        return coincideBusqueda && coincideEstado;
    });

    mostrarDepartamentosFiltrados(departamentosFiltrados);
}


function mostrarDepartamentosFiltrados(departamentos) {
    const tabla = document.getElementById("tablaDepartamentos");

    if (departamentos.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    No se encontraron departamentos.
                </td>
            </tr>
        `;
        return;
    }

    tabla.innerHTML = departamentos.map(departamento => `
        <tr>
            <td>${escaparHTMLDepartamento(departamento.id)}</td>
            <td>${escaparHTMLDepartamento(departamento.codigo)}</td>
            <td>${escaparHTMLDepartamento(departamento.nombre)}</td>
            <td>${escaparHTMLDepartamento(departamento.descripcion || "Sin descripción")}</td>
            <td>
    <span class="badge ${departamento.estado === "activo" ? "bg-success" : "bg-secondary"}">
        ${departamento.estado}
    </span>
</td>
            <td>
    <button type="button"
        class="btn btn-sm btn-outline-primary btn-editar-departamento"
        data-id="${escaparHTMLDepartamento(departamento.id)}"
        title="Editar departamento">
        <i class="bi bi-pencil-square"></i>
    </button>

    ${departamento.estado === "activo" ? `
        <button type="button"
            class="btn btn-sm btn-outline-danger btn-desactivar-departamento"
            data-id="${escaparHTMLDepartamento(departamento.id)}"
            title="Desactivar departamento">
            <i class="bi bi-person-x"></i>
        </button>
    ` : `
        <span class="text-muted small ms-1">Desactivado</span>
    `}
</td>
        </tr>
    `).join("");
}


function mostrarErrorDepartamento(mensaje) {
    const alerta = document.getElementById("mensajeErrorDepartamento");

    alerta.textContent = mensaje;
    alerta.classList.remove("d-none");
}



function abrirNuevoDepartamento() {
    departamentoEditando = null;

    document.getElementById("formularioDepartamento").reset();
    document.getElementById("idDepartamento").readOnly = false;
    document.getElementById("estadoDepartamento").value = "activo";
    document.getElementById("tituloModalDepartamento").textContent = "Registrar departamento";
    document.getElementById("mensajeErrorDepartamento").classList.add("d-none");

    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalDepartamento")
    );

    modal.show();
}


function abrirEdicionDepartamento(id) {
    const departamento = listaDepartamentos.find(
        departamento => departamento.id === id
    );

    if (!departamento) {
        alert("No se encontró el departamento seleccionado.");
        return;
    }

    departamentoEditando = id;

    document.getElementById("idDepartamento").value = departamento.id;
    document.getElementById("idDepartamento").readOnly = true;

    document.getElementById("codigoDepartamento").value = departamento.codigo;
    document.getElementById("nombreDepartamento").value = departamento.nombre;
    document.getElementById("descripcionDepartamento").value = departamento.descripcion || "";
    document.getElementById("estadoDepartamento").value = departamento.estado;

    document.getElementById("tituloModalDepartamento").textContent = "Editar departamento";
    document.getElementById("mensajeErrorDepartamento").classList.add("d-none");

    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalDepartamento")
    );

    modal.show();
}



async function guardarDepartamento() {
    const datosDepartamento = {
        id: document.getElementById("idDepartamento").value.trim(),
        codigo: document.getElementById("codigoDepartamento").value.trim(),
        nombre: document.getElementById("nombreDepartamento").value.trim(),
        descripcion: document.getElementById("descripcionDepartamento").value.trim(),
        estado: document.getElementById("estadoDepartamento").value
    };

    try {
        if (departamentoEditando) {
            await actualizarDatos(
                `/departamentos/${departamentoEditando}`,
                datosDepartamento
            );

            alert("Departamento actualizado correctamente.");

        } else {
            await enviarDatos("/departamentos", datosDepartamento);

            alert("Departamento registrado correctamente.");
        }

        bootstrap.Modal.getInstance(
            document.getElementById("modalDepartamento")
        ).hide();

        await cargarDepartamentos();

    } catch (error) {
        mostrarErrorDepartamento(error.message);
    }
}



async function desactivarDepartamento(id) {
    const confirmar = confirm(
        "¿Estás seguro de que deseas desactivar este departamento?"
    );

    if (!confirmar) return;

    try {
        await eliminarDatos(`/departamentos/${id}`);

        alert("Departamento desactivado correctamente.");

        await cargarDepartamentos();

    } catch (error) {
        alert(error.message);
    }
}


document.getElementById("formularioDepartamento").addEventListener("submit", function(evento) {
    evento.preventDefault();
    guardarDepartamento();
});


document.getElementById("btnNuevoDepartamento").addEventListener("click", function() {
    abrirNuevoDepartamento();
});


document.getElementById("buscarDepartamento").addEventListener("input", function() {
    buscarDepartamentos();
});


document.getElementById("filtroEstadoDepartamento").addEventListener("change", function() {
    buscarDepartamentos();
});


document.getElementById("tablaDepartamentos").addEventListener("click", function(evento) {
    const botonEditar = evento.target.closest(".btn-editar-departamento");
    const botonDesactivar = evento.target.closest(".btn-desactivar-departamento");

    if (botonEditar) {
        abrirEdicionDepartamento(botonEditar.dataset.id);
    }

    if (botonDesactivar) {
        desactivarDepartamento(botonDesactivar.dataset.id);
    }
});



document.getElementById("modalDepartamento").addEventListener("hidden.bs.modal", function() {
    document.getElementById("formularioDepartamento").reset();
    document.getElementById("idDepartamento").readOnly = false;
    document.getElementById("mensajeErrorDepartamento").classList.add("d-none");
    departamentoEditando = null;
});



cargarDepartamentos();
