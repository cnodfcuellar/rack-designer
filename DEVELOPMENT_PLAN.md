# 🗺️ Plan de Desarrollo — Rack Designer Inventory
## Roadmap Completo para Equipo Novato

> **Audiencia:** Equipo de desarrollo con nivel principiante-intermedio en React y TypeScript.  
> **Objetivo:** Implementar todas las mejoras propuestas de forma segura, paso a paso, sin romper lo que ya funciona.  
> **Metodología:** Cada fase es independiente y entregable. Siempre probar antes de pasar a la siguiente.

---

## 📋 Resumen de Fases

| Fase | Nombre | Semanas | Prioridad |
|---|---|---|---|
| **1** | Historial Deshacer / Rehacer (Ctrl+Z) | 1-2 | 🔴 Crítica |
| **2** | Conexiones Visuales en el Lienzo | 3-5 | 🔴 Crítica |
| **3** | Vista de Topología de Red | 6-8 | 🟡 Alta |
| **4** | Múltiples Salas + Grupos de Racks | 9-11 | 🟡 Alta |
| **5** | Funcionalidades de Productividad | 12-16 | 🟢 Media |

---

## ⚠️ Reglas Fundamentales para el Equipo

Antes de comenzar cualquier fase, todo el equipo debe conocer estas reglas:

1. **Nunca programar directamente en `main`**. Crear una rama por fase: `git checkout -b fase-1-undo-redo`.
2. **Probar en local antes de hacer merge**. Si la app no compila, no se sube.
3. **Un commit = un cambio lógico**. Ejemplo: "feat: agregar acción setHistory al store". No mezclar 5 cambios en un solo commit.
4. **Si algo falla, usar `git stash`** para guardar cambios sin hacer commit y volver a la versión limpia.
5. **Nunca borrar archivos sin confirmar** que no están importados en otro lado. Usar `grep -r "NombreArchivo" src/` primero.
6. **Instalar dependencias con `pnpm add`**, no con `npm install`, porque el proyecto usa `pnpm`.

---

## FASE 1 — Historial de Deshacer / Rehacer

**Duración estimada:** 2 semanas  
**Dificultad:** ⭐⭐☆☆☆  
**Valor:** Protege el trabajo del usuario ante errores accidentales.

### Concepto

Usaremos la librería `zundo`, diseñada específicamente para agregar historial de tiempo a stores de Zustand. Guarda snapshots del estado en un array y permite navegar hacia atrás o adelante.

### Paso 1.1 — Instalar la dependencia

Abrir una terminal en la carpeta del proyecto y ejecutar:

```bash
pnpm add zundo
```

Verificar que en `package.json` aparece `"zundo"` en las dependencias.

### Paso 1.2 — Modificar el Store

Archivo a editar: `src/store/useDesignerStore.ts`

**¿Qué hay que hacer?**  
Envolver el store existente con el middleware `temporal` de `zundo`. Este middleware intercepta los cambios de estado y guarda copias para poder revertirlas.

**Antes (estructura actual):**
```typescript
export const useDesignerStore = create<DesignerState>()(
  persist(
    (set) => ({ ... }),
    { name: 'rack-designer-storage', ... }
  )
);
```

**Después (con historial):**
```typescript
import { temporal } from 'zundo';

export const useDesignerStore = create<DesignerState>()(
  temporal(
    persist(
      (set) => ({ ... }),
      { name: 'rack-designer-storage', ... }
    ),
    {
      // Solo guardar historial de estas propiedades
      // (evitar guardar historial de estados de UI como 'selection')
      partialize: (state) => ({
        racks: state.racks,
        connections: state.connections,
        roomName: state.roomName,
      }),
      // Limitar el historial a los últimos 50 cambios para no consumir demasiada memoria
      limit: 50,
    }
  )
);
```

> **⚠️ Atención:** El orden importa. `temporal` va POR FUERA de `persist`. Si se invierte, el historial no funcionará.

### Paso 1.3 — Crear el Hook de Undo/Redo

Crear un nuevo archivo: `src/hooks/useUndoRedo.ts`

