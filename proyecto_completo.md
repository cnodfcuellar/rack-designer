# Guía Completa de Reconstitución: Rack Designer App

Esta guía contiene la estructura completa del proyecto, todos sus archivos de configuración y la totalidad del código fuente (TypeScript, CSS, HTML) de la aplicación **Rack Designer App** en su última versión pulida, optimizada y totalmente compatible con **React 19**.

Puedes utilizar este documento único para recrear o migrar el proyecto a cualquier otro IDE (como VS Code, WebStorm) o entorno local.

---

## 🛠️ Instrucciones de Configuración Inicial

Para reconstruir este proyecto en una nueva carpeta vacía en tu computadora, sigue estos pasos:

1. **Crear la estructura de carpetas** de acuerdo con la sección [Estructura del Proyecto](#estructura-del-proyecto).
2. **Crear cada archivo** con su ruta correspondiente y copiar el código suministrado en este documento.
3. **Instalar Node.js** (versión 18 o superior).
4. **Instalar el gestor de paquetes pnpm** (recomendado) ejecutando:
   ```bash
   npm install -g pnpm
   ```
5. **Instalar las dependencias** ejecutando desde la raíz del proyecto:
   ```bash
   pnpm install
   ```
   *(o `npm install` si prefieres no usar pnpm).*
6. **Ejecutar en modo desarrollo:**
   ```bash
   pnpm run dev
   ```
7. **Compilar para producción:**
   ```bash
   pnpm run build
   ```

---

## 📁 Estructura del Proyecto

Crea las carpetas y archivos en esta exacta jerarquía:

```text
rack-designer/
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── public/
│   └── ejemplo.rack (Opcional: archivo JSON generado previamente)
└── src/
    ├── App.css
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   ├── Button/
    │   │   ├── Button.css
    │   │   └── Button.tsx
    │   ├── CableTypeModal/
    │   │   └── CableTypeModal.tsx
    │   ├── Card/
    │   │   ├── Card.css
    │   │   └── Card.tsx
    │   ├── ConnectionModal/
    │   │   ├── ConnectionModal.css
    │   │   └── ConnectionModal.tsx
    │   ├── ConnectionTable/
    │   │   ├── ConnectionTable.css
    │   │   └── ConnectionTable.tsx
    │   ├── DeviceLibrary/
    │   │   ├── DeviceLibrary.css
    │   │   ├── DeviceLibrary.tsx
    │   │   └── DraggableDevice.tsx
    │   ├── DeviceModal/
    │   │   └── DeviceModal.tsx
    │   ├── EditDeviceModal/
    │   │   └── EditDeviceModal.tsx
    │   ├── Input/
    │   │   ├── Input.css
    │   │   └── Input.tsx
    │   ├── InventoryTable/
    │   │   ├── InventoryTable.css
    │   │   └── InventoryTable.tsx
    │   ├── Modal/
    │   │   ├── Modal.css
    │   │   └── Modal.tsx
    │   ├── MountedDeviceItem/
    │   │   ├── MountedDeviceItem.css
    │   │   └── MountedDeviceItem.tsx
    │   ├── Rack/
    │   │   ├── Rack.css
    │   │   └── Rack.tsx
    │   └── RackUnit/
    │       ├── RackUnit.css
    │       └── RackUnit.tsx
    ├── data/
    │   └── deviceCatalog.ts
    ├── store/
    │   └── useDesignerStore.ts
    ├── types/
    │   └── rack.ts
    └── utils/
        ├── exportUtils.ts
        ├── projectUtils.ts
        ├── validationUtils.ts
        └── validationUtils.test.ts
```

---

## ⚙️ Archivos de Configuración de la Raíz

### `package.json`
```json
{
  "name": "rack-designer",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "@dnd-kit/core": "^6.3.1",
    "@dnd-kit/sortable": "^10.0.0",
    "@dnd-kit/utilities": "^3.2.2",
    "@tanstack/react-table": "^8.21.3",
    "@types/papaparse": "^5.5.2",
    "file-saver": "^2.0.5",
    "html2canvas": "^1.4.1",
    "immer": "^11.1.8",
    "papaparse": "^5.5.3",
    "react": "^19.2.6",
    "react-dom": "^19.2.6",
    "xlsx": "^0.18.5",
    "zustand": "^5.0.13"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@playwright/test": "^1.60.0",
    "@testing-library/jest-dom": "^6.9.1",
    "@testing-library/react": "^16.3.2",
    "@types/node": "^24.12.3",
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.1",
    "eslint": "^10.4.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.2",
    "globals": "^17.6.0",
    "prettier": "^3.8.3",
    "typescript": "~6.0.2",
    "typescript-eslint": "^8.59.2",
    "vite": "^8.0.12",
    "vitest": "^4.1.7"
  }
}
```

### `tsconfig.json`
```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

### `tsconfig.app.json`
```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023", "DOM"],
    "module": "esnext",
    "types": ["vite/client"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

### `tsconfig.node.json`
```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023"],
    "module": "esnext",
    "types": ["node"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}
```

### `vite.config.ts`
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})
```

### `eslint.config.js`
```javascript
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
])
```

### `index.html`
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Rack Designer App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### `.gitignore`
```text
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvsca
*.njsproj
*.sln
*.sw?
```

---

## 🎨 Hojas de Estilo Base

### `src/index.css`
```css
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

:root {
  /* Color Palette (Dark Mode Premium) */
  --bg-color: #0f172a;
  --bg-surface: #1e293b;
  --bg-surface-glass: rgba(30, 41, 59, 0.7);
  
  --primary-color: #3b82f6;
  --primary-hover: #2563eb;
  
  --secondary-color: #475569;
  --secondary-hover: #334155;

  --danger-color: #ef4444;
  --danger-hover: #dc2626;

  --text-main: #f8fafc;
  --text-muted: #94a3b8;
  
  --border-color: #334155;
  --border-glass: rgba(255, 255, 255, 0.1);

  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  --shadow-glow: 0 0 15px rgba(59, 130, 246, 0.5);

  /* Radii */
  --radius-sm: 0.375rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;

  /* Transitions */
  --transition-fast: 150ms ease-in-out;
  --transition-normal: 250ms ease-in-out;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Outfit', sans-serif;
  background-color: var(--bg-color);
  color: var(--text-main);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  min-height: 100vh;
}

.app-container {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

/* Glassmorphism Helper */
.glass {
  background: var(--bg-surface-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--border-glass);
}

/* Responsive Base */
@media (max-width: 900px) {
  .app-container {
    padding: 0.75rem;
    max-width: 100%;
  }
}

@media (max-width: 480px) {
  .app-container {
    padding: 0.5rem;
  }
}
```

### `src/App.css`
```css
.app-header {
  text-align: center;
  margin-bottom: 3rem;
}

.app-header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 0.5rem;
  text-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
}

.subtitle {
  font-size: 1.125rem;
  color: var(--text-muted);
}

.showcase-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.component-group {
  display: flex;
  gap: 1rem;
}

.component-group.row {
  flex-direction: row;
  flex-wrap: wrap;
}

.component-group.col {
  flex-direction: column;
}
```

---

## 🔑 Estructura de Datos y Estado Global

### `src/types/rack.ts`
```typescript
export type DeviceType = string;

export interface CatalogDevice {
  id: string;
  name: string;
  type: DeviceType;
  units: number; // Altura en U
  color: string; // Color hexadecimal
}

// Para cuando coloquemos un dispositivo en el rack
export interface MountedDevice extends CatalogDevice {
  instanceId: string; // ID único para la instancia en el rack
  startUnit: number;  // La U base donde está montado
  customName?: string;
  ipAddress?: string;
  macAddress?: string;
  brand?: string;
  serialNumber?: string;
}

export interface RackData {
  id: string;
  name: string;
  totalUnits: number;
  devices: MountedDevice[];
}

export type CableType = string;

export interface Connection {
  id: string;
  sourceDeviceId: string;
  sourcePort: string;
  targetDeviceId: string;
  targetPort: string;
  cableType: CableType;
  color: string;
}
```

### `src/data/deviceCatalog.ts`
```typescript
import type { CatalogDevice } from '../types/rack';

