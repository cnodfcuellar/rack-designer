# Diagrama de Flujo — Rack Designer

## 1. Arquitectura General del Proyecto

```mermaid
graph TB
    subgraph ENTRADA["🌐 Punto de Entrada"]
        HTML["index.html"]
        MAIN["main.tsx"]
        APP["App.tsx"]
    end

    subgraph PAGINA["📄 Página Principal"]
        DESIGNER["Designer.tsx"]
    end

    subgraph SIDEBAR["📦 Barra Lateral"]
        DEVLIB["DeviceLibrary"]
        DRAGDEV["DraggableDevice"]
        DEVMODAL["DeviceModal"]
    end

    subgraph LIENZO["🖥️ Lienzo del Rack"]
        RACK["Rack"]
        RACKUNIT["RackUnit"]
        MOUNTED["MountedDeviceItem"]
        EDITMODAL["EditDeviceModal"]
    end

    subgraph PANEL["📊 Panel Inferior"]
        INVTABLE["InventoryTable"]
        CONNTABLE["ConnectionTable"]
        CONNMODAL["ConnectionModal"]
        CABLEMODAL["CableTypeModal"]
    end

    subgraph ESTADO["🧠 Estado Global"]
        STORE["useDesignerStore\n(Zustand + Immer + Persist)"]
    end

    subgraph UTILIDADES["🔧 Utilidades"]
        EXPORT["exportUtils.ts"]
        PROJECT["projectUtils.ts"]
        VALID["validationUtils.ts"]
    end

    HTML --> MAIN --> APP --> DESIGNER

    DESIGNER --> SIDEBAR
    DESIGNER --> LIENZO
    DESIGNER --> PANEL

    DEVLIB --> DRAGDEV
    DEVLIB --> DEVMODAL

    RACK --> RACKUNIT
    RACK --> MOUNTED
    MOUNTED --> EDITMODAL

    PANEL --> INVTABLE
    PANEL --> CONNTABLE
    CONNTABLE --> CONNMODAL
    DESIGNER --> CABLEMODAL

    SIDEBAR <--> STORE
    LIENZO <--> STORE
    PANEL <--> STORE

    DESIGNER --> EXPORT
    DESIGNER --> PROJECT
    INVTABLE --> VALID
```

---

## 2. Flujo de Datos del Estado (Store)

```mermaid
flowchart LR
    subgraph STORE["🧠 Zustand Store"]
        RACKS["racks[]"]
        CONN["connections[]"]
        CAT["catalog[]"]
        CABLES["cableTypes[]"]
        SEL["selection"]
        EDIT["editingMountedDevice"]
    end

    subgraph PERSIST["💾 Persistencia"]
        LS["localStorage\n(rack-designer-storage)"]
    end

    subgraph FILES["📁 Archivos"]
        RACKFILE[".rack (JSON)"]
        CSV["CSV"]
        XLSX["Excel (.xlsx)"]
        PNG["PNG (Imagen)"]
    end

    STORE <-->|"auto-sync"| LS
    STORE -->|"exportProject"| RACKFILE
    RACKFILE -->|"importProject / loadProject"| STORE
    STORE -->|"exportInventoryToCsv"| CSV
    STORE -->|"exportAllToExcel"| XLSX
    STORE -->|"exportElementToPng"| PNG
```

---

## 3. Flujo de Interacción del Usuario

```mermaid
flowchart TD
    START(("👤 Usuario"))

    START --> A["Crear equipo en Catálogo"]
    START --> B["Arrastrar equipo al Rack"]
    START --> C["Editar equipo montado"]
    START --> D["Crear conexión entre equipos"]
    START --> E["Exportar datos"]
    START --> F["Gestionar Racks"]

    A -->|"DeviceModal"| A1["addCatalogDevice()"]
    A1 --> STORE["🧠 Store"]

    B -->|"DnD: DragStart → DragEnd"| B1{"¿Slot libre?"}
    B1 -->|"Sí"| B2["addDeviceToRack()"]
    B1 -->|"No"| B3["❌ Alerta: Espacio ocupado"]
    B2 --> STORE

    C -->|"Botón ✏️"| C1["setEditingMountedDevice()"]
    C1 --> C2["EditDeviceModal"]
    C2 -->|"Validar nombre único"| C3{"¿Duplicado?"}
    C3 -->|"No"| C4["updateDeviceInRack()"]
    C3 -->|"Sí"| C5["❌ Alerta: Nombre duplicado"]
    C4 --> STORE

    D -->|"ConnectionModal"| D1["addConnection()"]
    D1 --> STORE

    E --> E1["PNG / CSV / Excel"]

    F --> F1["Agregar Rack"]
    F --> F2["Eliminar Rack"]
    F2 -->|"⚠️ Advertencia"| F3["removeRack()\n+ elimina equipos\n+ elimina conexiones"]
    F3 --> STORE
```

