import React, { useEffect, useState } from 'react';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { useUndoRedo } from '../../hooks/useUndoRedo';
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
import { Input } from '../../components/Input/Input';
import { EditDeviceModal } from '../../components/EditDeviceModal/EditDeviceModal';
import { ConnectionLines } from '../../components/ConnectionLines/ConnectionLines';
import { SidebarHeader } from '../../components/SidebarHeader/SidebarHeader';
import { TopologyView } from '../TopologyView/TopologyView';
import { RoomTabs } from '../../components/RoomTabs/RoomTabs';
import type { CatalogDevice, MountedDevice } from '../../types/rack';
import { exportElementToPng, exportInventoryToCsv, exportConnectionsToCsv, exportAllToExcel } from '../../utils/exportUtils';
import { exportProjectToRackFile, importProjectFromRackFile, importExampleProject, importProjectFromCsv } from '../../utils/projectUtils';
import { CableTypeModal } from '../../components/CableTypeModal/CableTypeModal';
import './Designer.css';

type BottomTab = 'inventory' | 'connections';

export const Designer: React.FC = () => {
  const allRacks = useDesignerStore(state => state.racks);
  const activeRoomId = useDesignerStore(state => state.activeRoomId);
  const addRack = useDesignerStore((state) => state.addRack);
  
  // Filtrar los racks para mostrar solo los de la sala activa (y dar soporte a racks antiguos sin roomId)
  const racks = allRacks.filter(r => r.roomId === activeRoomId || (!r.roomId && activeRoomId === 'room-1'));

  const addDeviceToRack = useDesignerStore(state => state.addDeviceToRack);
  const removeDeviceFromRack = useDesignerStore(state => state.removeDeviceFromRack);
  const resetStore = useDesignerStore(state => state.resetStore);
  const editingMountedDevice = useDesignerStore(state => state.editingMountedDevice);
  const setEditingMountedDevice = useDesignerStore(state => state.setEditingMountedDevice);
  
  // Activar atajos de teclado globales (Ctrl+Z, Ctrl+Y)
  useKeyboardShortcuts();
  const { undo, redo, canUndo, canRedo } = useUndoRedo();

  const [activeTab, setActiveTab] = useState<BottomTab>('inventory');
  const [activeToolbarTab, setActiveToolbarTab] = useState<'project' | 'image' | 'table'>('project');
  const [isConnectionModalOpen, setIsConnectionModalOpen] = useState(false);
  const [isCableTypeModalOpen, setIsCableTypeModalOpen] = useState(false);
  const [editingConnectionId, setEditingConnectionId] = useState<string | null>(null);
  
  const [inventorySearch, setInventorySearch] = useState('');
  const [connectionSearch, setConnectionSearch] = useState('');
  const [canvasSearch, setCanvasSearch] = useState('');

  const [activeDevice, setActiveDevice] = useState<CatalogDevice | MountedDevice | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isCanvasCollapsed, setIsCanvasCollapsed] = useState(false);
  const [showConnections, setShowConnections] = useState(true);
  const [viewMode, setViewMode] = useState<'physical' | 'topology'>('physical');

  // Sensores para arrastrar (soporte para mouse y táctil)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px de movimiento antes de activar el drag
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250, // 250ms presionando para activar el drag táctil
        tolerance: 5, // 5px de tolerancia
      },
    })
  );

  useEffect(() => {
    if (racks.length === 0) {
      addRack({
        id: `rack-${Date.now()}`,
        roomId: activeRoomId,
        name: 'Rack Principal A1',
        totalUnits: 42,
        devices: []
      });
    }
  }, [racks.length, addRack, activeRoomId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        const searchInput = document.getElementById('canvas-search-input');
        if (searchInput) {
          searchInput.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    if (event.active.data.current?.type === 'catalog_device') {
      setActiveDevice(event.active.data.current.device as CatalogDevice);
    } else if (event.active.data.current?.type === 'mounted_device') {
      setActiveDevice(event.active.data.current.device as CatalogDevice);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDevice(null);
    const { active, over } = event;

    if (!over) return; 

    if ((active.data.current?.type === 'catalog_device' || active.data.current?.type === 'mounted_device') && over.data.current?.type === 'rack_unit') {
      const device = active.data.current.device as CatalogDevice;
      const targetRackId = over.data.current.rackId as string;
      const startUnit = over.data.current.unitNumber as number;

      const targetRack = racks.find(r => r.id === targetRackId);
      if (!targetRack) return;

      const newDeviceEndUnit = startUnit + device.units - 1;

      if (newDeviceEndUnit > targetRack.totalUnits) return; 

      const isColliding = targetRack.devices.some(existingDevice => {
        if (active.data.current?.type === 'mounted_device' && existingDevice.instanceId === (device as MountedDevice).instanceId) {
          return false;
        }
        const existingStart = existingDevice.startUnit;
        const existingEnd = existingDevice.startUnit + existingDevice.units - 1;
        return startUnit <= existingEnd && newDeviceEndUnit >= existingStart;
      });

      if (isColliding) return; 

      if (active.data.current?.type === 'mounted_device') {
        const mountedDevice = device as MountedDevice;
        const sourceRack = racks.find(r => r.devices.some(d => d.instanceId === mountedDevice.instanceId));
        if (sourceRack) {
          removeDeviceFromRack(sourceRack.id, mountedDevice.instanceId);
        }
        addDeviceToRack(targetRackId, {
          ...mountedDevice,
          startUnit
        });
      } else {
        addDeviceToRack(targetRackId, {
          ...device,
          instanceId: `inst-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          startUnit,
          customName: `${device.name} #${targetRack.devices.length + 1}`,
          ipAddress: '',
          macAddress: ''
        });
      }
    }
  };

  const handleReset = () => {
    if (window.confirm('¿Estás seguro de que quieres borrar todo el diseño? Esta acción no se puede deshacer.')) {
      resetStore();
    }
  };

  const openNewConnectionModal = () => {
    setEditingConnectionId(null);
    setIsConnectionModalOpen(true);
  };

  const openEditConnectionModal = (connId: string) => {
    setEditingConnectionId(connId);
    setIsConnectionModalOpen(true);
  };

  const handleDragCancel = () => {
    setActiveDevice(null);
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, 1.8));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.5));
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
    e.target.value = '';
  };

  const handleImportCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await importProjectFromCsv(file);
      alert('CSV importado exitosamente.');
    } catch (error) {
      const err = error as Error;
      alert(`Error al importar CSV: ${err.message}`);
    }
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

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={pointerWithin} 
      onDragStart={handleDragStart} 
      onDragEnd={handleDragEnd} 
      onDragCancel={handleDragCancel}
    >
      <div className="designer-layout">
        <aside className="designer-sidebar" style={{ display: 'flex', flexDirection: 'column', padding: '0' }}>
          <div style={{ padding: '1rem 1rem 0 1rem' }}>
            <SidebarHeader />
          </div>
          <div style={{ flex: 1, overflow: 'auto' }}>
            <DeviceLibrary />
          </div>
        </aside>
        
        <div className="designer-main-column">
          <main className="designer-canvas" style={isCanvasCollapsed ? { flex: '0 0 30%', minHeight: '200px' } : undefined}>
            {/* Contenedor Principal de Toolbars */}
            <div className="canvas-toolbar-container" style={{ display: 'flex', flexDirection: 'column' }}>
              
              {/* TOP ROW: Menus & Search */}
              <div className="canvas-toolbar top-row" style={{ 
                display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '2rem',
                padding: '0.5rem 1rem', borderBottom: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-surface)', position: 'relative', zIndex: 50
              }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <div className="dropdown">
                      <button className="dropdown-btn">🔧 Proyecto ▾</button>
                      <div className="dropdown-content">
                        <Button variant="primary" onClick={() => {
                            addRack({
                              id: `rack-${Date.now()}`,
                              roomId: activeRoomId,
                              name: `Gabinete ${racks.length + 1}`,
                              totalUnits: 42,
                              devices: []
                            });
                          }} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', width: '100%', textAlign: 'left' }}>
                          + Añadir Gabinete
                        </Button>
                        <Button variant="primary" onClick={exportProjectToRackFile} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', width: '100%', textAlign: 'left' }}>
                          💾 Guardar (.rack)
                        </Button>
                        <div style={{ position: 'relative', overflow: 'hidden', width: '100%' }}>
                          <Button variant="secondary" onClick={() => {}} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', width: '100%', textAlign: 'left' }}>
                            📂 Abrir (.rack)
                          </Button>
                          <input 
                            type="file" 
                            accept=".rack" 
                            onChange={handleImportFile}
                            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                            title="Importar archivo de proyecto"
                          />
                        </div>
                        <div style={{ position: 'relative', overflow: 'hidden', width: '100%', marginTop: '2px' }}>
                          <Button variant="secondary" onClick={() => {}} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', width: '100%', textAlign: 'left' }}>
                            📥 Importar CSV
                          </Button>
                          <input 
                            type="file" 
                            accept=".csv" 
                            onChange={handleImportCsvFile}
                            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                            title="Importar dispositivos desde CSV"
                          />
                        </div>
                        <Button variant="secondary" onClick={handleLoadExample} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', width: '100%', textAlign: 'left' }}>
                          🚀 Cargar Ejemplo
                        </Button>
                        <Button variant="danger" onClick={handleReset} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', width: '100%', textAlign: 'left', marginTop: '0.5rem' }}>
                          🗑️ Limpiar Todo
                        </Button>
                      </div>
                    </div>

                    <div className="dropdown">
                      <button className="dropdown-btn">🖼️ Exportar Imagen ▾</button>
                      <div className="dropdown-content">
                        <Button variant="secondary" onClick={() => exportElementToPng('canvas-area-capture', 'diseño_datacenter')} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', width: '100%', textAlign: 'left' }}>
                          📷 Exportar Lienzo
                        </Button>
                        <Button variant="secondary" onClick={() => exportElementToPng(`rack-${racks[0]?.id}-capture`, 'gabinete')} disabled={racks.length === 0} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', width: '100%', textAlign: 'left' }}>
                          📷 Exportar Primer Gabinete
                        </Button>
                      </div>
                    </div>

                    <div className="dropdown">
                      <button className="dropdown-btn">📊 Exportar Datos ▾</button>
                      <div className="dropdown-content">
                        <Button variant="secondary" onClick={() => exportInventoryToCsv(racks)} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', width: '100%', textAlign: 'left' }}>
                          📑 Inventario (CSV)
                        </Button>
                        <Button variant="secondary" onClick={() => exportConnectionsToCsv(useDesignerStore.getState().connections)} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', width: '100%', textAlign: 'left' }}>
                          🔗 Conexiones (CSV)
                        </Button>
                        <Button variant="primary" onClick={() => exportAllToExcel(racks, useDesignerStore.getState().connections)} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', width: '100%', textAlign: 'left', marginTop: '0.2rem' }}>
                          📗 Reporte Completo (Excel)
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Buscador de Lienzo */}
                  <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(0,0,0,0.2)', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
                    <span style={{ fontSize: '0.85rem', marginRight: '0.35rem', opacity: 0.7 }}>🔍</span>
                    <input 
                      id="canvas-search-input"
                      type="text"
                      placeholder="Buscar equipo... (Ctrl+F)"
                      value={canvasSearch}
                      onChange={(e) => setCanvasSearch(e.target.value)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.85rem', width: '180px' }}
                    />
                  </div>
              </div>

              {/* SECOND ROW: Room Tabs & Tools */}
              <div className="canvas-toolbar sub-row" style={{ 
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                padding: '0 1rem 0 0', borderBottom: '1px solid var(--border-color)',
                backgroundColor: 'rgba(0,0,0,0.15)', position: 'relative', zIndex: 49
              }}>
                <RoomTabs />
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0' }}>


                  
                  {/* Botones Deshacer / Rehacer */}
                  <div style={{ display: 'flex', gap: '0.15rem', alignItems: 'center', marginLeft: '0.25rem' }}>
                    <button 
                      onClick={() => undo()}
                      disabled={!canUndo}
                      title="Deshacer (Ctrl+Z)"
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: canUndo ? 'var(--text-main)' : 'var(--text-muted)',
                        cursor: canUndo ? 'pointer' : 'not-allowed',
                        padding: '0.2rem 0.5rem',
                        fontSize: '1.2rem',
                        opacity: canUndo ? 1 : 0.5
                      }}
                    >
                      ↶
                    </button>
                    <button 
                      onClick={() => redo()}
                      disabled={!canRedo}
                      title="Rehacer (Ctrl+Y)"
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: canRedo ? 'var(--text-main)' : 'var(--text-muted)',
                        cursor: canRedo ? 'pointer' : 'not-allowed',
                      }}
                    >
                      ↪
                    </button>
                  </div>

                  {/* Toggle Conexiones */}
                  <div style={{ display: 'flex', alignItems: 'center', marginLeft: '0.25rem' }}>
                    <button
                      onClick={() => setShowConnections(!showConnections)}
                      title={showConnections ? "Ocultar Cables" : "Mostrar Cables"}
                      style={{
                        background: showConnections ? 'rgba(0, 255, 200, 0.15)' : 'rgba(0,0,0,0.25)',
                        border: `1px solid ${showConnections ? 'var(--primary-color)' : 'var(--border-color)'}`,
                        color: showConnections ? 'var(--primary-color)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '0.2rem 0.45rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.95rem',
                        lineHeight: 1,
                        transition: 'all 0.15s'
                      }}
                    >
                      🔌
                    </button>
                  </div>

                  {/* Toggle Físico / Topología */}
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    backgroundColor: 'rgba(0,0,0,0.25)', 
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    marginLeft: '0.5rem',
                    overflow: 'hidden'
                  }}>
                    <button 
                      onClick={() => setViewMode('physical')}
                      style={{ 
                        background: viewMode === 'physical' ? 'var(--primary-color)' : 'transparent',
                        color: viewMode === 'physical' ? '#000' : 'var(--text-muted)',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0.2rem 0.5rem',
                        fontSize: '0.85rem',
                        fontWeight: 'bold'
                      }}>
                      Lienzo
                    </button>
                    <button 
                      onClick={() => setViewMode('topology')}
                      style={{ 
                        background: viewMode === 'topology' ? 'var(--primary-color)' : 'transparent',
                        color: viewMode === 'topology' ? '#000' : 'var(--text-muted)',
                        border: 'none',
                        borderLeft: '1px solid var(--border-color)',
                        cursor: 'pointer',
                        padding: '0.2rem 0.5rem',
                        fontSize: '0.85rem',
                        fontWeight: 'bold'
                      }}>
                      Topología
                    </button>
                  </div>

                  {/* Zoom DOCKED inside Toolbar (No floating overlap!) */}
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.15rem', 
                    backgroundColor: 'rgba(0,0,0,0.25)', 
                    padding: '2px', 
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    marginLeft: '0.5rem'
                  }}>
                    <button onClick={handleZoomOut} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem 0.4rem', fontWeight: 'bold' }}>-</button>
                    <span style={{ fontSize: '0.75rem', padding: '0 0.25rem', color: 'var(--text-main)', minWidth: '38px', textAlign: 'center', fontWeight: '600' }}>
                      {Math.round(zoom * 100)}%
                    </span>
                    <button onClick={handleZoomIn} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem 0.4rem', fontWeight: 'bold' }}>+</button>
                    <button onClick={handleZoomReset} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', fontSize: '0.7rem', cursor: 'pointer', padding: '0.2rem 0.3rem', marginLeft: '2px', borderLeft: '1px solid var(--border-color)' }}>1:1</button>
                  </div>
                  </div>
                </div>
              </div>

            {/* Area de Lienzo (Optimizada contra Scrollbars redundantes) */}
            <div className="canvas-viewport" style={{ flex: 1, overflow: 'auto', display: 'flex', position: 'relative' }}>
              {viewMode === 'physical' ? (
                <div 
                  className="canvas-area" 
                  id="canvas-area-capture" 
                  style={{ 
                    zoom: zoom,
                    minHeight: '100%',
                    display: 'flex',
                    gap: '3rem',
                    padding: '2.5rem 3.5rem',
                    minWidth: 'max-content',
                    alignItems: 'flex-start',
                    justifyContent: racks.length === 1 ? 'center' : 'flex-start'
                  }}
                >
                  {(() => {
                    const groupsMap = new Map<string, { label: string; color: string; racks: typeof racks }>();
                    const ungrouped: typeof racks = [];

                    racks.forEach(r => {
                      if (r.groupLabel) {
                        if (!groupsMap.has(r.groupLabel)) {
                          groupsMap.set(r.groupLabel, { label: r.groupLabel, color: r.color || 'var(--primary-color)', racks: [] });
                        }
                        groupsMap.get(r.groupLabel)!.racks.push(r);
                      } else {
                        ungrouped.push(r);
                      }
                    });

                    return (
                      <>
                        {Array.from(groupsMap.values()).map(group => (
                          <div key={`group-${group.label}`} style={{
                            display: 'flex',
                            gap: '3rem',
                            padding: '1.5rem',
                            border: `2px dashed ${group.color}`,
                            borderRadius: '8px',
                            position: 'relative',
                            backgroundColor: 'rgba(0, 0, 0, 0.1)'
                          }}>
                            <div style={{
                              position: 'absolute',
                              top: '-12px',
                              left: '16px',
                              background: 'var(--bg-base)',
                              padding: '0 8px',
                              color: group.color,
                              fontWeight: 'bold',
                              fontSize: '0.9rem',
                              borderRadius: '4px'
                            }}>
                              {group.label}
                            </div>
                            {group.racks.map(rack => (
                              <div key={rack.id} id={`rack-${rack.id}-capture`} style={{ width: '380px', flexShrink: 0 }}>
                                <Rack rack={rack} searchQuery={canvasSearch} />
                              </div>
                            ))}
                          </div>
                        ))}

                        {ungrouped.map(rack => (
                          <div key={rack.id} id={`rack-${rack.id}-capture`} style={{ width: '380px', flexShrink: 0 }}>
                            <Rack rack={rack} searchQuery={canvasSearch} />
                          </div>
                        ))}
                      </>
                    );
                  })()}
                  
                  {/* SVG Overlay para Líneas de Conexión */}
                  {showConnections && <ConnectionLines zoom={zoom} />}
                </div>
              ) : (
                <div style={{ width: '100%', height: '100%' }}>
                  <TopologyView />
                </div>
              )}
            </div>
          </main>
          
          {/* Toggle Button to Resize Canvas vs Table */}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '-0.25rem', marginBottom: '-0.25rem', zIndex: 10, position: 'relative' }}>
            <button 
              onClick={() => setIsCanvasCollapsed(!isCanvasCollapsed)}
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                padding: '2px 16px',
                cursor: 'pointer',
                color: 'var(--text-main)',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: 'var(--shadow-sm)',
                transition: 'all 0.2s'
              }}
              title={isCanvasCollapsed ? "Expandir lienzo" : "Contraer lienzo y expandir tabla"}
            >
              {isCanvasCollapsed ? '🔽 Expandir Lienzo' : '🔼 Ver Tabla Completa'}
            </button>
          </div>

          <section className="designer-bottom-panel" style={isCanvasCollapsed ? { flex: '1', height: 'auto' } : undefined}>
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
              
              <div style={{ flex: 1, padding: '0 1rem', display: 'flex', alignItems: 'center' }}>
                <Input 
                  placeholder={activeTab === 'inventory' ? "🔍 Buscar equipo, IP, MAC..." : "🔍 Buscar conexión..."}
                  value={activeTab === 'inventory' ? inventorySearch : connectionSearch}
                  onChange={e => activeTab === 'inventory' ? setInventorySearch(e.target.value) : setConnectionSearch(e.target.value)}
                  style={{ width: '250px', margin: 0, padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                />
              </div>

              {activeTab === 'connections' && (
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Button variant="secondary" onClick={() => setIsCableTypeModalOpen(true)} style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem' }}>
                    + Tipo de Cable
                  </Button>
                  <Button variant="primary" onClick={openNewConnectionModal} style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem' }}>
                    + Nueva Conexión
                  </Button>
                </div>
              )}
            </div>
            
            <div className="bottom-content">
              {activeTab === 'inventory' ? <InventoryTable searchTerm={inventorySearch} /> : <ConnectionTable searchTerm={connectionSearch} onEdit={openEditConnectionModal} />}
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
          <div className="device-item" style={{ width: '280px', backgroundColor: 'var(--bg-surface-glass)', opacity: 0.9, cursor: 'grabbing', zIndex: 9999, borderLeftColor: activeDevice.color }}>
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