export const DEVICE_CATALOG: CatalogDevice[] = [
  { id: 'dev-sw-1', name: 'Switch Core', type: 'switch', units: 1, color: '#3b82f6' },
  { id: 'dev-fw-1', name: 'Firewall', type: 'firewall', units: 1, color: '#ef4444' },
  { id: 'dev-pp-1', name: 'Patch Panel', type: 'patch_panel', units: 1, color: '#eab308' },
  { id: 'dev-rt-1', name: 'Router', type: 'router', units: 1, color: '#22c55e' },
  { id: 'dev-st-1', name: 'Storage Array', type: 'storage', units: 2, color: '#8b5cf6' },
  { id: 'dev-up-1', name: 'UPS System', type: 'ups', units: 3, color: '#f97316' },
];
```

### `src/store/useDesignerStore.ts`
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { produce } from 'immer';
import type { RackData, MountedDevice, Connection, CatalogDevice } from '../types/rack';
import { DEVICE_CATALOG } from '../data/deviceCatalog';

const DEFAULT_CABLE_TYPES = [
  { id: 'cat6', name: 'Cat6 (Cobre)' },
  { id: 'fiber', name: 'Fibra Óptica' },
  { id: 'power', name: 'Cable de Energía' },
  { id: 'twinax', name: 'Twinax (DAC)' }
];

export interface SelectionState {
  id: string | null;
  type: 'rack' | 'device' | null;
}

export interface DesignerState {
  racks: RackData[];
  connections: Connection[];
  catalog: CatalogDevice[];
  cableTypes: { id: string; name: string }[];
  selection: SelectionState;
  editingMountedDevice: { rackId: string; device: MountedDevice } | null;

  // Actions
  addRack: (rack: RackData) => void;
  updateRack: (rackId: string, updates: Partial<RackData>) => void;
  removeRack: (rackId: string) => void;
  addDeviceToRack: (rackId: string, device: MountedDevice) => void;
  removeDeviceFromRack: (rackId: string, deviceInstanceId: string) => void;
  updateDeviceInRack: (rackId: string, device: MountedDevice) => void;
  setActiveSelection: (id: string | null, type: 'rack' | 'device' | null) => void;
  setEditingMountedDevice: (data: { rackId: string; device: MountedDevice } | null) => void;
  
  // Connections & Catalog
  addConnection: (connection: Connection) => void;
  updateConnection: (connection: Connection) => void;
  removeConnection: (connectionId: string) => void;
  addCatalogDevice: (device: CatalogDevice) => void;
  updateCatalogDevice: (deviceId: string, updates: Partial<CatalogDevice>) => void;
  addCableType: (id: string, name: string) => void;

  // Project
  loadProject: (data: Partial<DesignerState>) => void;
  resetStore: () => void;
}

export const useDesignerStore = create<DesignerState>()(
  persist(
    (set) => ({
      racks: [],
      connections: [],
      catalog: DEVICE_CATALOG,
      cableTypes: DEFAULT_CABLE_TYPES,
      selection: { id: null, type: null },
      editingMountedDevice: null,

      addRack: (rack) => set(produce((state: DesignerState) => {
        state.racks.push(rack);
      })),

      removeRack: (rackId) => set(produce((state: DesignerState) => {
        const rackIndex = state.racks.findIndex(r => r.id === rackId);
        if (rackIndex > -1) {
          const rackToDelete = state.racks[rackIndex];
          const deviceIds = new Set(rackToDelete.devices.map(d => d.instanceId));
          
          // Eliminar todas las conexiones que toquen alguno de los dispositivos de este rack
          state.connections = state.connections.filter(c => 
            !deviceIds.has(c.sourceDeviceId) && !deviceIds.has(c.targetDeviceId)
          );
          
          // Limpiar la selección activa si corresponde a este rack o a sus dispositivos
          if (state.selection.id === rackId || (state.selection.id && deviceIds.has(state.selection.id))) {
            state.selection = { id: null, type: null };
          }
          
          // Finalmente, eliminar el rack
          state.racks.splice(rackIndex, 1);
        }
      })),

      updateRack: (rackId, updates) => set(produce((state: DesignerState) => {
        const index = state.racks.findIndex(r => r.id === rackId);
        if (index !== -1) {
          state.racks[index] = { ...state.racks[index], ...updates };
        }
      })),

      addDeviceToRack: (rackId, device) => set(produce((state: DesignerState) => {
        const rack = state.racks.find(r => r.id === rackId);
        if (rack) {
          rack.devices.push(device);
        }
      })),

      removeDeviceFromRack: (rackId, deviceInstanceId) => set(produce((state: DesignerState) => {
        const rack = state.racks.find(r => r.id === rackId);
        if (rack) {
          rack.devices = rack.devices.filter(d => d.instanceId !== deviceInstanceId);
          if (state.selection.id === deviceInstanceId) {
            state.selection = { id: null, type: null };
          }
          // También debemos borrar cualquier conexión asociada a este equipo
          state.connections = state.connections.filter(
            c => c.sourceDeviceId !== deviceInstanceId && c.targetDeviceId !== deviceInstanceId
          );
        }
      })),

      updateDeviceInRack: (rackId, device) => set(produce((state: DesignerState) => {
        const rack = state.racks.find(r => r.id === rackId);
        if (rack) {
          const index = rack.devices.findIndex(d => d.instanceId === device.instanceId);
          if (index !== -1) {
            rack.devices[index] = device;
          }
        }
      })),

      setActiveSelection: (id, type) => set(produce((state: DesignerState) => {
        state.selection = { id, type };
      })),

      setEditingMountedDevice: (data) => set(produce((state: DesignerState) => {
        state.editingMountedDevice = data;
      })),

      addConnection: (connection) => set(produce((state: DesignerState) => {
        state.connections.push(connection);
      })),

      updateConnection: (connection) => set(produce((state: DesignerState) => {
        const index = state.connections.findIndex(c => c.id === connection.id);
        if (index !== -1) {
          state.connections[index] = connection;
        }
      })),

      removeConnection: (connectionId) => set(produce((state: DesignerState) => {
        state.connections = state.connections.filter(c => c.id !== connectionId);
      })),

      resetStore: () => set({
        racks: [],
        connections: [],
        catalog: DEVICE_CATALOG,
        cableTypes: DEFAULT_CABLE_TYPES,
        selection: { id: null, type: null }
      }),

      addCatalogDevice: (device) => set(produce((state: DesignerState) => {
        state.catalog.push(device);
      })),

      updateCatalogDevice: (deviceId, updates) => set(produce((state: DesignerState) => {
        const index = state.catalog.findIndex(d => d.id === deviceId);
        if (index !== -1) {
          state.catalog[index] = { ...state.catalog[index], ...updates };
        }
      })),

      addCableType: (id, name) => set(produce((state: DesignerState) => {
        if (!state.cableTypes.find(c => c.id === id)) {
          state.cableTypes.push({ id, name });
        }
      })),

      loadProject: (data) => set(produce((state: DesignerState) => {
        if (data.racks) state.racks = data.racks;
        if (data.connections) state.connections = data.connections;
        if (data.catalog) state.catalog = data.catalog;
        if (data.cableTypes) state.cableTypes = data.cableTypes;
        state.selection = { id: null, type: null };
      })),
    }),
    {
      name: 'rack-designer-storage',
      partialize: (state) => ({ 
        racks: state.racks, 
        connections: state.connections,
        catalog: state.catalog,
        cableTypes: state.cableTypes
      }),
    }
  )
);
```

---

## 🛠️ Archivos de Utilidad y Auxiliares

### `src/utils/validationUtils.ts`
```typescript
export const isValidIPv4 = (ip: string): boolean => {
  const regex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return regex.test(ip);
};

export const isValidMAC = (mac: string): boolean => {
  const regex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
  return regex.test(mac);
};
```

### `src/utils/validationUtils.test.ts`
```typescript
import { describe, it, expect } from 'vitest';
import { isValidIPv4, isValidMAC } from './validationUtils';

describe('validationUtils', () => {
  describe('isValidIPv4', () => {
    it('debería retornar true para IPs válidas', () => {
      expect(isValidIPv4('192.168.1.1')).toBe(true);
      expect(isValidIPv4('10.0.0.5')).toBe(true);
      expect(isValidIPv4('255.255.255.255')).toBe(true);
      expect(isValidIPv4('0.0.0.0')).toBe(true);
    });

    it('debería retornar false para IPs inválidas', () => {
      expect(isValidIPv4('256.1.1.1')).toBe(false);
      expect(isValidIPv4('192.168.1')).toBe(false);
      expect(isValidIPv4('hola.mundo.1.1')).toBe(false);
      expect(isValidIPv4('192.168.1.999')).toBe(false);
    });
  });

  describe('isValidMAC', () => {
    it('debería retornar true para direcciones MAC válidas', () => {
      expect(isValidMAC('00:1A:2B:3C:4D:5E')).toBe(true);
      expect(isValidMAC('00-1A-2B-3C-4D-5E')).toBe(true);
      expect(isValidMAC('a1:b2:c3:d4:e5:f6')).toBe(true);
    });

    it('debería retornar false para direcciones MAC inválidas', () => {
      expect(isValidMAC('00:1A:2B:3C:4D')).toBe(false);
      expect(isValidMAC('00:1A:2B:3C:4D:5E:6F')).toBe(false);
      expect(isValidMAC('XX:YY:ZZ:11:22:33')).toBe(false);
      expect(isValidMAC('001A2B3C4D5E')).toBe(false);
    });
  });
});
```

### `src/utils/projectUtils.ts`
```typescript
import { useDesignerStore } from '../store/useDesignerStore';

export const exportProjectToRackFile = () => {
  const state = useDesignerStore.getState();
  const projectData = {
    racks: state.racks,
    connections: state.connections,
    catalog: state.catalog,
    cableTypes: state.cableTypes,
    version: '1.0'
  };

  const jsonString = JSON.stringify(projectData, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `proyecto-${new Date().toISOString().split('T')[0]}.rack`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const importProjectFromRackFile = (file: File): Promise<void> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const projectData = JSON.parse(content);
        
        // Validación básica
        if (!projectData.racks || !projectData.connections || !projectData.catalog || !projectData.cableTypes) {
          throw new Error('El archivo no es un proyecto .rack válido.');
        }

        const loadProject = useDesignerStore.getState().loadProject;
        loadProject({
          racks: projectData.racks,
          connections: projectData.connections,
          catalog: projectData.catalog,
          cableTypes: projectData.cableTypes
        });
        
        resolve();
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Error leyendo el archivo'));
    reader.readAsText(file);
  });
};

export const importExampleProject = async (): Promise<void> => {
  try {
    const response = await fetch('/ejemplo.rack');
    if (!response.ok) throw new Error('No se pudo descargar el archivo de ejemplo.');
    
    const projectData = await response.json();
    
    // Validación básica
    if (!projectData.racks || !projectData.connections || !projectData.catalog || !projectData.cableTypes) {
      throw new Error('El archivo de ejemplo está corrupto.');
    }

    const loadProject = useDesignerStore.getState().loadProject;
    loadProject({
      racks: projectData.racks,
      connections: projectData.connections,
      catalog: projectData.catalog,
      cableTypes: projectData.cableTypes
    });
  } catch (error) {
    console.error('Error cargando ejemplo:', error);
    throw error;
  }
};
```

### `src/utils/exportUtils.ts`
```typescript
import html2canvas from 'html2canvas';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import type { Connection, RackData } from '../types/rack';

export const exportElementToPng = async (elementId: string, filename: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  // Buscar el lienzo de captura para remover temporalmente el zoom
  const canvasArea = document.getElementById('canvas-area-capture');
  let originalTransform = '';
  let originalWidth = '';
  let originalHeight = '';

  if (canvasArea) {
    originalTransform = canvasArea.style.transform;
    originalWidth = canvasArea.style.width;
    originalHeight = canvasArea.style.height;

    // Remover zoom para que la captura sea perfecta a escala 1:1
    canvasArea.style.transform = 'none';
    canvasArea.style.width = 'auto';
    canvasArea.style.height = 'auto';
  }

  try {
    const canvas = await html2canvas(element, {
      backgroundColor: '#0f172a', // Mantener fondo oscuro para concordancia con el tema
      scale: 2, // Mejor resolución para el PNG
      useCORS: true,
      logging: false,
    });

    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = image;
    link.download = `${filename}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error('Error exportando a PNG:', error);
    alert('Hubo un error al exportar la imagen.');
  } finally {
    // Restaurar siempre el zoom original
    if (canvasArea) {
      canvasArea.style.transform = originalTransform;
      canvasArea.style.width = originalWidth;
      canvasArea.style.height = originalHeight;
    }
  }
};