---

## 4. Flujo del Drag & Drop

```mermaid
sequenceDiagram
    participant U as 👤 Usuario
    participant DND as DndContext
    participant CAT as Catálogo
    participant RACK as Rack (DropZone)
    participant STORE as 🧠 Store

    U->>CAT: Mantiene presionado un equipo
    Note over DND: PointerSensor (8px) o<br/>TouchSensor (250ms delay)
    CAT->>DND: onDragStart(event)
    DND->>DND: Activa DragOverlay (ghost visual)
    U->>RACK: Arrastra el equipo al slot deseado
    RACK->>DND: onDragEnd(event)
    DND->>DND: Detectar colisión con pointerWithin
    DND->>STORE: addDeviceToRack(rackId, device)
    STORE->>RACK: Re-render con nuevo equipo
```

---

## 5. Estructura de Carpetas

```
rack-designer/
├── public/
│   └── ejemplo.rack          ← Archivo de demostración
├── src/
│   ├── components/
│   │   ├── Button/            ← Botón reutilizable
│   │   ├── CableTypeModal/    ← Modal para tipos de cable
│   │   ├── Card/              ← Contenedor card con glassmorphism
│   │   ├── ConnectionModal/   ← Crear/editar conexiones
│   │   ├── ConnectionTable/   ← Tabla de conexiones
│   │   ├── DeviceLibrary/     ← Catálogo lateral + DraggableDevice
│   │   ├── DeviceModal/       ← Crear/editar equipos del catálogo
│   │   ├── EditDeviceModal/   ← Editar equipo montado (IP, MAC, etc.)
│   │   ├── Input/             ← Input reutilizable
│   │   ├── InventoryTable/    ← Tabla de inventario editable
│   │   ├── Modal/             ← Modal base (portal)
│   │   ├── MountedDeviceItem/ ← Equipo visual dentro del rack
│   │   ├── Rack/              ← Componente del rack completo
│   │   └── RackUnit/          ← Unidad individual (1U)
│   ├── data/
│   │   └── deviceCatalog.ts   ← Catálogo inicial de equipos
│   ├── pages/
│   │   └── Designer/          ← Página principal (layout + DnD)
│   ├── store/
│   │   └── useDesignerStore.ts ← Estado global (Zustand)
│   ├── types/
│   │   └── rack.ts            ← Tipos TypeScript
│   ├── utils/
│   │   ├── exportUtils.ts     ← PNG, CSV, Excel
│   │   ├── projectUtils.ts    ← .rack import/export + ejemplo
│   │   └── validationUtils.ts ← Validación IP y MAC
│   ├── App.tsx                ← Componente raíz
│   ├── main.tsx               ← Punto de entrada
│   └── index.css              ← Variables CSS y estilos base
├── index.html
├── package.json
└── vite.config.ts
```

---

## 6. Modelo de Datos

```mermaid
erDiagram
    CATALOG_DEVICE {
        string id PK
        string name
        string type
        number units
        string color
    }

    RACK_DATA {
        string id PK
        string name
        number totalUnits
    }

    MOUNTED_DEVICE {
        string instanceId PK
        string id FK
        string name
        string type
        number units
        string color
        number startUnit
        string customName
        string brand
        string serialNumber
        string ipAddress
        string macAddress
    }

    CONNECTION {
        string id PK
        string sourceDeviceId FK
        string targetDeviceId FK
        string sourcePort
        string targetPort
        string cableType
        string color
    }

    CABLE_TYPE {
        string id PK
        string name
    }

    RACK_DATA ||--o{ MOUNTED_DEVICE : "contiene"
    CATALOG_DEVICE ||--o{ MOUNTED_DEVICE : "instancia de"
    MOUNTED_DEVICE ||--o{ CONNECTION : "origen"
    MOUNTED_DEVICE ||--o{ CONNECTION : "destino"
    CONNECTION }o--|| CABLE_TYPE : "usa"
```
