let datosApp = {
    barrios: [],
    rutas: [],
    condiciones: [],
    favoritas: []
};

function cargarFavoritas() {
    const guardadas = localStorage.getItem('guaguatime_favoritas');
    if (guardadas) {
        datosApp.favoritas = JSON.parse(guardadas);
    }
}

function guardarFavoritas() {
    localStorage.setItem('guaguatime_favoritas', JSON.stringify(datosApp.favoritas));
}

function calcularAfectacion(ruta, condicionesActivas) {
    let tiempo = ruta.tiempo_min;
    let costo = ruta.costo;

    condicionesActivas.forEach(condId => {
        const cond = datosApp.condiciones.find(c => c.id === condId);
        if (cond) {
            tiempo = tiempo * (1 + cond.tiempo_pct / 100);
            costo = costo + cond.costo_extra;
        }
    });

    return {
        tiempo: Math.round(tiempo),
        costo: costo
    };
}

function buscarRutas(origenId, destinoId, condicionesActivas) {
    const rutasEncontradas = datosApp.rutas.filter(ruta =>
        ruta.origen === origenId && ruta.destino === destinoId
    );

    return rutasEncontradas.map(ruta => {
        const afectacion = calcularAfectacion(ruta, condicionesActivas);
        return {
            ...ruta,
            tiempo_calculado: afectacion.tiempo,
            costo_calculado: afectacion.costo
        };
    });
}

function ordenarRutas(rutas, criterio) {
    const ordenados = [...rutas];

    if (criterio === 'tiempo') {
        ordenados.sort((a, b) => a.tiempo_calculado - b.tiempo_calculado);
    } else if (criterio === 'costo') {
        ordenados.sort((a, b) => a.costo_calculado - b.costo_calculado);
    } else if (criterio === 'transbordos') {
        ordenados.sort((a, b) => a.transbordos - b.transbordos);
    }

    return ordenados;
}

function getNombreBarrio(id) {
    const barrio = datosApp.barrios.find(b => b.id === id);
    return barrio ? barrio.nombre : id;
}

function getIconoTipo(tipo) {
    const iconos = {
        'guagua': '<img src="imagen/bus-solid.png" alt="" width="15px">',
        'concho': '<img src="imagen/car-solid.png" alt="" width="15px">',
        'carro-publico': '<img src="imagen/bus-side-solid.png" alt="" width="15px">',
        'motoconcho': '<img src="imagen/motorcycle-solid.png" alt="" width="15px">'
    };
    return iconos[tipo] || '<img src="imagen/bus-solid.png" alt="" width="15px">';
}

function mostrarResultados(rutas, condicionesActivas) {
    const contenedor = document.getElementById('resultados');

    if (rutas.length === 0) {
        contenedor.innerHTML = `
            <div class="card">
                <p class="texto-centrado">No hay rutas disponibles entre estos destinos.</p>
                <p class="texto-centrado">Prueba con otro origen o destino.</p>
            </div>
        `;
        return;
    }

    let html = '<div class="card"><h2>Rutas encontradas</h2>';

    rutas.forEach(ruta => {
        const esFavorita = datosApp.favoritas.some(f => f.id === ruta.id);

        html += `
            <div class="ruta-card">
                <div class="ruta-tipo">${getIconoTipo(ruta.tipo)} ${ruta.tipo.toUpperCase()}</div>
                <div class="ruta-info">
                    <span>${getNombreBarrio(ruta.origen)} → ${getNombreBarrio(ruta.destino)}</span>
                    <span>${ruta.tiempo_calculado} min</span>
                    <span>RD$ ${ruta.costo_calculado}</span>
                    <span>${ruta.transbordos} transbordo${ruta.transbordos !== 1 ? 's' : ''}</span>
                </div>
                <button class="btn-favorito ${esFavorita ? 'activo' : ''}" data-id="${ruta.id}">
                    ${esFavorita ? '<img src="imagen/star-solid.png" alt="" width="40px">' : '<img src="imagen/star-regular.png" alt="" width="40px">'}
                </button>
            </div>
        `;
    });

    html += '</div>';
    contenedor.innerHTML = html;

    // Agregar eventos a los botones de favoritos
    document.querySelectorAll('.btn-favorito').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const rutaId = btn.dataset.id;
            const ruta = rutas.find(r => r.id === rutaId);
            toggleFavorito(ruta);
            mostrarResultados(rutas, condicionesActivas);
        });
    });
}

function toggleFavorito(ruta) {
    const existe = datosApp.favoritas.some(f => f.id === ruta.id);

    if (existe) {
        datosApp.favoritas = datosApp.favoritas.filter(f => f.id !== ruta.id);
    } else {
        datosApp.favoritas.push({
            id: ruta.id,
            origen: ruta.origen,
            destino: ruta.destino,
            tipo: ruta.tipo,
            tiempo: ruta.tiempo_calculado,
            costo: ruta.costo_calculado,
            transbordos: ruta.transbordos
        });
    }

    guardarFavoritas();
    mostrarFavoritas();
}

function mostrarFavoritas() {
    const contenedor = document.getElementById('lista-favoritas');

    if (datosApp.favoritas.length === 0) {
        contenedor.innerHTML = '<p class="texto-centrado">No tienes rutas favoritas guardadas.</p>';
        return;
    }

    let html = '';
    datosApp.favoritas.forEach(fav => {
        html += `
            <div class="ruta-card">
                <div class="ruta-tipo">${getIconoTipo(fav.tipo)} ${fav.tipo.toUpperCase()}</div>
                <div class="ruta-info">
                    <span>${getNombreBarrio(fav.origen)} → ${getNombreBarrio(fav.destino)}</span>
                    <span>${fav.tiempo} min</span>
                    <span>RD$ ${fav.costo}</span>
                    <span>${fav.transbordos} transbordo${fav.transbordos !== 1 ? 's' : ''}</span>
                </div>
                <button class="btn-eliminar" data-id="${fav.id}"> Eliminar</button>
            </div>
        `;
    });

    contenedor.innerHTML = html;

    document.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            datosApp.favoritas = datosApp.favoritas.filter(f => f.id !== id);
            guardarFavoritas();
            mostrarFavoritas();
        });
    });
}