export const exportInventoryToCsv = (racks: RackData[]) => {
  const data = racks.flatMap(rack => 
    rack.devices.map(d => ({
      Rack: rack.name,
      'Posición (U)': d.startUnit,
      Tipo: d.type,
      Modelo: d.name,
      'Nombre Asignado': d.customName || '',
      Marca: d.brand || '',
      'Número de Serie': d.serialNumber || '',
      IP: d.ipAddress || '',
      MAC: d.macAddress || ''
    }))
  );

  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'inventario_equipos.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportConnectionsToCsv = (connections: Connection[], racks: RackData[]) => {
  const allDevices = racks.flatMap(r => r.devices);
  
  const getDeviceName = (instanceId: string) => {
    const d = allDevices.find(dev => dev.instanceId === instanceId);
    return d ? (d.customName || d.name) : 'Desconocido';
  };

  const data = connections.map(conn => ({
    Origen: getDeviceName(conn.sourceDeviceId),
    'Puerto Origen': conn.sourcePort,
    Destino: getDeviceName(conn.targetDeviceId),
    'Puerto Destino': conn.targetPort,
    'Tipo de Cable': conn.cableType,
    Color: conn.color
  }));

  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'conexiones_rack.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportAllToExcel = (racks: RackData[], connections: Connection[]) => {
  // Inventario
  const inventoryData = racks.flatMap(rack => 
    rack.devices.map(d => ({
      Rack: rack.name,
      'Posición (U)': d.startUnit,
      Tipo: d.type,
      Modelo: d.name,
      'Nombre Asignado': d.customName || '',
      Marca: d.brand || '',
      'Número de Serie': d.serialNumber || '',
      IP: d.ipAddress || '',
      MAC: d.macAddress || ''
    }))
  );

  // Conexiones
  const allDevices = racks.flatMap(r => r.devices);
  const getDeviceName = (instanceId: string) => {
    const d = allDevices.find(dev => dev.instanceId === instanceId);
    return d ? (d.customName || d.name) : 'Desconocido';
  };

  const connectionsData = connections.map(conn => ({
    Origen: getDeviceName(conn.sourceDeviceId),
    'Puerto Origen': conn.sourcePort,
    Destino: getDeviceName(conn.targetDeviceId),
    'Puerto Destino': conn.targetPort,
    'Tipo de Cable': conn.cableType,
    Color: conn.color
  }));

  // Crear hojas
  const wsInventory = XLSX.utils.json_to_sheet(inventoryData);
  const wsConnections = XLSX.utils.json_to_sheet(connectionsData);

  // Crear libro
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsInventory, "Inventario");
  XLSX.utils.book_append_sheet(wb, wsConnections, "Conexiones");

  // Exportar
  XLSX.writeFile(wb, "reporte_centro_de_datos.xlsx");
};
```

---

## 🧩 Componentes Reutilizables de Presentación

### `src/components/Button/Button.tsx`
```typescript
import React from 'react';
import './Button.css';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  children, 
  className = '', 
  ...props 
}) => {
  return (
    <button 
      className={`btn btn-${variant} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};
```

### `src/components/Button/Button.css`
```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1.25rem;
  font-family: inherit;
  font-weight: 500;
  font-size: 1rem;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  outline: none;
  min-height: 2.5rem;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn:active:not(:disabled) {
  transform: scale(0.96);
}

.btn-primary {
  background-color: var(--primary-color);
  color: #fff;
  box-shadow: var(--shadow-sm);
}
.btn-primary:hover:not(:disabled) {
  background-color: var(--primary-hover);
  box-shadow: var(--shadow-glow);
}

.btn-secondary {
  background-color: var(--secondary-color);
  color: var(--text-main);
}
.btn-secondary:hover:not(:disabled) {
  background-color: var(--secondary-hover);
}

.btn-danger {
  background-color: var(--danger-color);
  color: #fff;
}
.btn-danger:hover:not(:disabled) {
  background-color: var(--danger-hover);
}
```

### `src/components/Card/Card.tsx`
```typescript
import React from 'react';
import './Card.css';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title }) => {
  return (
    <div className={`card glass ${className}`}>
      {title && <h3 className="card-title">{title}</h3>}
      <div className="card-content">
        {children}
      </div>
    </div>
  );
};
```

### `src/components/Card/Card.css`
```css
.card {
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  box-shadow: var(--shadow-md);
  transition: transform var(--transition-normal), box-shadow var(--transition-normal);
  display: flex;
  flex-direction: column;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.card-title {
  margin-bottom: 1.25rem;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-main);
  border-bottom: 1px solid var(--border-glass);
  padding-bottom: 0.75rem;
}

.card-content {
  flex-grow: 1;
}
```

### `src/components/Input/Input.tsx`
```typescript
import React, { useId } from 'react';
import './Input.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', id, ...props }) => {
  const reactId = useId();
  const inputId = id || reactId;

  return (
    <div className={`input-wrapper ${className}`}>
      {label && <label htmlFor={inputId} className="input-label">{label}</label>}
      <input 
        id={inputId}
        className={`input-field ${error ? 'input-error' : ''}`} 
        {...props} 
      />
      {error && <span className="input-error-text">{error}</span>}
    </div>
  );
};
```

### `src/components/Input/Input.css`
```css
.input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  width: 100%;
}

.input-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-muted);
}

.input-field {
  width: 100%;
  padding: 0.5rem 0.75rem;
  font-family: inherit;
  font-size: 1rem;
  background-color: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-main);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}

.input-field::placeholder {
  color: var(--text-muted);
  opacity: 0.7;
}

.input-field:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.25);
}

.input-error {
  border-color: var(--danger-color);
}

.input-error:focus {
  border-color: var(--danger-color);
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.25);
}

.input-error-text {
  font-size: 0.75rem;
  color: var(--danger-color);
  margin-top: 0.125rem;
}
```

### `src/components/Modal/Modal.tsx`
```typescript
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../Button/Button';
import './Modal.css';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container glass" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close-btn" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {children}
        </div>
        <div className="modal-footer">
          <Button variant="secondary" onClick={onClose}>Cerrar</Button>
        </div>
      </div>
    </div>,
    document.getElementById('root') as HTMLElement
  );
};
```

### `src/components/Modal/Modal.css`
```css
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(15, 23, 42, 0.7);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 200ms ease-out;
}

.modal-container {
  width: 100%;
  max-width: 500px;
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  animation: slideUp 300ms cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  margin: 1rem;
}

.modal-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border-glass);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-main);
}

.modal-close-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 1.5rem;
  cursor: pointer;
  transition: color var(--transition-fast);
  line-height: 1;
}

.modal-close-btn:hover {
  color: var(--danger-color);
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  padding: 1.25rem 1.5rem;
  border-top: 1px solid var(--border-glass);
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* ========================================================
   Responsive / Mobile Styles
   ======================================================== */
@media (max-width: 900px) {
  .modal-container {
    max-width: calc(100% - 1rem);
    margin: 0.5rem;
    max-height: 90vh;
    overflow-y: auto;
  }

  .modal-header {
    padding: 1rem;
  }

  .modal-header h2 {
    font-size: 1.05rem;
  }

  .modal-body {
    padding: 1rem;
  }

  .modal-footer {
    padding: 1rem;
  }
}

@media (max-width: 480px) {
  .modal-overlay {
    align-items: flex-end;
  }

  .modal-container {
    max-width: 100%;
    margin: 0;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    max-height: 85vh;
    animation: slideUpMobile 300ms cubic-bezier(0.16, 1, 0.3, 1);
  }
}

@keyframes slideUpMobile {
  from { opacity: 0; transform: translateY(100%); }
  to { opacity: 1; transform: translateY(0); }
}
```

---

## 🎛️ Modales Específicos de Configuración

### `src/components/CableTypeModal/CableTypeModal.tsx`
```typescript
import React, { useState } from 'react';
import { Modal } from '../Modal/Modal';
import { Button } from '../Button/Button';
import { useDesignerStore } from '../../store/useDesignerStore';

interface CableTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CableTypeModal: React.FC<CableTypeModalProps> = ({ isOpen, onClose }) => {
  const addCableType = useDesignerStore(state => state.addCableType);
  const [name, setName] = useState('');

  const handleSave = () => {
    if (!name.trim()) {
      alert('El nombre no puede estar vacío.');
      return;
    }
    
    // Generar un ID simple basado en el nombre
    const id = name.trim().toLowerCase().replace(/\s+/g, '_');
    addCableType(id, name.trim());
    
    setName('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nuevo Tipo de Cable">
      <div className="connection-form">
        <div className="form-group">
          <label>Nombre del Tipo de Cable</label>
          <input 
            type="text" 
            placeholder="Ej. Cable Coaxial, HDMI..." 
            value={name} 
            onChange={e => setName(e.target.value)} 
            className="form-select" 
            style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
          />
        </div>
        
        <div className="form-actions" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" onClick={handleSave}>Crear Tipo</Button>
        </div>
      </div>
    </Modal>
  );
};
```

### `src/components/ConnectionModal/ConnectionModal.tsx`
```typescript
import React, { useState } from 'react';
import { Modal } from '../Modal/Modal';
import { Button } from '../Button/Button';
import { useDesignerStore } from '../../store/useDesignerStore';
import type { CableType } from '../../types/rack';
import './ConnectionModal.css';

interface ConnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingConnectionId?: string | null;
}

export const ConnectionModal: React.FC<ConnectionModalProps> = ({ isOpen, onClose, editingConnectionId }) => {
  const racks = useDesignerStore(state => state.racks);
  const addConnection = useDesignerStore(state => state.addConnection);
  const updateConnection = useDesignerStore(state => state.updateConnection);
  const connections = useDesignerStore(state => state.connections);
  const cableTypesList = useDesignerStore(state => state.cableTypes);

  const conn = editingConnectionId ? connections.find(c => c.id === editingConnectionId) : null;

  const [sourceId, setSourceId] = useState(conn ? conn.sourceDeviceId : '');
  const [sourcePort, setSourcePort] = useState(conn && conn.sourcePort !== 'N/A' ? conn.sourcePort : '');
  const [targetId, setTargetId] = useState(conn ? conn.targetDeviceId : '');
  const [targetPort, setTargetPort] = useState(conn && conn.targetPort !== 'N/A' ? conn.targetPort : '');
  const [cableType, setCableType] = useState<CableType>(conn ? conn.cableType : 'cat6');
  const [color, setColor] = useState(conn ? conn.color : '#3b82f6'); 

  const allDevices = racks.flatMap(rack => rack.devices);

  const handleSave = () => {
    if (!sourceId || !targetId) {
      alert('Debes seleccionar un origen y un destino.');
      return;
    }
    if (sourceId === targetId) {
      alert('Un equipo no puede conectarse a sí mismo.');
      return;
    }

    const connectionData = {
      id: editingConnectionId || `conn-${Date.now()}`,
      sourceDeviceId: sourceId,
      sourcePort: sourcePort.trim() || 'N/A',
      targetDeviceId: targetId,
      targetPort: targetPort.trim() || 'N/A',
      cableType,
      color
    };

    if (editingConnectionId) {
      updateConnection(connectionData);
    } else {
      addConnection(connectionData);
    }

    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingConnectionId ? "Editar Conexión" : "Nueva Conexión"}>
      <div className="connection-form">
        <div className="form-row">
          <div className="form-group" style={{ flex: 2 }}>
            <label>Equipo Origen</label>
            <select value={sourceId} onChange={e => setSourceId(e.target.value)} className="form-select">
              <option value="">-- Seleccionar Origen --</option>
              {allDevices.map(d => (
                <option key={`src-${d.instanceId}`} value={d.instanceId}>
                  {d.customName || d.name} (U{d.startUnit})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Puerto Origen</label>
            <input type="text" placeholder="Ej. eth0, Fa0/1" value={sourcePort} onChange={e => setSourcePort(e.target.value)} className="form-select" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group" style={{ flex: 2 }}>
            <label>Equipo Destino</label>
            <select value={targetId} onChange={e => setTargetId(e.target.value)} className="form-select">
              <option value="">-- Seleccionar Destino --</option>
              {allDevices.map(d => (
                <option key={`tgt-${d.instanceId}`} value={d.instanceId}>
                  {d.customName || d.name} (U{d.startUnit})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Puerto Destino</label>
            <input type="text" placeholder="Ej. eth0, Fa0/1" value={targetPort} onChange={e => setTargetPort(e.target.value)} className="form-select" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group" style={{ flex: 1 }}>
            <label>Tipo de Cable</label>
            <select value={cableType} onChange={e => setCableType(e.target.value)} className="form-select">
              {cableTypesList.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Color del Cable</label>
            <input type="color" value={color} onChange={e => setColor(e.target.value)} className="form-color" />
          </div>
        </div>

        <div className="form-actions">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" onClick={handleSave}>
            {editingConnectionId ? 'Guardar Cambios' : 'Crear Conexión'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
```

### `src/components/ConnectionModal/ConnectionModal.css`
```css
.connection-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  margin-top: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.form-group label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-muted);
}

.form-row {
  display: flex;
  gap: 1rem;
}

.form-select, .form-color {
  width: 100%;
  padding: 0.75rem 1rem;
  background-color: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--text-main);
  font-family: inherit;
  font-size: 0.95rem;
  transition: all var(--transition-fast);
}

.form-select:focus, .form-color:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
}

.form-select option {
  background-color: var(--bg-surface);
  color: var(--text-main);
}

.form-color {
  padding: 0.25rem;
  height: 44px;
  cursor: pointer;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}
```

### `src/components/DeviceModal/DeviceModal.tsx`
```typescript
import React, { useState } from 'react';
import { Modal } from '../Modal/Modal';
import { Button } from '../Button/Button';
import { useDesignerStore } from '../../store/useDesignerStore';
import type { CatalogDevice } from '../../types/rack';

interface DeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  editDevice?: CatalogDevice | null;
}

export const DeviceModal: React.FC<DeviceModalProps> = ({ isOpen, onClose, editDevice }) => {
  const addCatalogDevice = useDesignerStore(state => state.addCatalogDevice);
  const updateCatalogDevice = useDesignerStore(state => state.updateCatalogDevice);
  const catalog = useDesignerStore(state => state.catalog);
  
  const [name, setName] = useState(editDevice ? editDevice.name : '');
  const [type, setType] = useState(editDevice ? editDevice.type : 'server');
  const [units, setUnits] = useState<number>(editDevice ? editDevice.units : 1);
  const [color, setColor] = useState(editDevice && editDevice.color ? editDevice.color : '#3b82f6');

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      alert('El nombre del equipo es requerido.');
      return;
    }
    
    const isDuplicate = catalog.some(d => d.name.toLowerCase() === trimmedName.toLowerCase() && d.id !== editDevice?.id);
    if (isDuplicate) {
      alert('Ya existe un equipo en el catálogo con ese nombre exacto.');
      return;
    }

    if (units < 1 || units > 20) {
      alert('Las unidades (U) deben estar entre 1 y 20.');
      return;
    }
    
    if (editDevice) {
      updateCatalogDevice(editDevice.id, {
        name: trimmedName,
        type: type,
        units: units,
        color: color
      });
    } else {
      addCatalogDevice({
        id: `dev-${Date.now()}`,
        name: trimmedName,
        type: type,
        units: units,
        color: color
      });
    }
    
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editDevice ? "Editar Equipo de Catálogo" : "Nuevo Equipo para el Catálogo"}>
      <div className="connection-form">
        <div className="form-group">
          <label>Nombre del Equipo</label>
          <input 
            type="text" 
            placeholder="Ej. Servidor Dell PowerEdge" 
            value={name} 
            onChange={e => setName(e.target.value)} 
            className="form-select" 
            style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
          />
        </div>
        
        <div className="form-row">
          <div className="form-group" style={{ flex: 1 }}>
            <label>Tipo (Categoría)</label>
            <input 
              type="text" 
              placeholder="Ej. server, router..." 
              value={type} 
              onChange={e => setType(e.target.value.toLowerCase())} 
              className="form-select"
              style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
            />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Altura (Unidades U)</label>
            <input 
              type="number" 
              min={1} 
              max={20} 
              value={units} 
              onChange={e => setUnits(parseInt(e.target.value) || 1)} 
              className="form-select"
              style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Color en Rack</label>
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="form-color" />
        </div>

        <div className="form-actions" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" onClick={handleSave}>
            {editDevice ? 'Guardar Cambios' : 'Agregar al Catálogo'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
```

### `src/components/EditDeviceModal/EditDeviceModal.tsx`
```typescript
import React, { useState } from 'react';
import { Modal } from '../Modal/Modal';
import { Button } from '../Button/Button';
import { useDesignerStore } from '../../store/useDesignerStore';
import type { MountedDevice } from '../../types/rack';

interface EditDeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  device: MountedDevice | null;
  rackId: string | null;
}

export const EditDeviceModal: React.FC<EditDeviceModalProps> = ({ isOpen, onClose, device, rackId }) => {
  const updateDeviceInRack = useDesignerStore(state => state.updateDeviceInRack);
  const racks = useDesignerStore(state => state.racks);
  
  const [customName, setCustomName] = useState(device?.customName || '');
  const [brand, setBrand] = useState(device?.brand || '');
  const [serialNumber, setSerialNumber] = useState(device?.serialNumber || '');
  const [ipAddress, setIpAddress] = useState(device?.ipAddress || '');
  const [macAddress, setMacAddress] = useState(device?.macAddress || '');

  const handleSave = () => {
    if (!device || !rackId) return;

    const newCustomName = customName.trim();
    if (newCustomName !== '') {
      const isDuplicate = racks.some(r => r.devices.some(d => d.customName?.toLowerCase() === newCustomName.toLowerCase() && d.instanceId !== device.instanceId));
      if (isDuplicate) {
        alert('Ya existe un equipo con ese Nombre Asignado.');
        return;
      }
    }

    updateDeviceInRack(rackId, {
      ...device,
      customName: customName.trim(),
      brand: brand.trim(),
      serialNumber: serialNumber.trim(),
      ipAddress: ipAddress.trim(),
      macAddress: macAddress.trim()
    });
    
    onClose();
  };

  if (!device) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Editar Propiedades: ${device.name}`}>
      <div className="connection-form">
        <div className="form-group">
          <label>Nombre Asignado (Custom Name)</label>
          <input 
            type="text" 
            placeholder="Ej. Servidor BD Principal" 
            value={customName} 
            onChange={e => setCustomName(e.target.value)} 
            className="form-select" 
            style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
          />
        </div>
        
        <div className="form-row">
          <div className="form-group" style={{ flex: 1 }}>
            <label>Marca</label>
            <input 
              type="text" 
              placeholder="Ej. Cisco, Dell..." 
              value={brand} 
              onChange={e => setBrand(e.target.value)} 
              className="form-select"
              style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
            />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Número de Serie</label>
            <input 
              type="text" 
              placeholder="Ej. SN-12345" 
              value={serialNumber} 
              onChange={e => setSerialNumber(e.target.value)} 
              className="form-select"
              style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group" style={{ flex: 1 }}>
            <label>Dirección IP (IPv4)</label>
            <input 
              type="text" 
              placeholder="Ej. 192.168.1.50" 
              value={ipAddress} 
              onChange={e => setIpAddress(e.target.value)} 
              className="form-select"
              style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
            />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Dirección MAC</label>
            <input 
              type="text" 
              placeholder="Ej. 00:1A:2B:3C:4D:5E" 
              value={macAddress} 
              onChange={e => setMacAddress(e.target.value)} 
              className="form-select"
              style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
            />
          </div>
        </div>

        <div className="form-actions" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" onClick={handleSave}>Guardar Propiedades</Button>
        </div>
      </div>
    </Modal>
  );
};
```

---

## 🏛️ Componentes de la Barra Lateral y Canvas

### `src/components/DeviceLibrary/DeviceLibrary.tsx`
```typescript
import React, { useState } from 'react';
import { useDesignerStore } from '../../store/useDesignerStore';
import { Card } from '../Card/Card';
import { DraggableDevice } from './DraggableDevice';
import { Button } from '../Button/Button';
import { DeviceModal } from '../DeviceModal/DeviceModal';
import type { CatalogDevice } from '../../types/rack';
import './DeviceLibrary.css';