```typescript
import { useTemporalStore } from 'zundo';
import { useDesignerStore } from '../store/useDesignerStore';

export const useUndoRedo = () => {
  // useTemporalStore accede al historial de tiempo del store
  const { undo, redo, futureStates, pastStates } = useTemporalStore(useDesignerStore);
  
  return {
    undo,
    redo,
    canUndo: pastStates.length > 0,   // ¿Hay algo para deshacer?
    canRedo: futureStates.length > 0,  // ¿Hay algo para rehacer?
    historyCount: pastStates.length,   // Cuántos pasos atrás se puede ir
  };
};
```

### Paso 1.4 — Agregar Atajos de Teclado Globales

Crear un nuevo archivo: `src/hooks/useKeyboardShortcuts.ts`

```typescript
import { useEffect } from 'react';
import { useUndoRedo } from './useUndoRedo';

export const useKeyboardShortcuts = () => {
  const { undo, redo, canUndo, canRedo } = useUndoRedo();
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignorar si el usuario está escribiendo en un input o textarea
      const activeElement = document.activeElement;
      const isTyping = activeElement instanceof HTMLInputElement || 
                       activeElement instanceof HTMLTextAreaElement;
      if (isTyping) return;
      
      const isCtrl = e.ctrlKey || e.metaKey; // Ctrl en Windows, Cmd en Mac
      
      if (isCtrl && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo) undo();
      }
      
      if ((isCtrl && e.key === 'y') || (isCtrl && e.shiftKey && e.key === 'z')) {
        e.preventDefault();
        if (canRedo) redo();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown); // Cleanup
  }, [undo, redo, canUndo, canRedo]);
};
```

### Paso 1.5 — Integrar en la App

Editar `src/App.tsx` o `src/pages/Designer/Designer.tsx` (elegir uno, preferiblemente `Designer.tsx` ya que es el componente de más alto nivel con interacción):

```typescript
// Agregar al principio del componente Designer
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { useUndoRedo } from '../../hooks/useUndoRedo';

export const Designer: React.FC = () => {
  useKeyboardShortcuts(); // Activar atajos globales
  const { undo, redo, canUndo, canRedo } = useUndoRedo();
  // ... resto del componente
```

### Paso 1.6 — Agregar Botones de UI

En la `canvas-toolbar` de `Designer.tsx`, agregar dos botones junto a los controles de zoom:

```tsx
{/* Botones Deshacer/Rehacer */}
<div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
  <button
    onClick={undo}
    disabled={!canUndo}
    title="Deshacer (Ctrl+Z)"
    style={{
      background: 'none',
      border: '1px solid var(--border-color)',
      color: canUndo ? 'var(--text-main)' : 'var(--text-muted)',
      cursor: canUndo ? 'pointer' : 'not-allowed',
      padding: '0.2rem 0.5rem',
      borderRadius: 'var(--radius-sm)',
      fontSize: '1rem'
    }}
  >
    ↩️
  </button>
  <button
    onClick={redo}
    disabled={!canRedo}
    title="Rehacer (Ctrl+Y)"
    style={{
      background: 'none',
      border: '1px solid var(--border-color)',
      color: canRedo ? 'var(--text-main)' : 'var(--text-muted)',
      cursor: canRedo ? 'pointer' : 'not-allowed',
      padding: '0.2rem 0.5rem',
      borderRadius: 'var(--radius-sm)',
      fontSize: '1rem'
    }}
  >
    ↪️
  </button>
</div>
```

### ✅ Criterios de Aceptación Fase 1

- [ ] Agregar un rack y presionar Ctrl+Z lo elimina.
- [ ] Mover un equipo y presionar Ctrl+Z lo devuelve a su posición original.
- [ ] Eliminar un equipo y presionar Ctrl+Z lo restaura con todas sus propiedades.
- [ ] Ctrl+Y rehace la acción deshecha.
- [ ] Los botones ↩️/↪️ están deshabilitados cuando no hay historial.
- [ ] Escribir en un input (nombre del equipo, IP, etc.) NO dispara el Ctrl+Z del lienzo.
- [ ] El historial se limita a 50 pasos (no consume memoria infinita).

---

