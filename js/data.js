const datos = {
    barrios: [],
    rutas: [],
    condiciones: []
};

async function cargarDatos() {
    try {
        const responseRutas = await fetch('data/rutas.json');
        const rutasData = await responseRutas.json();
        datos.barrios = rutasData.barrios;
        datos.rutas = rutasData.rutas;
        
        const responseCondiciones = await fetch('data/condiciones.json');
        const condicionesData = await responseCondiciones.json();
        datos.condiciones = condicionesData.condiciones;
        
        return true;
    } catch (error) {
        console.error('Error cargando datos:', error);
        return false;
    }
}