export const DeviceLibrary: React.FC = () => {
  const catalog = useDesignerStore(state => state.catalog);
  const racks = useDesignerStore(state => state.racks);
  const addRack = useDesignerStore(state => state.addRack);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<CatalogDevice | null>(null);

  const handleEditDevice = (device: CatalogDevice) => {
    setEditingDevice(device);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setEditingDevice(null), 200); // Wait for transition
  };

  const handleAddRack = () => {
    const newId = `rack-${Date.now()}`;
    addRack({
      id: newId,
      name: `Rack Secundario ${racks.length + 1}`,
      totalUnits: 42,
      devices: []
    });
  };

  return (
    <>
      <Card className="device-library" title="Catálogo de Equipos">
        <div style={{ padding: '0 0.5rem 0.5rem', display: 'flex', gap: '0.5rem', justifyContent: 'flex-start', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={handleAddRack} style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }}>
            + Agregar Rack
          </Button>
          <Button variant="primary" onClick={() => setIsModalOpen(true)} style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }}>
            + Nuevo Equipo
          </Button>
        </div>
        <div className="library-list">
          {catalog.map((device) => (
            <DraggableDevice key={device.id} device={device} onEdit={() => handleEditDevice(device)} />
          ))}
        </div>
      </Card>

      {isModalOpen && (
        <DeviceModal 
          isOpen={true} 
          onClose={handleCloseModal} 
          editDevice={editingDevice}
          key={editingDevice?.id || 'new'}
        />
      )}
    </>
  );
};
```

### `src/components/DeviceLibrary/DeviceLibrary.css`
```css
.device-library {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.library-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.device-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background-color: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--border-color);
  border-left: 4px solid var(--primary-color);
  border-radius: var(--radius-sm);
  cursor: grab;
  transition: background-color var(--transition-fast);
  touch-action: none;
}

.device-item:hover {
  background-color: rgba(255, 255, 255, 0.05);
  transform: translateX(4px);
}

.device-item:active {
  cursor: grabbing;
}

.device-info {
  display: flex;
  flex-direction: column;
}

.device-name {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text-main);
}