## FASE 2 — Conexiones Visuales en el Lienzo

**Duración estimada:** 3 semanas  
**Dificultad:** ⭐⭐⭐☆☆  
**Valor:** Es el feature más impactante visualmente. Completa la propuesta de valor de la app.

### Concepto

Dibujar líneas SVG entre los equipos conectados. Cada `MountedDeviceItem` tiene un punto de anclaje en su borde derecho. Las líneas se calculan con las coordenadas de esos puntos y se dibujan en una capa SVG flotante sobre el lienzo.

### Paso 2.1 — Crear el Componente SVG de Conexiones

Crear nuevo archivo: `src/components/ConnectionLines/ConnectionLines.tsx`

```typescript
import React, { useRef, useEffect, useState } from 'react';
import { useDesignerStore } from '../../store/useDesignerStore';

// Este componente dibuja todas las líneas de conexión sobre el lienzo
export const ConnectionLines: React.FC = () => {
  const connections = useDesignerStore(state => state.connections);
  const racks = useDesignerStore(state => state.racks);
  const [lines, setLines] = useState<{ id: string; x1: number; y1: number; x2: number; y2: number; color: string; label: string }[]>([]);

  // Función para obtener la posición central derecha de un equipo en el DOM
  const getDeviceAnchorPoint = (instanceId: string): { x: number; y: number } | null => {
    const el = document.getElementById(`device-${instanceId}`);
    const canvas = document.getElementById('canvas-area-capture');
    if (!el || !canvas) return null;

    const elRect = el.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    
    // Calcular posición relativa al canvas (no a la pantalla)
    return {
      x: elRect.right - canvasRect.left,
      y: elRect.top + elRect.height / 2 - canvasRect.top,
    };
  };

  // Recalcular líneas cuando cambien las conexiones o los racks
  useEffect(() => {
    const allDevices = racks.flatMap(r => r.devices);
    
    const newLines = connections.map(conn => {
      const source = getDeviceAnchorPoint(conn.sourceDeviceId);
      const target = getDeviceAnchorPoint(conn.targetDeviceId);
      
      if (!source || !target) return null;
      
      const sourceDevice = allDevices.find(d => d.instanceId === conn.sourceDeviceId);
      const targetDevice = allDevices.find(d => d.instanceId === conn.targetDeviceId);
      const label = `${conn.sourcePort} → ${conn.targetPort}`;

      return {
        id: conn.id,
        x1: source.x,
        y1: source.y,
        x2: target.x,
        y2: target.y,
        color: conn.color,
        label,
      };
    }).filter(Boolean) as typeof lines;
    
    setLines(newLines);
  }, [connections, racks]);

  if (lines.length === 0) return null;

  return (
    <svg
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none', // El SVG no bloquea clicks del lienzo
        zIndex: 50,
        overflow: 'visible',
      }}
    >
      <defs>
        {/* Punta de flecha para indicar dirección */}
        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="currentColor" />
        </marker>
      </defs>
      
      {lines.map(line => (
        <g key={line.id}>
          {/* Línea principal con curva bezier para aspecto más elegante */}
          <path
            d={`M ${line.x1} ${line.y1} C ${line.x1 + 80} ${line.y1}, ${line.x2 - 80} ${line.y2}, ${line.x2} ${line.y2}`}
            fill="none"
            stroke={line.color}
            strokeWidth="2"
            strokeDasharray="6 3"
            opacity="0.8"
            markerEnd="url(#arrowhead)"
          />
          {/* Etiqueta en el punto medio de la línea */}
          <text
            x={(line.x1 + line.x2) / 2}
            y={(line.y1 + line.y2) / 2 - 6}
            fill={line.color}
            fontSize="10"
            textAnchor="middle"
            style={{ userSelect: 'none' }}
          >
            {line.label}
          </text>
        </g>
      ))}
    </svg>
  );
};
```

### Paso 2.2 — Agregar IDs a los Equipos Montados

Para que el SVG pueda encontrar el elemento DOM de cada equipo, cada `MountedDeviceItem` necesita un `id` HTML.

Editar `src/components/MountedDeviceItem/MountedDeviceItem.tsx`:

