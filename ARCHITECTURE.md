# 🏗️ Arquitectura — Rack Designer Inventory

## Visión General

Aplicación de escritorio (Electron + Vite + React) para diseño y gestión visual de gabinetes de red en centros de datos.

---

## Stack Tecnológico

| Capa | Tecnología |
|---|---|
| UI Framework | React 18 + TypeScript |
| Estado global | Zustand + Immer + Persist |
| Drag & Drop | @dnd-kit/core |
| Tablas | @tanstack/react-table |
| Empaquetado | Electron + Vite |
| Exportación imagen | html2canvas |
| Exportación datos | PapaParse (CSV) + SheetJS/xlsx (Excel) |
| Estilos | Vanilla CSS + variables CSS custom |

---

## Árbol de Componentes

```
App.tsx  ← Header + Métricas globales en tiempo real
│
│   [Métricas: Gabinetes, Equipamiento, Conexiones, Capacidad %, Potencia kW]
│
└── Designer.tsx  ← Controlador principal de la vista
      ├── DndContext  ← Contexto de arrastrar-y-soltar (dnd-kit)
      │
      ├── [aside] DeviceLibrary  ← Panel lateral izquierdo
      │     ├── Card (título: "Catálogo de Equipos")
      │     ├── Input de búsqueda
      │     ├── Lista de CatalogDevice (draggable)
      │     ├── DeviceModal (agregar tipo de equipo al catálogo)
      │     └── Botón "Agregar equipo al catálogo"
      │
      ├── [main] Canvas  ← Lienzo central de diseño
      │     ├── canvas-toolbar
      │     │     ├── 🏢 [input] roomName  ← editable
      │     │     ├── Pestañas: Proyecto / Exportar Imagen / Exportar Datos
      │     │     ├── Acciones de proyecto: Guardar (.rack), Abrir (.rack), Cargar Ejemplo, Limpiar
      │     │     ├── Acciones de imagen: Exportar Lienzo, Exportar Rack individual
      │     │     ├── Acciones de datos: CSV Inventario, CSV Conexiones, Excel completo
      │     │     └── Controles de Zoom: [-] [%] [+] [1:1]
      │     │
      │     └── canvas-viewport  ← scrolleable, zoom con CSS zoom
      │           └── canvas-area  ← contenedor real de racks
      │                 └── Rack[]  ← uno por rack en el estado
      │                       ├── rack-header: nombre + badge (U totales)
      │                       └── rack-frame > rack-posts
      │                             └── RackUnit[]  ← 1 por cada U del rack
      │                                   └── MountedDeviceItem  ← si hay equipo
      │                                         ├── Chip de tipo
      │                                         ├── Nombre personalizado
      │                                         ├── IP / MAC
      │                                         └── Botón quitar (×)
      │
      ├── [toggle button]  ← Colapsar lienzo / Expandir tabla
      │
      └── [section] bottom-panel  ← Panel inferior con tabs
            ├── Tab: Inventario → InventoryTable
            │     └── Columnas: Rack | Pos | Tipo | Modelo | Nombre | Marca | Serie | IP | MAC | Consumo (W)
            │                   [Todas las celdas son editables inline por doble clic]
            │
            └── Tab: Conexiones → ConnectionTable
                  └── Columnas: Origen | Puerto | Destino | Puerto | Cable | Color | Acciones

      ── Modales (flotantes)
            ├── ConnectionModal  ← Crear / editar conexión entre equipos
            ├── EditDeviceModal  ← Editar propiedades del equipo montado
            │     └── Campos: Nombre, Marca, N° Serie, Consumo (W), IP, MAC
            ├── CableTypeModal   ← Agregar tipo de cable personalizado
            └── DeviceModal      ← Agregar equipo al catálogo

      ── DragOverlay  ← Fantasma visual durante el drag
```

---

## Modelo de Datos (`types/rack.ts`)

```mermaid
classDiagram
    class CatalogDevice {
        +id: string
        +name: string
        +type: DeviceType (string)
        +units: number
        +color: string (hex)
        +powerConsumption?: number
    }

    class MountedDevice {
        +instanceId: string
        +startUnit: number
        +customName?: string
        +ipAddress?: string
        +macAddress?: string
        +brand?: string
        +serialNumber?: string
    }

    class RackData {
        +id: string
        +name: string
        +totalUnits: number
        +devices: MountedDevice[]
    }

    class Connection {
        +id: string
        +sourceDeviceId: string
        +sourcePort: string
        +targetDeviceId: string
        +targetPort: string
        +cableType: CableType (string)
        +color: string
    }

    CatalogDevice <|-- MountedDevice : extends
    RackData "1" *-- "0..*" MountedDevice : contains
    MountedDevice "1" ..o "0..*" Connection : referenced by
```

---

## Estado Global (`useDesignerStore.ts`)