.device-type {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.device-units {
  background-color: var(--bg-surface);
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.25rem 0.5rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
}

/* ========================================================
   Responsive / Mobile Styles
   ======================================================== */
@media (max-width: 900px) {
  .device-library {
    height: auto;
    max-height: none;
  }

  .library-list {
    flex-direction: row;
    overflow-x: auto;
    overflow-y: hidden;
    gap: 0.5rem;
    padding-right: 0;
    padding-bottom: 0.5rem;
    -webkit-overflow-scrolling: touch;
  }

  .device-item {
    flex-shrink: 0;
    min-width: 180px;
    max-width: 220px;
    padding: 0.5rem 0.75rem;
    font-size: 0.85rem;
  }

  .device-item:hover {
    transform: none;
  }

  .device-name {
    font-size: 0.8rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 130px;
  }

  .device-type {
    font-size: 0.65rem;
  }
}
```

### `src/components/DeviceLibrary/DraggableDevice.tsx`
```typescript
import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { CatalogDevice } from '../../types/rack';

interface DraggableDeviceProps {
  device: CatalogDevice;
  onEdit?: () => void;
}

export const DraggableDevice: React.FC<DraggableDeviceProps> = ({ device, onEdit }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `drag-${device.id}`,
    data: {
      type: 'catalog_device',
      device
    }
  });

  const style: React.CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    zIndex: isDragging ? 9999 : 1,
    opacity: isDragging ? 0.8 : 1,
    boxShadow: isDragging ? 'var(--shadow-lg)' : undefined,
    borderLeftColor: device.color
  };

  return (
    <div 
      ref={setNodeRef} 
      {...listeners} 
      {...attributes} 
      className="device-item" 
      style={style}
    >
      <div className="device-info">
        <span className="device-name">{device.name}</span>
        <span className="device-type">{device.type}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span className="device-units">{device.units}U</span>
        {onEdit && (
          <button 
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              padding: '0.2rem',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.2s',
            }}
            title="Editar equipo en catálogo"
            onMouseEnter={e => e.currentTarget.style.color = 'var(--primary-color)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            ✏️
          </button>
        )}
      </div>
    </div>
  );
};
```

---

## 🖥️ Componentes de Racks y Equipos Montados

### `src/components/Rack/Rack.tsx`
```typescript
import React, { useState } from 'react';
import { RackUnit } from '../RackUnit/RackUnit';
import { MountedDeviceItem } from '../MountedDeviceItem/MountedDeviceItem';
import { useDesignerStore } from '../../store/useDesignerStore';
import type { RackData } from '../../types/rack';
import './Rack.css';

interface RackProps {
  rack: RackData;
}