```tsx
// En el return del componente, agregar el id al div principal:
<div
  ref={setNodeRef}
  id={`device-${device.instanceId}`}  // ← AGREGAR ESTA LÍNEA
  {...listeners}
  {...attributes}
  className="mounted-device"
  style={{ ... }}
>
```

### Paso 2.3 — Integrar el SVG en el Lienzo

Editar `src/pages/Designer/Designer.tsx`. Dentro del `canvas-viewport`, colocar el `ConnectionLines` como hermano del `canvas-area`:

```tsx
import { ConnectionLines } from '../../components/ConnectionLines/ConnectionLines';

{/* Area de Lienzo */}
<div className="canvas-viewport" style={{ flex: 1, overflow: 'auto', display: 'flex', position: 'relative' }}>
  {/* Líneas SVG — siempre en position:absolute sobre el lienzo */}
  <ConnectionLines />
  
  <div
    className="canvas-area"
    id="canvas-area-capture"
    style={{ zoom: zoom, ... }}
  >
    {racks.map(rack => (...))}
  </div>
</div>
```

### Paso 2.4 — Toggle de Visibilidad de Conexiones

Agregar un botón en la toolbar para mostrar/ocultar las líneas (útil cuando el lienzo está muy poblado):

En `Designer.tsx`, agregar estado:
```typescript
const [showConnections, setShowConnections] = useState(true);
```

Pasar la prop al componente:
```tsx
<ConnectionLines visible={showConnections} />
```

Agregar botón toggle en la toolbar:
```tsx
<button
  onClick={() => setShowConnections(prev => !prev)}
  style={{ ... }}
  title={showConnections ? "Ocultar cables" : "Mostrar cables"}
>
  {showConnections ? '🔌 Cables: ON' : '🔌 Cables: OFF'}
</button>
```

### ✅ Criterios de Aceptación Fase 2

- [ ] Al crear una conexión entre dos equipos, aparece una línea curva en el lienzo.
- [ ] El color de la línea corresponde al color elegido en el ConnectionModal.
- [ ] Las líneas se redibujan al mover un equipo de rack.
- [ ] Las líneas se eliminan cuando se borra una conexión o un equipo.
- [ ] Las líneas NO bloquean el drag & drop ni los clicks del lienzo.
- [ ] El botón toggle muestra/oculta todas las líneas de conexión.
- [ ] Las etiquetas muestran el formato "puerto_origen → puerto_destino".

---

## FASE 3 — Vista de Topología de Red

**Duración estimada:** 3 semanas  
**Dificultad:** ⭐⭐⭐⭐☆  
**Valor:** Diferenciador competitivo clave para ingenieros de red.

### Concepto

Agregar una segunda vista alternativa al lienzo. En lugar de ver los racks físicos, el usuario ve un grafo de red interactivo donde los nodos son equipos y las aristas son cables. Usaremos la librería `React Flow` (también llamada `@xyflow/react`).

### Paso 3.1 — Instalar la dependencia

```bash
pnpm add @xyflow/react
```

### Paso 3.2 — Crear el Componente de Topología

Crear nuevo archivo: `src/pages/TopologyView/TopologyView.tsx`