function mostrarAlertas(condicionesActivas) {
    const contenedor = document.getElementById('alertas-lista');

    if (condicionesActivas.length === 0) {
        contenedor.innerHTML = '<p class="texto-centrado">No hay alertas activas. Buen viaje!</p>';
        return;
    }

    let html = '';
    condicionesActivas.forEach(condId => {
        const cond = datosApp.condiciones.find(c => c.id === condId);
        if (cond) {
            html += `
                <div class="alerta-card">
                    <div class="alerta-info">
                        <h4>${cond.nombre}</h4>
                        <p>Impacto: +${cond.tiempo_pct}% de tiempo, +RD$${cond.costo_extra} extra</p>
                    </div>
                    <span class="alerta-impacto">
                        <img src="imagen/triangle-exclamation-solid.png" alt="" width="40px">
                    </span>
                </div>
            `;
        }
    });

    contenedor.innerHTML = html;
}

// Llenar selects con barrios
function llenarSelects() {
    const selectOrigen = document.getElementById('origen');
    const selectDestino = document.getElementById('destino');
    const checkboxGroup = document.getElementById('condiciones-checkbox');

    selectOrigen.innerHTML = '<option value="">Selecciona origen</option>';
    selectDestino.innerHTML = '<option value="">Selecciona destino</option>';

    datosApp.barrios.forEach(barrio => {
        selectOrigen.innerHTML += `<option value="${barrio.id}">${barrio.nombre}</option>`;
        selectDestino.innerHTML += `<option value="${barrio.id}">${barrio.nombre}</option>`;
    });

    // Llenar checkboxes de condiciones
    checkboxGroup.innerHTML = '';
    datosApp.condiciones.forEach(cond => {
        checkboxGroup.innerHTML += `
            <label>
                <input type="checkbox" value="${cond.id}"> ${cond.nombre}
            </label>
        `;
    });
}

function getCondicionesActivas() {
    const checkboxes = document.querySelectorAll('#condiciones-checkbox input:checked');
    return Array.from(checkboxes).map(cb => cb.value);
}

function configurarNavegacion() {
    const enlaces = document.querySelectorAll('nav a');
    const secciones = document.querySelectorAll('.seccion');

    enlaces.forEach(enlace => {
        enlace.addEventListener('click', (e) => {
            e.preventDefault();
            const seccionId = enlace.dataset.seccion;

            enlaces.forEach(l => l.classList.remove('active'));
            enlace.classList.add('active');

            secciones.forEach(sec => sec.classList.remove('activa'));
            document.getElementById(seccionId).classList.add('activa');
        });
    });
}

// Configurar modo oscuro
// Configurar modo oscuro
function configurarModoOscuro() {
    const btn = document.getElementById('modo-oscuro');

    // Verificar si hay una preferencia guardada
    const modoGuardado = localStorage.getItem('guaguatime_modo');

    if (modoGuardado === 'oscuro') {
        document.body.classList.add('modo-oscuro');
        btn.innerHTML = '<img src="imagen/sun-regular.png" alt="" width="30px">';
    } else if (modoGuardado === 'claro') {
        document.body.classList.remove('modo-oscuro');
        btn.innerHTML = '<img src="imagen/moon-solid.png" alt="" width="30px">';
    } else {
        // Si no hay preferencia guardada, verificar preferencia del sistema
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.body.classList.add('modo-oscuro');
            btn.innerHTML = '<img src="imagen/sun-regular.png" alt="" width="30px">';
        } else {
            document.body.classList.remove('modo-oscuro');
            btn.innerHTML = '<img src="imagen/moon-solid.png" alt="" width="30px">';
        }
    }

    btn.addEventListener('click', () => {
        if (document.body.classList.contains('modo-oscuro')) {
            document.body.classList.remove('modo-oscuro');
            btn.innerHTML = '<img src="imagen/moon-solid.png" alt="" width="30px">';
            localStorage.setItem('guaguatime_modo', 'claro');
        } else {
            document.body.classList.add('modo-oscuro');
            btn.innerHTML = '<img src="imagen/sun-regular.png" alt="" width="30px">';
            localStorage.setItem('guaguatime_modo', 'oscuro');
        }
    });
}



// Inicializar la app
async function init() {
    await cargarDatos();
    datosApp.barrios = datos.barrios;
    datosApp.rutas = datos.rutas;
    datosApp.condiciones = datos.condiciones;

    cargarFavoritas();
    llenarSelects();
    configurarNavegacion();
    configurarModoOscuro();
    mostrarFavoritas();

    // Mostrar alertas iniciales (sin condiciones activas)
    mostrarAlertas([]);

    // Evento de búsqueda
    const form = document.getElementById('form-busqueda');
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const origen = document.getElementById('origen').value;
        const destino = document.getElementById('destino').value;
        const orden = document.getElementById('ordenar').value;
        const condiciones = getCondicionesActivas();

        if (!origen || !destino) {
            alert('Por favor selecciona origen y destino');
            return;
        }

        if (origen === destino) {
            alert('Origen y destino no pueden ser iguales');
            return;
        }

        mostrarAlertas(condiciones);

        let rutas = buscarRutas(origen, destino, condiciones);
        rutas = ordenarRutas(rutas, orden);
        mostrarResultados(rutas, condiciones);
    });
}

// Iniciar la app cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);