export const Rack: React.FC<RackProps> = ({ rack }) => {
  const { totalUnits, name, devices } = rack;
  const updateRack = useDesignerStore(state => state.updateRack);
  const removeRack = useDesignerStore(state => state.removeRack);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(name);
  const [editUnits, setEditUnits] = useState(totalUnits);

  const units = Array.from({ length: totalUnits }, (_, i) => totalUnits - i);

  const handleSave = () => {
    if (editUnits < 1 || editUnits > 100) {
      alert('El tamaño debe estar entre 1U y 100U');
      return;
    }
    
    // Validar que no haya equipos montados en unidades superiores al nuevo tamaño
    const maxOccupiedUnit = devices.reduce((max, d) => Math.max(max, d.startUnit + d.units - 1), 0);
    if (editUnits < maxOccupiedUnit) {
      alert(`No puedes encoger el rack a ${editUnits}U porque hay un equipo montado que llega hasta la unidad ${maxOccupiedUnit}U. Remueve el equipo primero.`);
      return;
    }

    updateRack(rack.id, { name: editName, totalUnits: editUnits });
    setIsEditing(false);
  };

  const handleRemoveRack = () => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar el ${name}? ADVERTENCIA: Se perderán todos los equipos montados y sus conexiones.`)) {
      removeRack(rack.id);
    }
  };

  return (
    <div className="rack-container">
      <div className="rack-header">
        {isEditing ? (
          <div style={{ display: 'flex', gap: '0.5rem', width: '100%', alignItems: 'center' }}>
            <input 
              type="text" 
              value={editName} 
              onChange={e => setEditName(e.target.value)}
              style={{ flex: 1, padding: '0.2rem', backgroundColor: 'var(--bg-base)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
            />
            <input 
              type="number" 
              value={editUnits} 
              onChange={e => setEditUnits(parseInt(e.target.value) || 1)}
              style={{ width: '50px', padding: '0.2rem', backgroundColor: 'var(--bg-base)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
            />
            <button onClick={handleSave} style={{ backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', padding: '0.2rem 0.5rem', borderRadius: '4px', cursor: 'pointer' }}>✓</button>
            <button onClick={() => setIsEditing(false)} style={{ backgroundColor: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border-color)', padding: '0.2rem 0.5rem', borderRadius: '4px', cursor: 'pointer' }}>✕</button>
          </div>
        ) : (
          <>
            <h2 className="rack-title" style={{ flex: 1 }}>{name}</h2>
            <span className="rack-badge" style={{ cursor: 'pointer' }} onClick={() => setIsEditing(true)} title="Haz clic para editar tamaño">{totalUnits}U ✎</span>
          </>
        )}
      </div>
      <div className="rack-frame">
        <div className="rack-posts">
          {units.map((u) => (
            <RackUnit key={u} unitNumber={u} rackId={rack.id} />
          ))}
          {devices.map(device => (
            <MountedDeviceItem key={device.instanceId} device={device} totalRackUnits={totalUnits} rackId={rack.id} />
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem', width: '100%' }}>
        <button 
          onClick={handleRemoveRack}
          style={{
            background: 'rgba(239, 68, 68, 0.8)',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '0.3rem 0.8rem',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: 'bold',
            boxShadow: 'var(--shadow-sm)'
          }}
          title="Eliminar este rack por completo"
        >
          🗑️ Eliminar Rack
        </button>
      </div>
    </div>
  );
};
```

### `src/components/Rack/Rack.css`
```css
.rack-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 480px;
  margin: 0 auto 3rem auto;
  position: relative;
}

.rack-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 1rem 1.5rem;
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-top-left-radius: var(--radius-lg);
  border-top-right-radius: var(--radius-lg);
  border-bottom: none;
}

.rack-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 0;
}

.rack-badge {
  background-color: var(--primary-color);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
}

.rack-frame {
  width: 100%;
  background-color: #111; 
  border: 6px solid #334155; /* Color del poste exterior metálico */
  border-bottom-left-radius: var(--radius-sm);
  border-bottom-right-radius: var(--radius-sm);
  padding: 2px 10px; 
  box-shadow: inset 0 0 20px rgba(0,0,0,0.8), var(--shadow-lg);
}

.rack-posts {
  width: 100%;
  border-left: 2px solid #222;
  border-right: 2px solid #222;
  background-color: #1a1a1a;
  position: relative; /* Clave para posicionamiento absoluto de los dispositivos */
}

/* ========================================================
   Responsive / Mobile Styles
   ======================================================== */
@media (max-width: 900px) {
  .rack-container {
    max-width: 100%;
    margin: 0 auto 2rem auto;
  }

  .rack-header {
    padding: 0.75rem 1rem;
  }

  .rack-title {
    font-size: 1rem;
  }

  .rack-badge {
    font-size: 0.75rem;
    padding: 0.15rem 0.5rem;
  }

  .rack-frame {
    border-width: 4px;
    padding: 2px 4px;
  }
}

@media (max-width: 480px) {
  .rack-header {
    flex-direction: column;
    gap: 0.5rem;
    align-items: flex-start;
  }
}
```

### `src/components/RackUnit/RackUnit.tsx`
```typescript
import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import './RackUnit.css';

interface RackUnitProps {
  unitNumber: number;
  rackId: string;
}

export const RackUnit: React.FC<RackUnitProps> = ({ unitNumber, rackId }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `rack-${rackId}-unit-${unitNumber}`,
    data: {
      type: 'rack_unit',
      rackId,
      unitNumber
    }
  });

  return (
    <div 
      ref={setNodeRef}
      className={`rack-unit ${isOver ? 'is-over' : ''}`}
    >
      <div className="rack-unit-label">U{unitNumber}</div>
      <div className="rack-unit-content">
        <div className="rack-unit-holes">
          <span className="hole"></span>
          <span className="hole"></span>
          <span className="hole"></span>
        </div>
        <div className="rack-unit-space"></div>
        <div className="rack-unit-holes">
          <span className="hole"></span>
          <span className="hole"></span>
          <span className="hole"></span>
        </div>
      </div>
    </div>
  );
};
```

### `src/components/RackUnit/RackUnit.css`
```css
.rack-unit {
  height: 32px;
  display: flex;
  border-bottom: 1px solid var(--border-color);
  background-color: var(--bg-surface);
  transition: background-color var(--transition-fast);
}

.rack-unit:first-child {
  border-top: 1px solid var(--border-color);
}

.rack-unit.is-over {
  background-color: rgba(59, 130, 246, 0.2); 
}

.rack-unit-label {
  width: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
  border-right: 1px solid var(--border-color);
  background-color: rgba(0, 0, 0, 0.2);
}

.rack-unit-content {
  flex-grow: 1;
  display: flex;
  justify-content: space-between;
  padding: 0 4px;
}

.rack-unit-holes {
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  width: 16px;
  align-items: center;
}

.hole {
  width: 6px;
  height: 6px;
  background-color: #0f172a;
  border-radius: 1px;
  box-shadow: inset 0 1px 2px rgba(0,0,0,0.8);
}

.rack-unit-space {
  flex-grow: 1;
}
```

### `src/components/MountedDeviceItem/MountedDeviceItem.tsx`
```typescript
import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { useDesignerStore } from '../../store/useDesignerStore';
import type { MountedDevice } from '../../types/rack';
import './MountedDeviceItem.css';

interface MountedDeviceItemProps {
  device: MountedDevice;
  totalRackUnits: number;
  rackId: string;
}

export const MountedDeviceItem: React.FC<MountedDeviceItemProps> = ({ device, totalRackUnits, rackId }) => {
  const removeDeviceFromRack = useDesignerStore(state => state.removeDeviceFromRack);
  const setEditingMountedDevice = useDesignerStore(state => state.setEditingMountedDevice);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `mounted-${device.instanceId}`,
    data: {
      type: 'mounted_device',
      device: device
    }
  });

  const topOffset = (totalRackUnits - device.startUnit - device.units + 1) * 32;
  const height = device.units * 32;

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('¿Seguro que deseas quitar este equipo del rack? ADVERTENCIA: Se perderán todas las conexiones creadas hacia él.')) {
      removeDeviceFromRack(rackId, device.instanceId);
    }
  };

  return (
    <div 
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className="mounted-device"
      style={{
        top: `${topOffset}px`,
        height: `${height}px`,
        backgroundColor: device.color,
        cursor: 'grab',
        zIndex: isDragging ? 100 : 10,
        opacity: isDragging ? 0.3 : 1,
        touchAction: 'none'
      }}
    >
      <div className="mounted-device-inner glass" style={{ position: 'relative' }}>
        <span className="mounted-name">{device.customName || device.name}</span>
        <span className="mounted-type">{device.type}</span>
        <button 
          onPointerDown={(e) => e.stopPropagation()}
          onClick={handleRemove}
          style={{
            position: 'absolute',
            top: '4px',
            right: '4px',
            background: 'rgba(239, 68, 68, 0.8)',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: '20px',
            height: '20px',
            fontSize: '10px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 20
          }}
          title="Quitar del rack"
        >
          ✕
        </button>
        <button 
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); setEditingMountedDevice({ rackId, device }); }}
          style={{
            position: 'absolute',
            top: '4px',
            right: '28px',
            background: 'var(--primary-color)',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: '20px',
            height: '20px',
            fontSize: '10px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 20
          }}
          title="Editar Propiedades"
        >
          ✏️
        </button>
      </div>
    </div>
  );
};
```

### `src/components/MountedDeviceItem/MountedDeviceItem.css`
```css
.mounted-device {
  position: absolute;
  /* Cubre el área interior pero respeta la columna de etiquetas (41px) */
  left: 41px;
  right: 0;
  z-index: 10;
  display: flex;
  /* El padding de 24px en los lados permite que se vean los "huecos" del rack */
  padding: 2px 24px; 
}

.mounted-device-inner {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: #fff;
  text-shadow: 0 1px 2px rgba(0,0,0,0.8);
  box-shadow: inset 0 0 10px rgba(0,0,0,0.3), var(--shadow-sm);
}

.mounted-name {
  font-weight: 600;
  font-size: 0.9rem;
}

.mounted-type {
  font-size: 0.65rem;
  text-transform: uppercase;
  opacity: 0.8;
}

/* ========================================================
   Responsive / Mobile Styles
   ======================================================== */
@media (max-width: 900px) {
  .mounted-device {
    left: 30px;
    padding: 1px 12px;
  }

  .mounted-name {
    font-size: 0.7rem;
  }

  .mounted-type {
    font-size: 0.55rem;
  }
}

@media (max-width: 480px) {
  .mounted-device {
    left: 24px;
    padding: 1px 6px;
  }

  .mounted-name {
    font-size: 0.6rem;
  }

  .mounted-type {
    display: none;
  }
}
```

---

## 📋 Componentes de Tablas de Inventario y Conexiones

### `src/components/InventoryTable/InventoryTable.tsx`
```typescript
import React, { useState } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
} from '@tanstack/react-table';
import type { CellContext } from '@tanstack/react-table';
import { useDesignerStore } from '../../store/useDesignerStore';
import type { MountedDevice } from '../../types/rack';
import { Input } from '../Input/Input';
import { isValidIPv4, isValidMAC } from '../../utils/validationUtils';
import './InventoryTable.css';

export interface TableRowData extends MountedDevice {
  rackId: string;
  rackName: string;
}

export interface CustomTableMeta {
  updateData: (rowIndex: number, columnId: string, value: string) => void;
  checkDuplicateName: (name: string, instanceId: string) => boolean;
  removeDevice: (rackId: string, instanceId: string) => void;
}

// Componente para celda editable
const EditableCell: React.FC<CellContext<TableRowData, string>> = ({ getValue, row: { index }, column: { id }, table }) => {
  const initialValue = getValue() || '';
  const [value, setValue] = useState(initialValue);
  const [prevInitialValue, setPrevInitialValue] = useState(initialValue);
  const [error, setError] = useState(false);

  // Sincronizar el valor si cambia en el store remotamente de forma síncrona en renderizado (React 19)
  if (initialValue !== prevInitialValue) {
    setValue(initialValue);
    setPrevInitialValue(initialValue);
    setError(false);
  }

  const validate = (val: string) => {
    if (!val) return true; // Permitimos vacío
    
    if (id === 'customName') {
      const isDuplicate = (table.options.meta as CustomTableMeta)?.checkDuplicateName(val, table.getRowModel().rows[index]?.original?.instanceId);
      if (isDuplicate) {
        alert('Ya existe un equipo con ese Nombre Asignado.');
        return false;
      }
    }
    
    if (id === 'ipAddress') return isValidIPv4(val);
    if (id === 'macAddress') return isValidMAC(val);
    return true;
  };

  const onBlur = () => {
    const isValid = validate(value as string);
    if (isValid) {
      setError(false);
      (table.options.meta as CustomTableMeta)?.updateData(index, id, value);
    } else {
      setError(true);
      // No se guarda el valor en el store
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    if (error) setError(false); // Limpiamos el error visual al editar
  };

  return (
    <input
      value={value as string}
      onChange={onChange}
      onBlur={onBlur}
      className={`table-input ${error ? 'input-error' : ''}`}
      title={error ? 'Formato inválido. Corrige el valor.' : ''}
    />
  );
};

const columnHelper = createColumnHelper<TableRowData>();

export const InventoryTable: React.FC = () => {
  const racks = useDesignerStore((state) => state.racks);
  const updateDeviceInRack = useDesignerStore((state) => state.updateDeviceInRack);
  const removeDeviceFromRack = useDesignerStore((state) => state.removeDeviceFromRack);
  
  const [globalFilter, setGlobalFilter] = useState('');

  // Aplanar todos los dispositivos de todos los racks
  const data: TableRowData[] = React.useMemo(() => {
    return racks.flatMap(rack => 
      rack.devices.map(d => ({ ...d, rackId: rack.id, rackName: rack.name }))
    );
  }, [racks]);

  const columns = React.useMemo(() => [
    columnHelper.accessor('rackName', {
      header: 'Rack',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('startUnit', {
      header: 'Posición',
      cell: info => `U${info.getValue()}`,
    }),
    columnHelper.accessor('name', {
      header: 'Modelo/Tipo',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('customName', {
      header: 'Nombre del Equipo',
      cell: EditableCell,
    }),
    columnHelper.accessor('ipAddress', {
      header: 'Dirección IP',
      cell: EditableCell,
    }),
    columnHelper.accessor('macAddress', {
      header: 'Dirección MAC',
      cell: EditableCell,
    }),
    columnHelper.accessor('brand', {
      header: 'Marca',
      cell: EditableCell,
    }),
    columnHelper.accessor('serialNumber', {
      header: 'Número de Serie',
      cell: EditableCell,
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Acciones',
      cell: ({ row, table }) => {
        const handleRemove = () => {
          if (window.confirm('¿Seguro que deseas quitar este equipo del rack? ADVERTENCIA: Se perderán todas las conexiones creadas hacia él.')) {
            (table.options.meta as CustomTableMeta)?.removeDevice(row.original.rackId, row.original.instanceId);
          }
        };
        return (
          <button 
            onClick={handleRemove}
            style={{
              background: 'rgba(239, 68, 68, 0.8)',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              padding: '0.2rem 0.6rem',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 'bold'
            }}
            title="Quitar equipo y sus conexiones"
          >
            Quitar
          </button>
        );
      }
    }),
  ], []);

  const table = useReactTable({
    data,
    columns,
    state: {
      globalFilter,
    },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    meta: {
      updateData: (rowIndex: number, columnId: string, value: string) => {
        const row = data[rowIndex];
        if (row) {
          const updatedDevice = { ...row, [columnId]: value };
          // Quitar props extrañas inyectadas para la vista plana antes de enviarlo al store
          const cleanDevice = { ...updatedDevice };
          delete (cleanDevice as Partial<TableRowData>).rackId;
          delete (cleanDevice as Partial<TableRowData>).rackName;
          updateDeviceInRack(row.rackId, cleanDevice as MountedDevice);
        }
      },
      checkDuplicateName: (name: string, instanceId: string) => {
        return racks.some(r => r.devices.some(d => d.customName?.toLowerCase() === name.trim().toLowerCase() && d.instanceId !== instanceId));
      },
      removeDevice: (rackId: string, instanceId: string) => {
        removeDeviceFromRack(rackId, instanceId);
      }
    },
  });

  return (
    <div className="inventory-container">
      <div className="inventory-header">
        <h3>Inventario de Equipos</h3>
        <Input 
          placeholder="Buscar equipo..." 
          value={globalFilter ?? ''}
          onChange={e => setGlobalFilter(e.target.value)}
          className="inventory-search"
        />
      </div>
      <div className="table-wrapper">
        <table className="inventory-table">
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map(row => (
              <tr key={row.id}>
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No hay equipos instalados en el centro de datos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
```

### `src/components/InventoryTable/InventoryTable.css`
```css
.inventory-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.inventory-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid var(--border-color);
}

.inventory-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-main);
}

.inventory-search {
  max-width: 300px;
}

.table-wrapper {
  overflow-x: auto;
  flex-grow: 1;
}

.inventory-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 0.9rem;
}

.inventory-table th, .inventory-table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border-color);
}

.inventory-table th {
  background-color: rgba(0, 0, 0, 0.2);
  color: var(--text-muted);
  font-weight: 600;
}

.inventory-table tr:hover td {
  background-color: rgba(255, 255, 255, 0.02);
}

.table-input {
  width: 100%;
  background: transparent;
  border: 1px solid transparent;
  color: var(--text-main);
  padding: 0.25rem 0.5rem;
  border-radius: var(--radius-sm);
  font-family: inherit;
  font-size: inherit;
  transition: all var(--transition-fast);
}

.table-input:hover {
  background-color: rgba(255, 255, 255, 0.05);
  border-color: var(--border-color);
}

.table-input:focus {
  outline: none;
  background-color: rgba(0, 0, 0, 0.3);
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
}

.table-input.input-error {
  border-color: #ef4444; /* Rojo de error */
  background-color: rgba(239, 68, 68, 0.1);
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2);
  color: #f87171; /* Texto ligeramente rojo */
}

/* ========================================================
   Responsive / Mobile Styles
   ======================================================== */
@media (max-width: 900px) {
  .inventory-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 0.75rem;
  }

  .inventory-search {
    max-width: 100%;
  }

  .inventory-table th, .inventory-table td {
    padding: 0.5rem 0.75rem;
    font-size: 0.8rem;
  }

  .table-input {
    padding: 0.15rem 0.3rem;
  }
}
```

### `src/components/ConnectionTable/ConnectionTable.tsx`
```typescript
import React, { useState } from 'react';
import { useDesignerStore } from '../../store/useDesignerStore';
import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import './ConnectionTable.css';

interface ConnectionTableProps {
  onEdit: (connectionId: string) => void;
}

export const ConnectionTable: React.FC<ConnectionTableProps> = ({ onEdit }) => {
  const connections = useDesignerStore(state => state.connections);
  const racks = useDesignerStore(state => state.racks);
  const removeConnection = useDesignerStore(state => state.removeConnection);

  const allDevices = racks.flatMap(r => r.devices);

  const getDeviceName = (instanceId: string) => {
    const d = allDevices.find(dev => dev.instanceId === instanceId);
    return d ? (d.customName || d.name) : 'Desconocido';
  };

  const getCableTypeName = (type: string) => {
    switch(type) {
      case 'cat6': return 'Cat6 (Cobre)';
      case 'fiber': return 'Fibra Óptica';
      case 'power': return 'Energía';
      case 'twinax': return 'Twinax (DAC)';
      default: return type;
    }
  };

  const [searchTerm, setSearchTerm] = useState('');

  const filteredConnections = connections.filter(conn => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const srcName = getDeviceName(conn.sourceDeviceId).toLowerCase();
    const tgtName = getDeviceName(conn.targetDeviceId).toLowerCase();
    const typeName = getCableTypeName(conn.cableType).toLowerCase();
    
    return srcName.includes(term) || 
           tgtName.includes(term) || 
           typeName.includes(term) || 
           conn.sourcePort.toLowerCase().includes(term) || 
           conn.targetPort.toLowerCase().includes(term);
  });

  return (
    <div className="connection-table-container">
      <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Lista de Conexiones</h3>
        <Input 
          placeholder="Buscar equipo, puerto, tipo..." 
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{ width: '300px' }}
        />
      </div>
      <div className="table-wrapper">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Origen</th>
              <th>Puerto Org.</th>
              <th>Destino</th>
              <th>Puerto Dest.</th>
              <th>Tipo de Cable</th>
              <th>Color</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredConnections.map(conn => (
              <tr key={conn.id}>
                <td>{getDeviceName(conn.sourceDeviceId)}</td>
                <td>{conn.sourcePort}</td>
                <td>{getDeviceName(conn.targetDeviceId)}</td>
                <td>{conn.targetPort}</td>
                <td>{getCableTypeName(conn.cableType)}</td>
                <td>
                  <div className="color-indicator" style={{ backgroundColor: conn.color }}></div>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Button variant="secondary" onClick={() => onEdit(conn.id)} style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                      Editar
                    </Button>
                    <Button variant="danger" onClick={() => removeConnection(conn.id)} style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                      Eliminar
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {connections.length > 0 && filteredConnections.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No se encontraron conexiones que coincidan con la búsqueda.
                </td>
              </tr>
            )}
            {connections.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No hay conexiones registradas. Usa el botón "Nueva Conexión" para empezar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
```

### `src/components/ConnectionTable/ConnectionTable.css`
```css
.connection-table-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.color-indicator {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* ========================================================
   Responsive / Mobile Styles
   ======================================================== */
@media (max-width: 900px) {
  .connection-table-container div:first-child {
    flex-direction: column;
    align-items: flex-start !important;
    gap: 0.75rem;
    padding: 0.75rem !important;
  }

  .connection-table-container div:first-child input {
    width: 100% !important;
  }
}
```

---

## 🏛️ Página Principal de la Aplicación (Canvas y Flujo General)

### `src/pages/Designer/Designer.tsx`
```typescript
import React, { useEffect, useState } from 'react';
import { 
  DndContext, 
  DragOverlay, 
  pointerWithin, 
  useSensors, 
  useSensor, 
  PointerSensor, 
  TouchSensor 
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useDesignerStore } from '../../store/useDesignerStore';
import { Rack } from '../../components/Rack/Rack';
import { DeviceLibrary } from '../../components/DeviceLibrary/DeviceLibrary';
import { InventoryTable } from '../../components/InventoryTable/InventoryTable';
import { ConnectionTable } from '../../components/ConnectionTable/ConnectionTable';
import { ConnectionModal } from '../../components/ConnectionModal/ConnectionModal';
import { Button } from '../../components/Button/Button';
import { EditDeviceModal } from '../../components/EditDeviceModal/EditDeviceModal';
import type { CatalogDevice, MountedDevice } from '../../types/rack';
import { exportElementToPng, exportInventoryToCsv, exportConnectionsToCsv, exportAllToExcel } from '../../utils/exportUtils';
import { exportProjectToRackFile, importProjectFromRackFile, importExampleProject } from '../../utils/projectUtils';
import { CableTypeModal } from '../../components/CableTypeModal/CableTypeModal';
import './Designer.css';

type BottomTab = 'inventory' | 'connections';

export const Designer: React.FC = () => {
  const racks = useDesignerStore(state => state.racks);
  const addRack = useDesignerStore((state) => state.addRack);
  const addDeviceToRack = useDesignerStore(state => state.addDeviceToRack);
  const removeDeviceFromRack = useDesignerStore(state => state.removeDeviceFromRack);
  const resetStore = useDesignerStore(state => state.resetStore);
  const editingMountedDevice = useDesignerStore(state => state.editingMountedDevice);
  const setEditingMountedDevice = useDesignerStore(state => state.setEditingMountedDevice);
  
  const [activeTab, setActiveTab] = useState<BottomTab>('inventory');
  const [activeToolbarTab, setActiveToolbarTab] = useState<'project' | 'image' | 'table'>('project');
  const [isConnectionModalOpen, setIsConnectionModalOpen] = useState(false);
  const [isCableTypeModalOpen, setIsCableTypeModalOpen] = useState(false);
  const [editingConnectionId, setEditingConnectionId] = useState<string | null>(null);
  const [activeDevice, setActiveDevice] = useState<CatalogDevice | null>(null);
  const [zoom, setZoom] = useState(1);

  // Sensores para arrastrar (soporte para mouse y táctil)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px de movimiento antes de activar el drag (permite hacer clic sin arrastrar)
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 300, // Mantener presionado 300ms en táctil para arrastrar
        tolerance: 6, // Tolerancia de movimiento antes de cancelar
      },
    })
  );

  // Crear rack por defecto en primer renderizado si no hay datos persistidos
  useEffect(() => {
    if (racks.length === 0) {
      addRack({
        id: 'rack-default',
        name: 'Rack Core (Servidores)',
        totalUnits: 42,
        devices: []
      });
    }
  }, [racks, addRack]);

  const handleDragStart = (e: DragStartEvent) => {
    if (e.active.data.current?.type === 'catalog_device') {
      setActiveDevice(e.active.data.current.device);
    }
  };

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    setActiveDevice(null);

    if (!over) return;

    // Detectar si soltamos en una unidad de rack
    if (over.data.current?.type === 'rack_unit') {
      const { rackId, unitNumber } = over.data.current;
      
      // Caso 1: Arrastrando desde catálogo (nuevo equipo)
      if (active.data.current?.type === 'catalog_device') {
        const device: CatalogDevice = active.data.current.device;
        
        // Validar si el equipo cabe en la posición
        const targetRack = racks.find(r => r.id === rackId);
        if (targetRack) {
          const isSpaceAvailable = checkSpace(targetRack, unitNumber, device.units);
          if (isSpaceAvailable) {
            addDeviceToRack(rackId, {
              ...device,
              instanceId: `inst-${Date.now()}`,
              startUnit: unitNumber
            });
          } else {
            alert('No hay espacio disponible en el rack para colocar este equipo.');
          }
        }
      }
      
      // Caso 2: Reubicando equipo dentro de racks (Drag and drop interno)
      if (active.data.current?.type === 'mounted_device') {
        const device: MountedDevice = active.data.current.device;
        const sourceRackId = findRackOfDevice(device.instanceId);
        
        if (sourceRackId) {
          const targetRack = racks.find(r => r.id === rackId);
          if (targetRack) {
            // Permitir reubicación en la misma posición (no hacer nada)
            if (sourceRackId === rackId && device.startUnit === unitNumber) return;
            
            // Validar espacio en destino excluyendo el mismo equipo si está en el mismo rack
            const isSpaceAvailable = checkSpace(targetRack, unitNumber, device.units, device.instanceId);
            if (isSpaceAvailable) {
              // 1. Quitar de origen
              removeDeviceFromRack(sourceRackId, device.instanceId);
              // 2. Colocar en destino en nueva U
              addDeviceToRack(rackId, {
                ...device,
                startUnit: unitNumber
              });
            } else {
              alert('Espacio ocupado o insuficiente en el rack de destino.');
            }
          }
        }
      }
    }
  };

  const findRackOfDevice = (instanceId: string): string | null => {
    for (const r of racks) {
      if (r.devices.some(d => d.instanceId === instanceId)) return r.id;
    }
    return null;
  };

  const checkSpace = (rack: any, startUnit: number, units: number, excludeInstanceId?: string): boolean => {
    // Si excede la altura del rack
    if (startUnit + units - 1 > rack.totalUnits) return false;

    // Verificar si alguna de las unidades necesarias ya está ocupada
    const unitsToOccupy = Array.from({ length: units }, (_, i) => startUnit + i);
    
    for (const d of rack.devices) {
      if (excludeInstanceId && d.instanceId === excludeInstanceId) continue;
      
      const occupiedRange = Array.from({ length: d.units }, (_, i) => d.startUnit + i);
      const overlaps = unitsToOccupy.some(u => occupiedRange.includes(u));
      
      if (overlaps) return false;
    }
    
    return true;
  };

  const handleDragCancel = () => {
    setActiveDevice(null);
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, 2));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.4));
  const handleZoomReset = () => setZoom(1);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await importProjectFromRackFile(file);
      alert('Proyecto cargado exitosamente.');
    } catch (error) {
      const err = error as Error;
      alert(`Error al cargar el proyecto: ${err.message}`);
    }
    
    // Reset file input
    e.target.value = '';
  };

  const handleLoadExample = async () => {
    try {
      await importExampleProject();
      alert('Proyecto de ejemplo cargado exitosamente.');
    } catch (error) {
      const err = error as Error;
      alert(`Error al cargar el ejemplo: ${err.message}`);
    }
  };

  const handleReset = () => {
    if (window.confirm('¿Seguro que deseas eliminar todo tu trabajo? Se restablecerá el catálogo original y se borrarán todos los racks y conexiones.')) {
      resetStore();
      // Crear rack básico core tras limpiar
      setTimeout(() => {
        addRack({
          id: 'rack-default',
          name: 'Rack Core (Servidores)',
          totalUnits: 42,
          devices: []
        });
      }, 100);
    }
  };

  const openNewConnectionModal = () => {
    setEditingConnectionId(null);
    setIsConnectionModalOpen(true);
  };

  const openEditConnectionModal = (id: string) => {
    setEditingConnectionId(id);
    setIsConnectionModalOpen(true);
  };

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={pointerWithin} 
      onDragStart={handleDragStart} 
      onDragEnd={handleDragEnd} 
      onDragCancel={handleDragCancel}
    >
      <div className="designer-layout">
        <aside className="designer-sidebar">
          <DeviceLibrary />
        </aside>
        
        <div className="designer-main-column">
          <main className="designer-canvas" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="canvas-toolbar">
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <h2>Centro de Datos (Sala A)</h2>
                
                <div className="toolbar-tabs">
                  <button 
                    className={`toolbar-tab-btn ${activeToolbarTab === 'project' ? 'active' : ''}`}
                    onClick={() => setActiveToolbarTab('project')}
                  >
                    Proyecto
                  </button>
                  <button 
                    className={`toolbar-tab-btn ${activeToolbarTab === 'image' ? 'active' : ''}`}
                    onClick={() => setActiveToolbarTab('image')}
                  >
                    Exportar Imagen
                  </button>
                  <button 
                    className={`toolbar-tab-btn ${activeToolbarTab === 'table' ? 'active' : ''}`}
                    onClick={() => setActiveToolbarTab('table')}
                  >
                    Exportar Tabla
                  </button>
                </div>

                <div className="toolbar-export-actions" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  {activeToolbarTab === 'project' && (
                    <>
                      <Button variant="primary" onClick={exportProjectToRackFile} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
                        Guardar (.rack)
                      </Button>
                      <div style={{ position: 'relative', overflow: 'hidden', display: 'inline-block' }}>
                        <Button variant="secondary" onClick={() => {}} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
                          Abrir (.rack)
                        </Button>
                        <input 
                          type="file" 
                          accept=".rack" 
                          onChange={handleImportFile}
                          style={{ position: 'absolute', top: 0, right: 0, minWidth: '100%', minHeight: '100%', fontSize: '100px', textAlign: 'right', filter: 'alpha(opacity=0)', opacity: 0, outline: 'none', background: 'white', cursor: 'pointer', display: 'block' }} 
                        />
                      </div>
                      <Button variant="secondary" onClick={handleLoadExample} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', background: 'var(--bg-surface)', border: '1px solid var(--primary-color)', color: 'var(--primary-color)' }}>
                        Ejemplo.rack
                      </Button>
                    </>
                  )}

                  {activeToolbarTab === 'image' && (
                    <>
                      <Button variant="secondary" onClick={() => exportElementToPng('canvas-area-capture', 'lienzo_completo')} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
                        PNG (Lienzo Completo)
                      </Button>
                      
                      {racks.length > 0 ? (
                        <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                          <select 
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val) {
                                const selectedRack = racks.find(r => r.id === val);
                                if (selectedRack) {
                                  exportElementToPng(`rack-${selectedRack.id}-capture`, `rack_${selectedRack.name.toLowerCase().replace(/\s+/g, '_')}`);
                                }
                                e.target.value = ''; // Restaurar el selector al placeholder
                              }
                            }}
                            className="form-select"
                            style={{ 
                              fontSize: '0.8rem', 
                              padding: '0.4rem 2rem 0.4rem 0.8rem', 
                              height: '34px', 
                              width: 'auto', 
                              minWidth: '170px',
                              backgroundColor: 'var(--bg-surface)', 
                              color: 'var(--text-main)', 
                              border: '1px solid var(--border-color)', 
                              borderRadius: 'var(--radius-sm)',
                              cursor: 'pointer'
                            }}
                            defaultValue=""
                          >
                            <option value="" disabled>-- PNG (Exportar Rack) --</option>
                            {racks.map(rack => (
                              <option key={rack.id} value={rack.id}>
                                {rack.name} ({rack.totalUnits}U)
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <Button variant="secondary" disabled style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', opacity: 0.6, cursor: 'not-allowed' }}>
                          PNG (Sin Racks)
                        </Button>
                      )}
                    </>
                  )}

                  {activeToolbarTab === 'table' && (
                    <>
                      <Button variant="secondary" onClick={() => exportInventoryToCsv(racks)} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
                        CSV (Inventario)
                      </Button>
                      <Button variant="secondary" onClick={() => exportConnectionsToCsv(useDesignerStore.getState().connections, racks)} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
                        CSV (Conexiones)
                      </Button>
                      <Button variant="secondary" onClick={() => exportAllToExcel(racks, useDesignerStore.getState().connections)} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', backgroundColor: '#107c41', color: 'white' }} title="Exportar Inventario y Conexiones en un solo archivo">
                        Excel (Libro Completo)
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div style={{ flex: 1, overflow: 'auto', display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-start' }}>
              <div style={{ 
                width: `calc(100% * ${zoom})`, 
                height: `calc(100% * ${zoom})`, 
                minWidth: '100%', 
                minHeight: '100%',
                position: 'relative'
              }}>
                <div 
                  className="canvas-area" 
                  id="canvas-area-capture" 
                  style={{ 
                    transform: `scale(${zoom})`, 
                    transformOrigin: 'top left',
                    transition: 'transform 0.2s ease-in-out',
                    minHeight: '100%',
                    display: 'flex',
                    gap: '2rem',
                    padding: '2rem',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: `calc(100% / ${zoom})`,
                    height: `calc(100% / ${zoom})`
                  }}
                >
                  {racks.map(rack => (
                    <div key={rack.id} id={`rack-${rack.id}-capture`} style={{ backgroundColor: 'transparent' }}>
                      <Rack rack={rack} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="canvas-floating-controls">
              <div className="control-group">
                <Button variant="secondary" onClick={handleZoomOut} style={{ padding: '0.2rem 0.6rem' }}>-</Button>
                <span style={{ fontSize: '0.8rem', minWidth: '40px', textAlign: 'center', color: 'var(--text-main)', fontWeight: 'bold' }}>{Math.round(zoom * 100)}%</span>
                <Button variant="secondary" onClick={handleZoomIn} style={{ padding: '0.2rem 0.6rem' }}>+</Button>
                <Button variant="secondary" onClick={handleZoomReset} style={{ padding: '0.2rem 0.6rem', marginLeft: '0.2rem' }}>Normal</Button>
              </div>
              <div className="control-group">
                <Button variant="danger" onClick={handleReset} style={{ width: '100%', fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
                  Limpiar Todo
                </Button>
              </div>
            </div>
          </main>
          
          <section className="designer-bottom-panel">
            <div className="bottom-tabs">
              <div className="tab-buttons">
                <button 
                  className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
                  onClick={() => setActiveTab('inventory')}
                >
                  Inventario
                </button>
                <button 
                  className={`tab-btn ${activeTab === 'connections' ? 'active' : ''}`}
                  onClick={() => setActiveTab('connections')}
                >
                  Conexiones
                </button>
              </div>
              {activeTab === 'connections' && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Button variant="secondary" onClick={() => setIsCableTypeModalOpen(true)} style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                    + Tipo de Cable
                  </Button>
                  <Button variant="primary" onClick={openNewConnectionModal} style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                    + Nueva Conexión
                  </Button>
                </div>
              )}
            </div>
            
            <div className="bottom-content">
              {activeTab === 'inventory' ? <InventoryTable /> : <ConnectionTable onEdit={openEditConnectionModal} />}
            </div>
          </section>
        </div>
      </div>
      
      {isConnectionModalOpen && (
        <ConnectionModal 
          isOpen={true} 
          onClose={() => {
            setIsConnectionModalOpen(false);
            setEditingConnectionId(null);
          }} 
          editingConnectionId={editingConnectionId}
          key={editingConnectionId || 'new'}
        />
      )}

      {isCableTypeModalOpen && (
        <CableTypeModal 
          isOpen={true}
          onClose={() => setIsCableTypeModalOpen(false)}
        />
      )}

      {editingMountedDevice !== null && (
        <EditDeviceModal 
          isOpen={true}
          onClose={() => setEditingMountedDevice(null)}
          device={editingMountedDevice.device}
          rackId={editingMountedDevice.rackId}
          key={editingMountedDevice.device.instanceId}
        />
      )}

      <DragOverlay dropAnimation={null}>
        {activeDevice ? (
          <div className="device-item" style={{ width: '280px', backgroundColor: 'var(--bg-surface-glass)', opacity: 0.9, cursor: 'grabbing', zIndex: 9999 }}>
            <div className="device-info">
              <span className="device-name">{activeDevice.name}</span>
              <span className="device-type">{activeDevice.type}</span>
            </div>
            <span className="device-units">{activeDevice.units}U</span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
```

### `src/pages/Designer/Designer.css`
```css
.designer-layout {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 1.5rem;
  flex-grow: 1;
  height: calc(100vh - 120px);
}

.designer-sidebar {
  height: 100%;
}

.designer-main-column {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  height: 100%;
}

.designer-canvas {
  flex-grow: 1;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  position: relative;
}

.canvas-toolbar {
  padding: 0.75rem 1.25rem;
  background-color: rgba(0, 0, 0, 0.2);
  border-bottom: 1px solid var(--border-color);
}

.canvas-toolbar h2 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
  color: var(--text-main);
  margin-right: 1.5rem;
}

.toolbar-tabs {
  display: flex;
  gap: 0.25rem;
  background-color: rgba(255, 255, 255, 0.05);
  padding: 0.2rem;
  border-radius: var(--radius-sm);
  margin-right: auto;
}

.toolbar-tab-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 500;
  padding: 0.3rem 0.8rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.toolbar-tab-btn:hover {
  color: var(--text-main);
}

.toolbar-tab-btn.active {
  background-color: var(--bg-surface);
  color: var(--text-main);
  box-shadow: var(--shadow-sm);
}

.canvas-floating-controls {
  position: absolute;
  bottom: 1rem;
  right: 1rem;
  z-index: 50;
  display: flex;
  gap: 0.5rem;
  background-color: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  padding: 0.5rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
}

.canvas-floating-controls .control-group {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.designer-bottom-panel {
  height: 320px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
}

.bottom-tabs {
  padding: 0.75rem 1.25rem;
  background-color: rgba(0, 0, 0, 0.2);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tab-buttons {
  display: flex;
  gap: 0.5rem;
}

.tab-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  position: relative;
  transition: color var(--transition-fast);
}

.tab-btn:hover {
  color: var(--text-main);
}

.tab-btn.active {
  color: var(--primary-color);
}

.tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: -0.75rem;
  left: 0;
  right: 0;
  height: 2px;
  background-color: var(--primary-color);
}

.bottom-content {
  flex-grow: 1;
  overflow: hidden;
}

/* ========================================================
   Responsive / Mobile Styles
   ======================================================== */
@media (max-width: 900px) {
  .designer-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr auto;
    height: auto;
    gap: 1rem;
  }

  .designer-sidebar {
    height: auto;
  }

  .designer-main-column {
    height: 600px;
    gap: 1rem;
  }

  .canvas-toolbar div:first-child {
    flex-direction: column;
    align-items: flex-start !important;
    gap: 0.75rem;
  }

  .toolbar-tabs {
    margin-right: 0;
    width: 100%;
    justify-content: space-between;
  }

  .toolbar-tab-btn {
    flex-grow: 1;
    text-align: center;
  }

  .toolbar-export-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .toolbar-export-actions button, .toolbar-export-actions div {
    flex-grow: 1;
  }

  .designer-bottom-panel {
    height: 380px;
  }
}

@media (max-width: 480px) {
  .canvas-floating-controls {
    bottom: 0.5rem;
    right: 0.5rem;
    left: 0.5rem;
    flex-direction: column;
  }

  .canvas-floating-controls .control-group {
    justify-content: space-between;
  }
}
```

### `src/main.tsx`
```typescript
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

---

*Fin del Documento de Migración. Con este archivo y la estructura descrita, puedes reconstruir completamente la Rack Designer App en cualquier sistema de desarrollo moderno.*