```typescript
import React, { useMemo } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  Node,
  Edge,
  BackgroundVariant
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useDesignerStore } from '../../store/useDesignerStore';

export const TopologyView: React.FC = () => {
  const racks = useDesignerStore(state => state.racks);
  const connections = useDesignerStore(state => state.connections);
  
  const allDevices = useMemo(() => racks.flatMap(r => r.devices), [racks]);

  // Convertir equipos del store a nodos de React Flow
  const nodes: Node[] = useMemo(() => {
    return allDevices.map((device, index) => ({
      id: device.instanceId,
      type: 'default',
      position: {
        // Layout automático en grid: 5 columnas
        x: (index % 5) * 220,
        y: Math.floor(index / 5) * 120,
      },
      data: {
        label: (
          <div style={{ textAlign: 'center', fontSize: '12px' }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: device.color,
              margin: '0 auto 4px'
            }} />
            <strong>{device.customName || device.name}</strong>
            <br />
            <span style={{ color: '#94a3b8', fontSize: '10px' }}>
              {device.type} · {device.ipAddress || 'Sin IP'}
            </span>
          </div>
        )
      },
      style: {
        background: '#1e293b',
        border: `2px solid ${device.color}`,
        borderRadius: '8px',
        color: 'white',
        width: 180,
      }
    }));
  }, [allDevices]);

  // Convertir conexiones del store a aristas de React Flow
  const edges: Edge[] = useMemo(() => {
    return connections.map(conn => ({
      id: conn.id,
      source: conn.sourceDeviceId,
      target: conn.targetDeviceId,
      label: `${conn.cableType} · ${conn.sourcePort}→${conn.targetPort}`,
      style: { stroke: conn.color, strokeWidth: 2 },
      labelStyle: { fill: conn.color, fontSize: 10 },
      type: 'smoothstep',
      animated: true, // Línea animada (efecto de flujo de datos)
    }));
  }, [connections]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#0a0f1e' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        attributionPosition="bottom-right"
      >
        <MiniMap
          nodeColor={(node) => (node.style?.borderColor as string) || '#3b82f6'}
          style={{ background: '#1e293b', border: '1px solid #334155' }}
        />
        <Controls style={{ background: '#1e293b', border: '1px solid #334155' }} />
        <Background variant={BackgroundVariant.Dots} color="#334155" gap={20} />
      </ReactFlow>
    </div>
  );
};
```

### Paso 3.3 — Agregar Switch de Vista en Designer.tsx

```typescript
// Estado para controlar qué vista está activa
const [viewMode, setViewMode] = useState<'rack' | 'topology'>('rack');
```

```tsx
{/* Botones de cambio de vista — en la toolbar */}
<div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
  <button
    onClick={() => setViewMode('rack')}
    style={{
      background: viewMode === 'rack' ? 'var(--primary-color)' : 'transparent',
      color: 'white', border: 'none', padding: '0.3rem 0.75rem',
      cursor: 'pointer', fontSize: '0.8rem'
    }}
  >
    🗄️ Racks
  </button>
  <button
    onClick={() => setViewMode('topology')}
    style={{
      background: viewMode === 'topology' ? 'var(--primary-color)' : 'transparent',
      color: 'white', border: 'none', padding: '0.3rem 0.75rem',
      cursor: 'pointer', fontSize: '0.8rem'
    }}
  >
    🌐 Topología
  </button>
</div>
```

```tsx
{/* Render condicional de la vista */}
{viewMode === 'rack' ? (
  <div className="canvas-viewport" ...>
    {/* lienzo de racks actual */}
  </div>
) : (
  <div style={{ flex: 1, position: 'relative' }}>
    <TopologyView />
  </div>
)}
```

### ✅ Criterios de Aceptación Fase 3

- [ ] El botón "🌐 Topología" cambia la vista sin perder el estado del lienzo.
- [ ] Cada equipo aparece como un nodo con su color, nombre e IP.
- [ ] Cada conexión aparece como una arista animada con el color del cable.
- [ ] El minimap de la esquina muestra la topología completa.
- [ ] Los controles de zoom de React Flow funcionan (rueda del mouse).
- [ ] Si se agrega una conexión en la vista de racks, aparece en topología sin recargar.

---

## FASE 4 — Múltiples Salas y Grupos de Racks

**Duración estimada:** 3 semanas  
**Dificultad:** ⭐⭐⭐⭐☆  
**Valor:** Permite modelar centros de datos grandes con múltiples ambientes.

### Concepto

Actualmente existe una sola "sala" con racks. Vamos a agregar el concepto de **Sala** (Room) que contiene racks. El usuario puede tener Sala A, Sala B, Piso 3, etc. y navegar entre ellas.

### Paso 4.1 — Actualizar el Modelo de Datos

Editar `src/types/rack.ts`:

```typescript
// Nuevo tipo para agrupar racks en una sala
export interface Room {
  id: string;
  name: string;
  description?: string; // Descripción opcional (ej. "Datacenter Principal")
  rackIds: string[];    // IDs de los racks que pertenecen a esta sala
}
```

