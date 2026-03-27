# GuaguaTime RD — Simulador de rutas y costos del transporte público-Practico

## Instrucciones para ejecutar
 1. Descarga o clona el proyecto
 2. Ejecuta la aplicación en tu servidor local o en la nube

**Nota:** Puedes levantar un servidor local con Live Server que es una extensión para Visual Code.

---

## Pasos para probar la aplicación

1. **Selecciona origen y destino** en los menús desplegables
2. **Activa condiciones** si quieres simular lluvia, hora pico o paro
3. **Elige cómo ordenar** las rutas: por tiempo, costo o transbordos
4. **Haz clic en "Buscar Rutas"**
5. **Verás las rutas disponibles** con tiempos y costos calculados
6. **Guarda tus rutas favoritas** haciendo clic en la estrella
7. **Ve a la sección "Mis Favoritas"** para ver las rutas guardadas
8. **Consulta la sección "Alertas"** para ver el impacto de las condiciones activas

---

## Criterios de Cálculo

## Fórmulas de cálculo

### 1. Tiempo base
El tiempo base de cada ruta se obtiene directamente del archivo `rutas.json` en el campo `tiempo_min`.

    tiempo_base = tiempo_min de la ruta


### 2. Afectación por condiciones
Cuando hay condiciones activas (lluvia, hora pico, paro), el tiempo se modifica así:

    tiempo_final = tiempo_base × (1 + tiempo_pct / 100)


**Ejemplo:**
- Ruta con tiempo base: 20 minutos
- Condición "Lluvia": tiempo_pct = 30%
- Cálculo: 20 × (1 + 30/100) = 20 × 1.30 = 26 minutos

**Redondeo:** El tiempo final se redondea al minuto entero más cercano.

### 3. Costo base
El costo base se obtiene del archivo `rutas.json` en el campo `costo`.

    costo_base = costo de la ruta


### 4. Costo con condiciones
Cuando hay condiciones activas, se añade un costo extra:

    costo_final = costo_base + costo_extra (de cada condición)


**Ejemplo:**
- Ruta con costo base: RD$ 35
- Condición "Lluvia": costo_extra = RD$ 10
- Condición "Hora Pico": costo_extra = RD$ 5
- Cálculo: 35 + 10 + 5 = RD$ 50

### 5. Ordenamiento
Las rutas se pueden ordenar por tres criterios:
- **Tiempo:** de menor a mayor tiempo calculado
- **Costo:** de menor a mayor costo calculado
- **Transbordos:** de menor a mayor número de transbordos

---

## Rutas de prueba recomendadas

### Prueba 1: Gazcue → Zona Colonial

| Tipo | Tiempo base | Costo base | Transbordos |
|------|-------------|------------|-------------|
| Guagua | 12 min | RD$ 35 | 0 |
| Concho | 8 min | RD$ 50 | 0 |

**Qué esperar:**
- Concho es más rápido pero más caro
- Guagua es más económico pero más lento
- Sin condiciones activas, el concho aparece primero si ordenas por tiempo
- Si ordenas por costo, la guagua aparece primero

---

### Prueba 2: Villa Concordia → Los Rios

| Tipo | Tiempo base | Costo base | Transbordos |
|------|-------------|------------|-------------|
| Guagua | 20 min | RD$ 40 | 1 |
| Motoconcho | 12 min | RD$ 60 | 0 |

**Qué esperar:**
- Motoconcho es más rápido pero más caro
- Guagua es más económico pero requiere transbordo
- Si activas "Lluvia", los tiempos aumentan y costos también


## Condiciones y sus efectos

| Condición | Efecto en tiempo | Efecto en costo |
|-----------|------------------|-----------------|
| Lluvia | +30% | +RD$ 10 |
| Hora Pico (5-7pm) | +25% | +RD$ 5 |
| Paro de transporte | +200% | +RD$ 0 |

**Ejemplo con condiciones activas:**
- Ruta: Gazcue → Zona Colonial (guagua)
- Base: 12 min, RD$ 35
- Con lluvia + hora pico:
  - Tiempo: 12 × (1 + 0.30 + 0.25) = 12 × 1.55 = 18.6 ≈ 19 min
  - Costo: 35 + 10 + 5 = RD$ 50