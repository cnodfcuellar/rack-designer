# 📖 Documentación del Proyecto — Rack Designer Inventory

> **Versión:** 1.0  
> **Stack:** React 18 · TypeScript · Zustand · Electron · Vite  
> **Plataforma:** Aplicación de escritorio multiplataforma (Windows/macOS/Linux)

---

## Tabla de Contenidos

1. [¿Qué es este proyecto?](#1-qué-es-este-proyecto)
2. [Stack Tecnológico](#2-stack-tecnológico)
3. [Modelo de Datos](#3-modelo-de-datos)
4. [Estado Global — Zustand Store](#4-estado-global--zustand-store)
5. [Punto de Entrada — main.tsx y App.tsx](#5-punto-de-entrada--maintsx-y-apptsx)
6. [Página Principal — Designer.tsx](#6-página-principal--designertsx)
7. [Componentes en Detalle](#7-componentes-en-detalle)
8. [Sistema de Drag & Drop](#8-sistema-de-drag--drop)
9. [Tablas de Inventario y Conexiones](#9-tablas-de-inventario-y-conexiones)
10. [Sistema de Exportación](#10-sistema-de-exportación)
11. [Gestión de Proyectos (.rack)](#11-gestión-de-proyectos-rack)
12. [Métricas en Tiempo Real](#12-métricas-en-tiempo-real)
13. [Sistema de Zoom del Lienzo](#13-sistema-de-zoom-del-lienzo)
14. [Flujos Completos de Usuario](#14-flujos-completos-de-usuario)
15. [Estructura de Archivos](#15-estructura-de-archivos)

---

## 1. ¿Qué es este proyecto?

**Rack Designer Inventory** es una herramienta de escritorio para ingenieros y administradores de centros de datos que permite:

- **Diseñar visualmente** la distribución física de equipos en gabinetes (racks) de 19 pulgadas, siguiendo la numeración de unidades (U) estándar de la industria.
- **Documentar el inventario** de todos los equipos: IP, MAC, marca, número de serie, consumo eléctrico.
- **Registrar conexiones** entre equipos (cables Ethernet, fibra, energía) con su tipo de medio y puerto específico.
- **Exportar** la información en múltiples formatos: imagen PNG del lienzo completo, CSV de inventario, CSV de conexiones, y libro de Excel con múltiples hojas.
- **Guardar y cargar proyectos** en un formato propietario `.rack` (JSON estructurado), permitiendo compartir diseños entre usuarios.
- **Visualizar métricas clave** en tiempo real: gabinetes activos, cantidad de equipos, conexiones activas, porcentaje de ocupación de U's y potencia eléctrica estimada.

---

## 2. Stack Tecnológico

| Tecnología | Versión | Uso |
|---|---|---|
| **React** | 18+ | Framework de UI |
| **TypeScript** | 5+ | Tipado estático |
| **Zustand** | 4+ | Estado global |
| **Immer** | 10+ | Mutaciones inmutables del estado |
| **@dnd-kit/core** | 6+ | Sistema de drag & drop |
| **@tanstack/react-table** | 8+ | Tablas con celdas editables |
| **Electron** | — | Empaquetado de escritorio |
| **Vite** | 5+ | Bundler y servidor de desarrollo |
| **html2canvas** | — | Captura de HTML a imagen PNG |
| **PapaParse** | — | Generación y parseo de CSV |
| **SheetJS / xlsx** | — | Generación de archivos Excel |
| **Vanilla CSS** | — | Estilos (sin frameworks CSS) |

El proyecto corre en modo desarrollo con `pnpm run dev:electron`, que lanza Vite en paralelo con Electron usando `wait-on` para asegurarse de que el servidor de Vite esté activo antes de que Electron abra la ventana.

---

## 3. Modelo de Datos

El corazón del proyecto se define en `src/types/rack.ts`:

### `CatalogDevice` — Tipo de equipo en el catálogo

```typescript
interface CatalogDevice {
  id: string;              // Identificador único del tipo (ej. "switch-48")
  name: string;            // Nombre del modelo (ej. "Switch 48 Puertos")
  type: DeviceType;        // Categoría: "Server", "Switch", "Router", "Storage", etc.
  units: number;           // Altura que ocupa en el rack (1U, 2U, 4U…)
  color: string;           // Color hexadecimal de identificación visual (#3b82f6)
  powerConsumption?: number; // Consumo eléctrico en Watts (opcional)
}
```

Los `CatalogDevice` son las **plantillas** de equipos. No tienen posición ni propiedades de instancia.

### `MountedDevice` — Instancia de equipo montada en un rack

```typescript
interface MountedDevice extends CatalogDevice {
  instanceId: string;    // UUID único para esta instancia en el rack
  startUnit: number;     // Número de U donde inicia (conteo desde abajo, como en hardware real)
  customName?: string;   // Nombre personalizado dado por el usuario
  ipAddress?: string;    // Dirección IPv4
  macAddress?: string;   // Dirección MAC (XX:XX:XX:XX:XX:XX)
  brand?: string;        // Fabricante / Marca
  serialNumber?: string; // Número de serie para control de activos
}
```

`MountedDevice` **hereda** todas las propiedades de `CatalogDevice` y agrega su contexto de posición y datos operativos.

### `RackData` — Gabinete / Rack

```typescript
interface RackData {
  id: string;             // Identificador único del rack
  name: string;           // Nombre mostrado (ej. "Rack Core A1")
  totalUnits: number;     // Altura total del gabinete en U (ej. 42)
  devices: MountedDevice[]; // Equipos montados actualmente
}
```

### `Connection` — Enlace entre equipos

```typescript
interface Connection {
  id: string;              // ID único de la conexión
  sourceDeviceId: string;  // instanceId del equipo origen
  sourcePort: string;      // Puerto de origen (ej. "eth0", "Fa0/1")
  targetDeviceId: string;  // instanceId del equipo destino
  targetPort: string;      // Puerto de destino (ej. "Gi0/2")
  cableType: string;       // Tipo de cable ("cat6", "fiber", "power", "twinax"...)
  color: string;           // Color hexadecimal del cable para visualización
}
```

> **Relación importante:** Las conexiones referencian equipos por `instanceId`. Cuando se elimina un equipo, el store automáticamente elimina todas sus conexiones para mantener la integridad referencial.

---

## 4. Estado Global — Zustand Store

Archivo: `src/store/useDesignerStore.ts`

El store es el **cerebro de la aplicación**. Usa tres capas de middleware:
- **`zustand/create`**: Define la tienda de estado.
- **`zustand/middleware/persist`**: Serializa y guarda automáticamente el estado relevante en `localStorage` bajo la clave `"rack-designer-storage"`.
- **`immer/produce`**: Permite escribir mutaciones de objeto como si fueran directas, pero genera nuevas referencias inmutables (fundamental para que React detecte los cambios).

### Estado Almacenado

| Campo | Tipo | Descripción |
|---|---|---|
| `racks` | `RackData[]` | Lista de todos los gabinetes del proyecto |
| `connections` | `Connection[]` | Lista de todos los cables/conexiones |
| `catalog` | `CatalogDevice[]` | Catálogo de tipos de equipos disponibles |
| `cableTypes` | `{id, name}[]` | Tipos de cable disponibles (Cat6, Fibra...) |
| `selection` | `{id, type}` | Selección activa en el lienzo (no persistida) |
| `editingMountedDevice` | `{rackId, device} | null` | Equipo que está siendo editado en el modal |
| `roomName` | `string` | Nombre de la sala/datacenter (persistido) |

### Acciones Clave

#### Gestión de Racks
- **`addRack(rack)`**: Agrega un nuevo rack vacío. Genera el ID externamente antes de llamar.
- **`updateRack(rackId, updates)`**: Actualización parcial de propiedades (nombre, unidades). Incluye validación externa de que no haya equipos en unidades superiores al nuevo tamaño.
- **`removeRack(rackId)`**: Elimina el rack y **en cascada** elimina todas las conexiones que involucren a cualquier equipo del rack. También limpia la selección activa si corresponde.

#### Gestión de Equipos en Rack
- **`addDeviceToRack(rackId, device)`**: Agrega una instancia de equipo. La validación de colisión de U's se realiza **antes** de llamar a esta acción (en el handler de `onDragEnd`).
- **`removeDeviceFromRack(rackId, deviceInstanceId)`**: Quita un equipo y elimina sus conexiones en cascada. Limpia la selección si corresponde.
- **`updateDeviceInRack(rackId, device)`**: Reemplaza el objeto completo del dispositivo (usado al editar propiedades desde el modal o la tabla).

#### Gestión de Conexiones
- **`addConnection(connection)`**: Agrega una nueva conexión. Sin validación de duplicados (el usuario es responsable).
- **`updateConnection(connection)`**: Reemplaza completamente el objeto de conexión por ID.
- **`removeConnection(connectionId)`**: Elimina una conexión específica.

#### Gestión del Catálogo
- **`addCatalogDevice(device)`**: Agrega un nuevo tipo de equipo al catálogo.
- **`updateCatalogDevice(deviceId, updates)`**: Edición parcial de un tipo en el catálogo. **No actualiza** retroactivamente los equipos ya montados.

#### Persistencia del Proyecto
- **`loadProject(data)`**: Carga masiva de estado. Reemplaza racks, conexiones, catálogo, tipos de cable y nombre de sala. Resetea la selección activa.
- **`resetStore()`**: Limpia todo el estado. Vuelve al catálogo inicial (`DEVICE_CATALOG`).

### ¿Qué se persiste en `localStorage`?

La función `partialize` del middleware `persist` extrae únicamente:
```
{ racks, connections, catalog, cableTypes, roomName }
```
El estado de `selection` y `editingMountedDevice` **no** se persiste (son estados efímeros de sesión).

---

## 5. Punto de Entrada — `main.tsx` y `App.tsx`

### `main.tsx`
Mínimo. Monta el componente `<App />` en el `#root` del HTML.

### `App.tsx`
Es la **capa de layout** de la aplicación entera. Contiene:

1. **Header Superior con Métricas en Tiempo Real** — Una barra horizontal que muestra las siguientes métricas calculadas en cada render:
   - **Gabinetes activos**: `racks.length`
   - **Equipamiento**: total de dispositivos en todos los racks
   - **Conexiones activas**: `connections.length` con ícono de enchufe
   - **Rack Capacidad**: barra de progreso visual + porcentaje de U ocupadas vs. disponibles. Se torna roja al superar el 80%.
   - **Potencia estimada (kW)**: suma el `powerConsumption` de cada equipo (si el usuario lo definió) o aplica la siguiente tabla de fallback:

     | Tipo | Watts por defecto |
     |---|---|
     | Server (default) | 150W |
     | Switch | 120W |
     | Router | 160W |
     | Storage | 450W |
     | Firewall | 180W |
     | UPS | 30W (standby) |
     | Patch Panel | 0W |

2. **`<Designer />`** — Toda la experiencia de diseño vive aquí.

---

## 6. Página Principal — `Designer.tsx`

Archivo: `src/pages/Designer/Designer.tsx`

Es el componente más complejo del proyecto. Orquesta:

### Estado Local
```typescript
const [activeTab, setActiveTab] = useState<'inventory' | 'connections'>('inventory');
const [activeToolbarTab, setActiveToolbarTab] = useState<'project' | 'image' | 'table'>('project');
const [isConnectionModalOpen, setIsConnectionModalOpen] = useState(false);
const [isCableTypeModalOpen, setIsCableTypeModalOpen] = useState(false);
const [editingConnectionId, setEditingConnectionId] = useState<string | null>(null);
const [inventorySearch, setInventorySearch] = useState('');
const [connectionSearch, setConnectionSearch] = useState('');
const [activeDevice, setActiveDevice] = useState<CatalogDevice | MountedDevice | null>(null);
const [zoom, setZoom] = useState(1);
const [isCanvasCollapsed, setIsCanvasCollapsed] = useState(false);
```

### Layout General

```
┌─ designer-layout (flex horizontal) ─────────────────────────────────────┐
│                                                                           │
│  ┌─ aside (sidebar) ─┐  ┌─ designer-main-column (flex vertical) ────┐   │
│  │                    │  │                                             │   │
│  │  DeviceLibrary     │  │  ┌─ main (designer-canvas) ─────────────┐ │   │
│  │                    │  │  │   canvas-toolbar                      │ │   │
│  │                    │  │  │   canvas-viewport > canvas-area       │ │   │
│  │                    │  │  └───────────────────────────────────────┘ │   │
│  │                    │  │                                             │   │
│  │                    │  │  [toggle button: colapsar/expandir]         │   │
│  │                    │  │                                             │   │
│  │                    │  │  ┌─ section (bottom-panel) ───────────────┐ │   │
│  │                    │  │  │   tabs: Inventario | Conexiones        │ │   │
│  │                    │  │  │   InventoryTable o ConnectionTable     │ │   │
│  │                    │  │  └───────────────────────────────────────┘ │   │
│  └────────────────────┘  └─────────────────────────────────────────────┘   │
└───────────────────────────────────────────────────────────────────────────┘
```

### Canvas Toolbar (Barra de Herramientas del Lienzo)

La toolbar tiene dos secciones horizontales:
1. **Izquierda**: Nombre editable de la sala + Pestañas (Proyecto / Exportar Imagen / Exportar Datos)
2. **Derecha**: Acciones según la pestaña activa + Controles de Zoom

**Pestaña Proyecto:**
- 💾 Guardar `.rack` — llama a `exportProjectToRackFile()`
- 📂 Abrir `.rack` — input de archivo oculto que dispara `importProjectFromRackFile()`
- 🚀 Cargar Ejemplo — llama a `importExampleProject()`
- 🗑️ Limpiar Todo — llama a `resetStore()` tras confirmación

**Pestaña Exportar Imagen:**
- 📸 Exportar Lienzo Completo — `exportElementToPng('canvas-area-capture', ...)`
- Selector de rack individual — genera PNG solo del rack seleccionado

**Pestaña Exportar Datos:**
- 📄 CSV Inventario — `exportInventoryToCsv(racks)`
- 🔗 CSV Conexiones — `exportConnectionsToCsv(connections, racks)`
- 📊 Libro Excel Completo — `exportAllToExcel(racks, connections)`

### Toggle de Colapso del Lienzo

Un botón centrado entre el lienzo y el panel inferior que alterna `isCanvasCollapsed`. Cuando está colapsado:
- El lienzo tiene `flex: '0 0 30%'` — visible pero pequeño.
- El panel inferior tiene `flex: '1'` — toma casi toda la pantalla para ver mejor las tablas.

---

## 7. Componentes en Detalle

### `DeviceLibrary`

Panel lateral izquierdo. Contiene:
- Botón **+ Agregar Rack**: genera un nuevo ID con `Date.now()` y llama a `addRack()`.
- Botón **+ Nuevo Equipo**: abre `DeviceModal` en modo creación.
- **Buscador**: filtra el catálogo por nombre o tipo del equipo en tiempo real.
- **Filtros por categoría** (píldoras): Todos / Servers / Red / Storage / Power. La categoría "Red" agrupa Switch, Router, Firewall y Patch Panel.
- **Lista de equipos draggables** (`DraggableDevice`): cada elemento del catálogo es un `useDraggable` de dnd-kit con `data.type = 'catalog_device'`.
- Botón ✎ por equipo: abre `DeviceModal` en modo edición del tipo de catálogo.

### `Rack`

Visualización de un gabinete de 19 pulgadas. Recibe un `RackData` como prop.

**Header del rack:**
- Modo normal: muestra el `name` + badge con `totalUnits` + "✎" (click para editar).
- Modo edición (click en badge): muestra inputs de texto (nombre) y número (unidades). Valida que el nuevo tamaño no corte equipos ya montados en unidades superiores.

**Cuerpo del rack (`rack-frame > rack-posts`):**
- Renderiza `totalUnits` componentes `<RackUnit>` apilados (U1 abajo, U42 arriba).
- Renderiza los `<MountedDeviceItem>` superpuestos sobre las unidades usando posicionamiento absoluto.

**Botón Eliminar Rack:** esquina inferior derecha. Requiere confirmación y llama a `removeRack()`.

**Estética:** el frame simula el chasis metálico oscuro con bordes de acero (`#1e293b`), efectos de iluminación lateral sutiles y sombra profunda. Ancho estándar fijo de `380px`.

### `RackUnit`

Componente mínimo — representa una sola línea de una unidad de rack.
- Es un **droppable** de dnd-kit con `data.type = 'rack_unit'`, `data.rackId` y `data.unitNumber`.
- Se activa (glow azul) cuando un equipo está siendo arrastrado sobre él.
- Muestra el número de U a la izquierda.

### `MountedDeviceItem`

Representa un equipo físicamente montado dentro del rack. Es el componente más complejo visualmente.

**Posicionamiento absoluto:**
```typescript
const topOffset = (totalRackUnits - device.startUnit - device.units + 1) * 32;
const height = device.units * 32; // Cada U mide 32px de altura
```
El cálculo convierte el número de unidad (conteo desde abajo) a pixeles desde arriba del contenedor.

**Panel frontal por tipo de equipo** (`renderFrontPanel()`):
- `patch_panel` → 24 puertos RJ45 en fila con numeración
- `switch` → 16 puertos RJ45 en grid + LEDs de actividad
- `ups` → Display LCD simulado (BAT: 100%, LOAD: 1.1kW) + LED standby
- `storage` → 6 bahías de disco con latch y LED (alternando activo/warning)
- `firewall` → Ícono 🔥 + 6 puertos + LEDs de alerta/activo
- `router` → 2 puertos SFP + 8 puertos RJ45 + LEDs
- Default (servidor) → Rejilla de ventilación + botón de encendido + LED activo

**Orejas de montaje:** elementos decorativos a izquierda y derecha que simulan las orejeras metálicas de un equipo real con tornillo.

**Tooltip Hover:** al pasar el cursor aparece una ficha técnica glassmorphism con: posición en U, marca/modelo, IP, MAC y número de serie.

**Botones de acción:**
- ✏️ Editar — `setEditingMountedDevice({ rackId, device })` → abre `EditDeviceModal`.
- ✕ Quitar — `removeDeviceFromRack()` tras confirmación, eliminando sus conexiones.

**Draggable:** el equipo puede reubicarse dentro del mismo rack o moverse a otro rack arrastrándolo. Usa `useDraggable` con `data.type = 'mounted_device'`.

### `EditDeviceModal`

Modal de edición de propiedades de un equipo montado. Campos editables:
- Nombre personalizado (customName)
- Marca (brand)
- Número de Serie (serialNumber)
- **Consumo (Watts)** — deshabilitado y forzado a 0 para Patch Panels ("N/A para Patch Panels"), editable para el resto.
- Dirección IP (ipAddress)
- Dirección MAC (macAddress)

Al guardar, llama a `updateDeviceInRack(rackId, updatedDevice)` con los campos limpios.

### `ConnectionModal`

Modal para crear o editar una conexión. Campos:
- Equipo Origen — dropdown con todos los equipos de todos los racks (formato: "Nombre (U#)")
- Puerto Origen — texto libre (ej. "eth0", "Fa0/1")
- Equipo Destino — dropdown igual al anterior
- Puerto Destino — texto libre
- Tipo de Cable — dropdown con los tipos de cable del store
- Color — selector de color nativo del navegador

Validaciones:
- Origen y destino deben estar seleccionados.
- Un equipo no puede conectarse a sí mismo.

Si `editingConnectionId` existe, el modal carga los valores de la conexión existente y llama a `updateConnection()`. Si es nuevo, llama a `addConnection()`.

### `CableTypeModal`

Modal simple para agregar un tipo de cable personalizado al store. El usuario ingresa un ID (slug) y un nombre descriptivo, y se llama a `addCableType(id, name)`.

### `DeviceModal`

Modal para agregar o editar un tipo de equipo en el catálogo. Campos: nombre, tipo, unidades y color. Llama a `addCatalogDevice()` o `updateCatalogDevice()`.

---

## 8. Sistema de Drag & Drop

Utiliza `@dnd-kit/core`. El `DndContext` envuelve toda la aplicación en `Designer.tsx`.

### Sensores Configurados

```typescript
useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
// Requiere 8px de movimiento antes de activar el drag
// Permite hacer click sin disparar el drag accidentalmente

useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
// En táctil: 250ms de presión para activar drag
```

### Tipos de Fuentes Draggables
1. **`catalog_device`** — desde `DeviceLibrary`. Crea una nueva instancia al soltar.
2. **`mounted_device`** — desde `MountedDeviceItem`. Reubicar el equipo al soltar.

### Tipo de Destino Droppable
- **`rack_unit`** — cada `RackUnit` dentro de cualquier rack.

### `onDragStart`
Guarda el dispositivo activo en estado local (`activeDevice`) para renderizar el `DragOverlay` (el "fantasma" visual que sigue al cursor).

### `onDragEnd` — Lógica Central

```
1. Limpiar activeDevice
2. Si no hay destino (over), terminar
3. Si la fuente es catalog_device o mounted_device Y el destino es rack_unit:
   a. Obtener el rack destino y la unidad de inicio
   b. Calcular el endUnit = startUnit + device.units - 1
   c. Verificar que endUnit <= totalUnits del rack (no se sale del rack)
   d. Verificar que no colisione con ningún equipo existente:
      - Dos equipos colisionan si: startUnit <= existingEnd && endUnit >= existingStart
      - Si es un reubicamiento (mounted_device), ignorar el propio equipo en la validación
   e. Si es mounted_device: quitar del rack origen, agregar al destino con nuevo startUnit
   f. Si es catalog_device: crear nueva instancia con instanceId único y customName automático
```

### `DragOverlay`

Renderiza un `div` con clase `device-item` con un mini-card del equipo siendo arrastrado. Tiene `opacity: 0.9` y `zIndex: 9999`. El `MountedDeviceItem` original se vuelve `opacity: 0.3` mientras se arrastra (via `isDragging`).

---

## 9. Tablas de Inventario y Conexiones

### `InventoryTable`

Usa `@tanstack/react-table` v8.

**Preparación de datos:**
Aplana todos los dispositivos de todos los racks en un array plano `TableRowData[]`, agregando `rackId` y `rackName` a cada fila para el contexto.

**Columnas:**
| Columna | Tipo | Editable |
|---|---|---|
| Rack | texto | ✗ |
| Posición | texto (`U${startUnit}`) | ✗ |
| Modelo/Tipo | texto | ✗ |
| Nombre del Equipo | `EditableCell` | ✓ |
| Dirección IP | `EditableCell` | ✓ |
| Dirección MAC | `EditableCell` | ✓ |
| Marca | `EditableCell` | ✓ |
| Consumo (W) | `EditableCell` o "N/A" | ✓ (excepto Patch Panel) |
| Número de Serie | `EditableCell` | ✓ |
| Acciones | botón Quitar | — |

**`EditableCell` — Componente de celda editable:**

```typescript
const EditableCell = ({ getValue, row, column, table }) => {
  const [value, setValue] = useState(getValue());

  // Sincronización: si el valor en el store cambia desde otro lado,
  // lo detecta en el render y sincroniza el estado local (patrón React 18+)
  if (initialValue !== prevInitialValue) {
    setValue(initialValue);
  }

  const onBlur = () => {
    if (validate(value)) {
      table.options.meta.updateData(index, columnId, value);
    } else {
      setError(true); // Muestra borde rojo, NO guarda
    }
  };
};
```

**Validaciones:**
- `customName`: verifica duplicados contra todos los equipos de todos los racks (excepto el propio).
- `ipAddress`: regex de IPv4 válida.
- `macAddress`: regex de MAC `XX:XX:XX:XX:XX:XX`.
- `powerConsumption`: debe ser un número válido o vacío.

**`table.options.meta`**: mecanismo de `@tanstack/react-table` para pasar funciones personalizadas a las celdas:
- `updateData(rowIndex, columnId, value)` → llama a `updateDeviceInRack()`.
- `checkDuplicateName(name, instanceId)` → valida unicidad.
- `removeDevice(rackId, instanceId)` → llama a `removeDeviceFromRack()`.

**Búsqueda Global:**
El `searchTerm` se pasa como `state.globalFilter` a `useReactTable`. El motor de `getFilteredRowModel()` filtra automáticamente sobre todas las columnas.

### `ConnectionTable`

Similar en estructura. Columnas: Origen, Puerto Origen, Destino, Puerto Destino, Tipo Cable, Color (chip de color), Acciones (Editar / Eliminar). Tiene su propio filtro global de búsqueda.

---

## 10. Sistema de Exportación

Archivo: `src/utils/exportUtils.ts`

### Exportar a PNG — `exportElementToPng(elementId, filename)`

Este es el proceso más elaborado del sistema de exportación:

```
1. Obtener el elemento DOM por ID
2. Guardar el estado actual del canvas-area: zoom, width, height
3. Guardar el estado del canvas-viewport: scrollTop, scrollLeft, overflow
4. Neutralizar el zoom: canvasArea.style.zoom = '1'
5. Expandir el viewport: overflow = 'visible', scroll = 0
6. Llamar a html2canvas con:
   - backgroundColor: '#0f172a' (fondo oscuro del tema)
   - scale: 2 (doble resolución)
   - width: element.scrollWidth (ancho total real, no visible)
   - height: element.scrollHeight (alto total real)
   - windowWidth / windowHeight: mismos valores para evitar recorte por viewport
7. Convertir canvas a data URL
8. Disparar descarga del archivo .png
9. [finally] Restaurar zoom, scroll y overflow originales
```

> **¿Por qué se neutraliza el zoom?** La propiedad CSS `zoom` encoge los elementos visualmente pero no sus dimensiones de `scrollWidth`. Si se capturara con zoom activo, la imagen tendría proporciones incorrectas. Al resetear a `zoom: 1`, el elemento vuelve a su tamaño real para la captura.

> **¿Por qué se expande el viewport?** `html2canvas` usa el layout del DOM para calcular qué renderizar. Si el contenedor tiene `overflow: auto`, solo ve el área visible. Al poner `overflow: visible`, todos los racks quedan "dentro" del área de renderizado.

### Exportar CSV — `exportInventoryToCsv` / `exportConnectionsToCsv`

Usa `PapaParse.unparse()` para convertir un array de objetos a CSV. Crea un `Blob`, genera una URL temporal con `URL.createObjectURL()`, simula un click en un `<a>` oculto, y limpia la URL.

### Exportar Excel — `exportAllToExcel`

Usa `SheetJS`. Crea dos hojas de trabajo:
1. **"Inventario"**: todos los equipos de todos los racks con sus propiedades.
2. **"Conexiones"**: todas las conexiones con nombres de equipo resueltos (por `instanceId`).

---

## 11. Gestión de Proyectos (.rack)

Archivo: `src/utils/projectUtils.ts`

### Guardar — `exportProjectToRackFile()`

Lee el estado actual del store con `useDesignerStore.getState()` (acceso fuera de React, disponible en Zustand). Serializa:
```json
{
  "racks": [...],
  "connections": [...],
  "catalog": [...],
  "cableTypes": [...],
  "version": "1.0"
}
```
Descarga como `proyecto-YYYY-MM-DD.rack`.

### Cargar — `importProjectFromRackFile(file: File)`

Lee el archivo con `FileReader`, parsea el JSON, valida que tenga las claves requeridas, y llama a `store.loadProject()`.

### Cargar Ejemplo — `importExampleProject()`

Hace un `fetch('/ejemplo.rack')` al servidor de Vite (el archivo vive en `/public/ejemplo.rack`), parsea y carga igual que el método anterior.

---

## 12. Métricas en Tiempo Real

Calculadas en cada render de `App.tsx` usando `useMemo` implícito (inline, sin memoización). Se actualizan **instantáneamente** al hacer cualquier cambio en el store, ya que Zustand notifica a todos los suscriptores.

| Métrica | Fórmula |
|---|---|
| Gabinetes activos | `racks.length` |
| Equipamiento total | `racks.flatMap(r => r.devices).length` |
| Conexiones activas | `connections.length` |
| U totales | `racks.reduce((acc, r) => acc + r.totalUnits, 0)` |
| U ocupadas | `racks.flatMap(r => r.devices).reduce((acc, d) => acc + d.units, 0)` |
| Capacidad % | `(U ocupadas / U totales) × 100` |
| Potencia (kW) | `(Σ watts_por_equipo) / 1000` |

La barra de capacidad cambia a `var(--led-red)` cuando supera el 80%.

---

## 13. Sistema de Zoom del Lienzo

El zoom se implementa con la propiedad CSS nativa `zoom` (no `transform: scale`).

### ¿Por qué `zoom` y no `transform: scale`?

`transform: scale` solo escala visualmente el elemento pero **no** afecta el modelo de caja del DOM. Esto causaba:
- Las barras de desplazamiento no ajustaban su rango al tamaño real.
- Al hacer zoom out, los bordes del contenido se cortaban.
- `scrollWidth` y `scrollHeight` devolvían valores incorrectos.

Con `zoom: 0.8`, el elemento físicamente ocupa menos espacio y el viewport ajusta sus scrollbars correctamente.

### Rangos de Zoom
- Mínimo: `0.5` (50%)
- Máximo: `1.8` (180%)
- Incremento: `0.1` por click
- Botón `1:1` resetea a `zoom: 1`

El valor de zoom se aplica sobre el `canvas-area` (el contenedor de los racks), no sobre el `canvas-viewport` (el contenedor scrolleable), para que el scroll siga funcionando correctamente.

---

## 14. Flujos Completos de Usuario

### Flujo 1: Agregar un equipo al rack

1. El usuario ve el **Catálogo de Equipos** en el panel lateral.
2. Hace **drag** de un `DraggableDevice` hacia una `RackUnit` vacía en el lienzo.
3. `onDragEnd` valida: ¿cabe en el rack? ¿hay colisión?
4. Si es válido: `addDeviceToRack(rackId, newMountedDevice)` con un `instanceId` único.
5. Zustand actualiza el estado → Zustand notifica a todos los suscriptores → React rerenderiza.
6. `MountedDeviceItem` aparece superpuesto sobre las `RackUnit` en la posición correcta.
7. La tabla de Inventario se actualiza instantáneamente.
8. Las métricas del header (equipos, U ocupadas, potencia) se actualizan.

### Flujo 2: Editar propiedades de un equipo

**Opción A — Desde el rack:**
1. Click en ✏️ del `MountedDeviceItem`.
2. Se abre `EditDeviceModal` con los datos del equipo.
3. El usuario modifica los campos y guarda.
4. `updateDeviceInRack()` reemplaza el objeto del equipo en el store.
5. La tabla y el tooltip se actualizan.

**Opción B — Desde la tabla:**
1. El usuario hace click en cualquier celda editable de la `InventoryTable`.
2. Escribe el nuevo valor.
3. Al perder el foco (blur): se valida, y si es correcto, se llama a `updateDeviceInRack()`.
4. El cambio se refleja inmediatamente en el rack (tooltip) y en la tabla.

### Flujo 3: Registrar una conexión

1. Ir a la pestaña **Conexiones** en el panel inferior.
2. Click en **+ Nueva Conexión**.
3. Seleccionar equipo origen, puerto origen, equipo destino, puerto destino, tipo de cable y color.
4. Click en Guardar Conexión → `addConnection()`.
5. La conexión aparece en la tabla de Conexiones.
6. El contador de conexiones en el header se actualiza.

### Flujo 4: Exportar una imagen completa

1. En la toolbar, clic en pestaña **Exportar Imagen**.
2. Clic en **📸 Exportar Lienzo Completo**.
3. El sistema neutraliza el zoom y expande el viewport.
4. `html2canvas` captura el `#canvas-area-capture` completo.
5. Se descarga `lienzo_completo.png` con todos los racks a escala 1:1, doble resolución.
6. El zoom y scroll se restauran automáticamente.

### Flujo 5: Guardar y recargar un proyecto

1. **Guardar:** Click en 💾 Guardar (.rack) → se descarga `proyecto-YYYY-MM-DD.rack`.
2. **Cargar en otra sesión:** Click en 📂 Abrir (.rack) → seleccionar el archivo `.rack`.
3. `importProjectFromRackFile()` parsea el JSON y llama a `loadProject()`.
4. El store reemplaza todo el estado → React rerenderiza toda la UI.

---

## 15. Estructura de Archivos

```
rack-designer/
├── public/
│   └── ejemplo.rack              ← Proyecto de ejemplo pre-cargado
├── electron/                     ← Configuración de Electron
├── src/
│   ├── main.tsx                  ← Punto de entrada React
│   ├── App.tsx                   ← Shell + Header de métricas
│   ├── App.css                   ← Estilos del App shell
│   ├── index.css                 ← Variables CSS globales (tokens de diseño)
│   │
│   ├── types/
│   │   └── rack.ts               ← Interfaces TypeScript de dominio
│   │
│   ├── store/
│   │   └── useDesignerStore.ts   ← Estado global Zustand
│   │
│   ├── data/
│   │   └── deviceCatalog.ts      ← Catálogo inicial de equipos
│   │
│   ├── pages/
│   │   └── Designer/
│   │       ├── Designer.tsx      ← Vista principal (canvas, toolbar, modales)
│   │       └── Designer.css      ← Layout del diseñador
│   │
│   ├── components/
│   │   ├── Rack/                 ← Gabinete visual
│   │   │   ├── Rack.tsx
│   │   │   └── Rack.css
│   │   ├── RackUnit/             ← Una unidad de rack (droppable)
│   │   │   ├── RackUnit.tsx
│   │   │   └── RackUnit.css
│   │   ├── MountedDeviceItem/    ← Equipo montado (draggable + panel frontal)
│   │   │   ├── MountedDeviceItem.tsx
│   │   │   └── MountedDeviceItem.css
│   │   ├── DeviceLibrary/        ← Panel catálogo lateral
│   │   │   ├── DeviceLibrary.tsx
│   │   │   ├── DraggableDevice.tsx
│   │   │   └── DeviceLibrary.css
│   │   ├── InventoryTable/       ← Tabla de equipos con celdas editables
│   │   │   ├── InventoryTable.tsx
│   │   │   └── InventoryTable.css
│   │   ├── ConnectionTable/      ← Tabla de conexiones
│   │   │   ├── ConnectionTable.tsx
│   │   │   └── ConnectionTable.css
│   │   ├── ConnectionModal/      ← Modal crear/editar conexión
│   │   │   ├── ConnectionModal.tsx
│   │   │   └── ConnectionModal.css
│   │   ├── EditDeviceModal/      ← Modal editar equipo montado
│   │   │   ├── EditDeviceModal.tsx
│   │   │   └── EditDeviceModal.css
│   │   ├── DeviceModal/          ← Modal agregar/editar tipo en catálogo
│   │   │   ├── DeviceModal.tsx
│   │   │   └── DeviceModal.css
│   │   ├── CableTypeModal/       ← Modal agregar tipo de cable
│   │   │   ├── CableTypeModal.tsx
│   │   │   └── CableTypeModal.css
│   │   ├── Card/                 ← Contenedor con título y borde
│   │   │   ├── Card.tsx
│   │   │   └── Card.css
│   │   ├── Button/               ← Botón estilizado (primary/secondary/danger)
│   │   │   ├── Button.tsx
│   │   │   └── Button.css
│   │   ├── Input/                ← Input base estilizado
│   │   │   ├── Input.tsx
│   │   │   └── Input.css
│   │   └── Modal/                ← Wrapper de modal con overlay y animación
│   │       ├── Modal.tsx
│   │       └── Modal.css
│   │
│   └── utils/
│       ├── exportUtils.ts        ← PNG, CSV, Excel
│       ├── projectUtils.ts       ← Guardar/cargar archivos .rack
│       └── validationUtils.ts    ← Validadores de IPv4 y MAC
│
├── ARCHITECTURE.md               ← Diagrama de arquitectura
├── DOCUMENTATION.md              ← Este archivo
├── package.json
└── vite.config.ts
```

---

## Variables CSS Globales (Design Tokens)

Definidas en `src/index.css`:

```css
--bg-base          /* Fondo más oscuro (#0a0f1e) */
--bg-surface       /* Fondo de paneles y cards */
--bg-surface-glass /* Fondo glassmorphism */
--primary-color    /* Azul eléctrico (#3b82f6) */
--text-main        /* Texto principal (blanco) */
--text-muted       /* Texto secundario (gris) */
--text-cyan        /* Acento cian (#06b6d4) */
--border-color     /* Bordes de paneles */
--border-glass     /* Bordes glassmorphism */
--radius-sm/md/lg  /* Bordes redondeados */
--shadow-sm/md/lg  /* Sombras */
--transition-fast/normal /* Duración de animaciones */
--led-red          /* Color LED de alerta (#ef4444) */
```

---

*Documentación generada para el proyecto Rack Designer Inventory — Mayo 2026*