### Paso 4.2 — Actualizar el Store

Editar `src/store/useDesignerStore.ts`:

```typescript
export interface DesignerState {
  rooms: Room[];           // ← NUEVO
  activeRoomId: string;    // ← NUEVO — sala actualmente visible
  racks: RackData[];
  // ... resto igual
  
  addRoom: (room: Room) => void;          // ← NUEVO
  updateRoom: (roomId: string, updates: Partial<Room>) => void; // ← NUEVO
  removeRoom: (roomId: string) => void;   // ← NUEVO
  setActiveRoom: (roomId: string) => void; // ← NUEVO
}

// En el estado inicial:
{
  rooms: [{ id: 'room-default', name: 'Sala A: Centro de Datos', rackIds: [] }],
  activeRoomId: 'room-default',
  // ...
}
```

### Paso 4.3 — Crear la Barra de Navegación de Salas

Crear nuevo archivo: `src/components/RoomTabs/RoomTabs.tsx`

```tsx
import React, { useState } from 'react';
import { useDesignerStore } from '../../store/useDesignerStore';

export const RoomTabs: React.FC = () => {
  const rooms = useDesignerStore(state => state.rooms);
  const activeRoomId = useDesignerStore(state => state.activeRoomId);
  const setActiveRoom = useDesignerStore(state => state.setActiveRoom);
  const addRoom = useDesignerStore(state => state.addRoom);
  const removeRoom = useDesignerStore(state => state.removeRoom);
  
  const handleAddRoom = () => {
    const name = prompt('Nombre de la nueva sala:');
    if (!name?.trim()) return;
    addRoom({
      id: `room-${Date.now()}`,
      name: name.trim(),
      rackIds: [],
    });
  };

  return (
    <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center', padding: '0.5rem 1rem', borderBottom: '1px solid var(--border-color)' }}>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '0.5rem' }}>🏢 Salas:</span>
      
      {rooms.map(room => (
        <div key={room.id} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <button
            onClick={() => setActiveRoom(room.id)}
            style={{
              padding: '0.3rem 0.75rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid',
              borderColor: activeRoomId === room.id ? 'var(--primary-color)' : 'var(--border-color)',
              background: activeRoomId === room.id ? 'rgba(59,130,246,0.15)' : 'transparent',
              color: activeRoomId === room.id ? 'var(--primary-color)' : 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '0.8rem',
            }}
          >
            {room.name}
          </button>
          {rooms.length > 1 && (
            <button
              onClick={() => {
                if (confirm(`¿Eliminar "${room.name}" y todos sus racks?`)) {
                  removeRoom(room.id);
                }
              }}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginLeft: '2px', fontSize: '0.7rem' }}
            >×</button>
          )}
        </div>
      ))}
      
      <button
        onClick={handleAddRoom}
        style={{
          padding: '0.3rem 0.5rem',
          borderRadius: 'var(--radius-sm)',
          border: '1px dashed var(--border-color)',
          background: 'transparent',
          color: 'var(--text-muted)',
          cursor: 'pointer',
          fontSize: '0.8rem',
        }}
      >
        + Nueva Sala
      </button>
    </div>
  );
};
```

### Paso 4.4 — Agregar Grupos Visuales en el Lienzo

Los grupos son etiquetas de texto que aparecen sobre un conjunto de racks en el lienzo para organizarlos visualmente (ej. "Fila 1 — Core"). Se implementan como metadatos opcionales en `RackData`:

```typescript
// Agregar a RackData en types/rack.ts:
export interface RackData {
  id: string;
  name: string;
  totalUnits: number;
  devices: MountedDevice[];
  groupLabel?: string;  // ← NUEVO: etiqueta de grupo (opcional)
  color?: string;       // ← NUEVO: color del grupo para identificación visual
}
```

En el lienzo, cuando se renderizan los racks, agrupar los que tienen el mismo `groupLabel` bajo un separador visual.

### ✅ Criterios de Aceptación Fase 4