```mermaid
flowchart LR
    subgraph State["📦 Estado (Zustand + Persist)"]
        racks["racks: RackData[]"]
        connections["connections: Connection[]"]
        catalog["catalog: CatalogDevice[]"]
        cableTypes["cableTypes: {id, name}[]"]
        selection["selection: {id, type}"]
        editingDevice["editingMountedDevice"]
        roomName["roomName: string"]
    end

    subgraph Actions["⚙️ Acciones"]
        addRack
        updateRack
        removeRack
        addDeviceToRack
        removeDeviceFromRack
        updateDeviceInRack
        addConnection
        updateConnection
        removeConnection
        addCatalogDevice
        updateCatalogDevice
        addCableType
        setRoomName
        loadProject
        resetStore
    end

    subgraph Persistence["💾 Persistencia (localStorage)"]
        localStorage["rack-designer-storage\n{ racks, connections, catalog, cableTypes, roomName }"]
    end

    State --> Actions
    Actions --> State
    State --> Persistence
```

---

## Flujo de Drag & Drop

```mermaid
sequenceDiagram
    participant U as Usuario
    participant DL as DeviceLibrary
    participant DC as DndContext
    participant RU as RackUnit
    participant S as Store

    U->>DL: Arrastra CatalogDevice
    DL->>DC: onDragStart → setActiveDevice()
    U->>RU: Suelta sobre una unidad libre
    DC->>DC: onDragEnd → validar colisión + límite de U
    DC->>S: addDeviceToRack(rackId, MountedDevice)
    S-->>DC: estado actualizado
    DC->>DC: setActiveDevice(null)
```

---

## Capa de Utilidades

| Archivo | Función |
|---|---|
| `exportUtils.ts` | `exportElementToPng` — captura HTML→PNG (todos los racks, sin recorte de viewport) |
| | `exportInventoryToCsv` — inventario como CSV |
| | `exportConnectionsToCsv` — conexiones como CSV |
| | `exportAllToExcel` — libro Excel con 2 hojas |
| `projectUtils.ts` | `exportProjectToRackFile` — serializa estado → archivo `.rack` (JSON) |
| | `importProjectFromRackFile` — lee `.rack` y restaura estado |
| | `importExampleProject` — carga `/ejemplo.rack` desde el servidor |
| `validationUtils.ts` | Validaciones genéricas (IPs, etc.) |

---

## Flujo de Exportación de Imagen

```mermaid
sequenceDiagram
    participant U as Usuario
    participant EU as exportUtils
    participant CV as canvas-viewport
    participant CA as canvas-area#canvas-area-capture
    participant H as html2canvas

    U->>EU: Click "Exportar Lienzo Completo"
    EU->>CA: zoom=1, width=auto, height=auto
    EU->>CV: scroll=0, overflow=visible
    EU->>H: html2canvas(element, { width: scrollWidth, height: scrollHeight })
    H-->>EU: Canvas PNG completo
    EU->>U: Descarga archivo .png
    EU->>CA: Restaurar zoom original
    EU->>CV: Restaurar scroll y overflow
```

---

## Cálculo de Métricas en Tiempo Real (`App.tsx`)

| Métrica | Lógica |
|---|---|
| **Gabinetes activos** | `racks.length` |
| **Equipamiento** | `racks.flatMap(r => r.devices).length` |
| **Conexiones** | `connections.length` |
| **Capacidad %** | `(Σ units_ocupadas / Σ totalUnits) × 100` |
| **Potencia (kW)** | `Σ dev.powerConsumption` (si definido) `else` estimación por tipo |

> Estimaciones de fallback: Servidor 150W · Switch 120W · Router 160W · Storage 450W · Firewall 180W · UPS 30W · Patch Panel 0W

---

## Estructura de Archivos

```
src/
├── App.tsx                   ← Shell principal + métricas header
├── main.tsx                  ← Entry point React
├── index.css                 ← Variables CSS globales + utilidades
│
├── types/
│   └── rack.ts               ← Interfaces: CatalogDevice, MountedDevice, RackData, Connection
│
├── store/
│   └── useDesignerStore.ts   ← Estado global Zustand (persist en localStorage)
│
├── data/
│   └── deviceCatalog.ts      ← Catálogo inicial de tipos de equipos
│
├── pages/
│   └── Designer/
│       ├── Designer.tsx      ← Vista principal: canvas, toolbar, tablas, modales
│       └── Designer.css      ← Layout del diseñador
│
├── components/
│   ├── Rack/                 ← Gabinete visual 19" con header y unidades
│   ├── RackUnit/             ← Una sola unidad de rack (droppable)
│   ├── MountedDeviceItem/    ← Equipo montado dentro del rack (draggable)
│   ├── DeviceLibrary/        ← Panel catálogo lateral (draggable source)
│   ├── InventoryTable/       ← Tabla @tanstack con celdas editables
│   ├── ConnectionTable/      ← Tabla de conexiones con edición y eliminación
│   ├── ConnectionModal/      ← Modal crear/editar conexión
│   ├── EditDeviceModal/      ← Modal editar propiedades del equipo
│   ├── DeviceModal/          ← Modal agregar equipo al catálogo
│   ├── CableTypeModal/       ← Modal agregar tipo de cable
│   ├── Card/                 ← Contenedor reutilizable con título
│   ├── Button/               ← Botón estilizado (variants: primary/secondary/danger)
│   ├── Input/                ← Input base estilizado
│   └── Modal/                ← Wrapper de modal genérico con overlay
│
└── utils/
    ├── exportUtils.ts        ← PNG, CSV, Excel
    ├── projectUtils.ts       ← Guardar/cargar .rack
    └── validationUtils.ts    ← Validaciones
```