- [ ] El usuario puede crear múltiples salas desde la barra de tabs.
- [ ] Cambiar de sala muestra solo los racks de esa sala.
- [ ] Los racks creados desde el botón "+ Agregar Rack" pertenecen a la sala activa.
- [ ] Eliminar una sala solicita confirmación y borra sus racks y conexiones.
- [ ] El nombre de la sala activa es editable haciendo click sobre el tab.
- [ ] Los grupos de racks se muestran con un borde de color y etiqueta.
- [ ] El proyecto `.rack` exportado incluye las salas y sus racks.

---

## FASE 5 — Funcionalidades de Productividad

**Duración estimada:** 4 semanas  
**Dificultad:** Variable (ver sub-tareas)  
**Valor:** Mejora la experiencia diaria de los usuarios frecuentes.

---

### 5A — Buscar en el Lienzo (Ctrl+F)

**Dificultad:** ⭐⭐☆☆☆  
**Tiempo:** 3-4 días

Agregar estado y UI para un buscador flotante que resalta equipos en el lienzo.

```typescript
const [canvasSearch, setCanvasSearch] = useState('');
const [highlightedIds, setHighlightedIds] = useState<string[]>([]);

// Cuando cambia la búsqueda, calcular qué equipos coinciden
useEffect(() => {
  if (!canvasSearch.trim()) {
    setHighlightedIds([]);
    return;
  }
  const term = canvasSearch.toLowerCase();
  const matched = racks.flatMap(r => r.devices)
    .filter(d =>
      d.customName?.toLowerCase().includes(term) ||
      d.name.toLowerCase().includes(term) ||
      d.ipAddress?.toLowerCase().includes(term) ||
      d.macAddress?.toLowerCase().includes(term)
    )
    .map(d => d.instanceId);
  setHighlightedIds(matched);
}, [canvasSearch, racks]);
```

Pasar `highlightedIds` al componente `MountedDeviceItem` y agregar un estilo especial (borde pulsante) cuando el equipo está en la lista.

Atajo: `Ctrl+F` abre el buscador y enfoca el input. `Escape` cierra.

---

### 5B — Importar desde CSV

**Dificultad:** ⭐⭐⭐☆☆  
**Tiempo:** 1 semana

Crear un botón "📥 Importar CSV" en la toolbar que abre un selector de archivo `.csv`.

El CSV esperado tiene este formato:
```csv
rack_name,device_name,type,units,start_unit,custom_name,ip,mac,brand,serial
Rack A1,Switch 48p,Switch,1,10,SW-CORE-01,10.0.0.1,AA:BB:CC:DD:EE:FF,Cisco,SN001
```

El script de importación:
1. Parsea el CSV con PapaParse (ya instalado).
2. Agrupa filas por `rack_name`. Si el rack no existe, lo crea.
3. Para cada fila, busca el tipo de equipo en el catálogo o crea uno nuevo.
4. Llama a `addDeviceToRack()` para cada fila.

---

### 5C — Notas por Equipo

**Dificultad:** ⭐⭐☆☆☆  
**Tiempo:** 2-3 días

Agregar el campo `notes?: string` a `MountedDevice` en `types/rack.ts`.

Agregar un campo `textarea` en `EditDeviceModal`:
```tsx
<div className="form-row">
  <div className="form-group" style={{ flex: 1 }}>
    <label>Notas / Observaciones</label>
    <textarea
      value={notes}
      onChange={e => setNotes(e.target.value)}
      placeholder="Ej: Pendiente actualización de firmware. Mantenimiento programado 15/06."
      rows={3}
      style={{ width: '100%', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '0.5rem', resize: 'vertical' }}
    />
  </div>
</div>
```

Mostrar las notas en el tooltip del equipo con un ícono 📝 si tiene contenido.

---

### 5D — Dashboard de Potencia Avanzado

**Dificultad:** ⭐⭐⭐☆☆  
**Tiempo:** 1 semana

Crear un nuevo modal o panel lateral con:

- **Consumo por rack** — Tabla con: Rack, U usadas, Equipos, Watts, % del límite PDU.
- **Configuración de PDU** — Campo editable en `RackData`: `pduCapacityW?: number` (capacidad del PDU del rack en Watts). Por defecto, asumir 5000W (5kW típico para un rack de 42U).
- **Indicador de alerta** — Si el consumo de un rack supera el 80% del PDU, mostrar en rojo.
- **Estimación de costo** — Input de "precio por kWh" (guardado en store) y cálculo mensual: `potencia_kW × 24h × 30días × precio`.

---

### 5E — QR Code por Equipo

**Dificultad:** ⭐⭐⭐☆☆  
**Tiempo:** 1 semana

Instalar:
```bash
pnpm add qrcode.react
```

Agregar en `EditDeviceModal` un botón "🔗 Generar QR" que muestra un modal con el QR code del equipo. El QR codifica un JSON con: nombre, IP, rack, posición, número de serie.

Para imprimir: usar `window.print()` con estilos CSS de impresión específicos (`@media print`).

---

### 5F — Autoguardado

**Dificultad:** ⭐⭐☆☆☆  
**Tiempo:** 2-3 días

```typescript
// En App.tsx o Designer.tsx
const [lastSaved, setLastSaved] = useState<Date | null>(null);

useEffect(() => {
  // Autoguardar cada 5 minutos si hay racks
  if (racks.length === 0) return;
  
  const interval = setInterval(() => {
    exportProjectToRackFile(); // Función ya existente
    setLastSaved(new Date());
  }, 5 * 60 * 1000); // 5 minutos
  
  return () => clearInterval(interval);
}, [racks]);
```

Mostrar en el header: `"💾 Guardado hace 3 min"` usando `formatDistanceToNow` de la librería `date-fns`.

---

## 📅 Cronograma Sugerido

```
Semana 1-2:   FASE 1 — Historial Undo/Redo
Semana 3-5:   FASE 2 — Conexiones Visuales SVG
Semana 6-8:   FASE 3 — Vista de Topología (React Flow)
Semana 9-11:  FASE 4 — Múltiples Salas
Semana 12:    FASE 5A — Buscar en Lienzo
Semana 13:    FASE 5B — Importar CSV
Semana 13:    FASE 5C — Notas por Equipo
Semana 14:    FASE 5D — Dashboard Potencia
Semana 15:    FASE 5E — QR Codes
Semana 16:    FASE 5F — Autoguardado + Testing General
```

---

## 🛑 Errores Comunes a Evitar

| Error | Por qué pasa | Cómo evitarlo |
|---|---|---|
| `Cannot read properties of null` | Acceder a un elemento DOM que aún no existe | Siempre verificar `if (!element) return` antes de usar `getElementById` |
| Cambios que no se reflejan en la UI | Mutar el estado directamente sin Immer | Siempre usar `set(produce(...))` en el store, nunca `state.racks.push()` directamente |
| El drag deja de funcionar | Agregar un `onClick` en un elemento draggable sin `stopPropagation` | Agregar `onPointerDown={(e) => e.stopPropagation()}` en botones dentro de items draggables |
| TypeScript se queja de tipos | Agregar una propiedad al store sin declarar su tipo | Siempre agregar la propiedad tanto al `interface DesignerState` como al estado inicial |
| El `persist` no guarda la nueva propiedad | Olvidar agregarla a `partialize` | Revisar la función `partialize` del middleware `persist` y agregar la nueva propiedad |
| Las líneas SVG están desalineadas | El zoom CSS afecta las coordenadas de `getBoundingClientRect` | Siempre calcular las coordenadas relativas al canvas (restar `canvasRect`) y tener en cuenta el valor de zoom actual |

---

## 🔧 Comandos Útiles de Referencia

```bash
# Iniciar la app en desarrollo
pnpm run dev:electron

# Verificar que el código TypeScript no tiene errores
pnpm tsc --noEmit

# Instalar una nueva dependencia
pnpm add nombre-libreria

# Instalar una dependencia solo para desarrollo
pnpm add -D nombre-libreria

# Ver qué hay en el localStorage (en la consola del navegador)
JSON.parse(localStorage.getItem('rack-designer-storage'))

# Limpiar el localStorage si el estado está corrupto
localStorage.removeItem('rack-designer-storage')
```

---

*Plan de desarrollo generado para Rack Designer Inventory — Mayo 2026*
