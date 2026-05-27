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
import { Input } from '../../components/Input/Input';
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
  
  const [inventorySearch, setInventorySearch] = useState('');
  const [connectionSearch, setConnectionSearch] = useState('');

  const [activeDevice, setActiveDevice] = useState<CatalogDevice | MountedDevice | null>(null);
  const [zoom, setZoom] = useState(1);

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
        id: 'rack-1',
        name: 'Rack Principal A1',
        totalUnits: 42,
        devices: []
      });
    }
  }, [racks.length, addRack]);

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
        <aside className="designer-sidebar">
          <DeviceLibrary />
        </aside>
        
        <div className="designer-main-column">
          <main className="designer-canvas">
            {/* Toolbar Principal Rediseñada */}
            <div className="canvas-toolbar">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: '1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    🏢 <span style={{ color: 'var(--text-muted)' }}>Sala A:</span> Centro de Datos
                  </h2>
                  
                  {/* Pestañas del Toolbar */}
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
                      Exportar Datos
                    </button>
                  </div>
                </div>

                {/* Acciones del Toolbar según pestaña */}
                <div className="toolbar-export-actions" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  {activeToolbarTab === 'project' && (
                    <>
                      <Button variant="primary" onClick={exportProjectToRackFile} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}>
                        💾 Guardar (.rack)
                      </Button>
                      <div style={{ position: 'relative', overflow: 'hidden', display: 'inline-block' }}>
                        <Button variant="secondary" onClick={() => {}} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}>
                          📂 Abrir (.rack)
                        </Button>
                        <input 
                          type="file" 
                          accept=".rack" 
                          onChange={handleImportFile}
                          style={{ position: 'absolute', top: 0, right: 0, minWidth: '100%', minHeight: '100%', fontSize: '100px', textAlign: 'right', filter: 'alpha(opacity=0)', opacity: 0, outline: 'none', background: 'white', cursor: 'pointer', display: 'block' }} 
                        />
                      </div>
                      <Button variant="secondary" onClick={handleLoadExample} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', border: '1px solid var(--primary-color)', color: 'var(--text-cyan)', background: 'rgba(59, 130, 246, 0.05)' }}>
                        🚀 Cargar Ejemplo
                      </Button>
                      <Button variant="danger" onClick={handleReset} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}>
                        🗑️ Limpiar Todo
                      </Button>
                    </>
                  )}

                  {activeToolbarTab === 'image' && (
                    <>
                      <Button variant="primary" onClick={() => exportElementToPng('canvas-area-capture', 'lienzo_completo')} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}>
                        📸 Exportar Lienzo Completo
                      </Button>
                      
                      {racks.length > 0 ? (
                        <select 
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val) {
                              const selectedRack = racks.find(r => r.id === val);
                              if (selectedRack) {
                                exportElementToPng(`rack-${selectedRack.id}-capture`, `rack_${selectedRack.name.toLowerCase().replace(/\s+/g, '_')}`);
                              }
                              e.target.value = ''; 
                            }
                          }}
                          className="form-select"
                          style={{ 
                            fontSize: '0.75rem', 
                            padding: '0.4rem 1.5rem 0.4rem 0.5rem', 
                            height: '32px', 
                            backgroundColor: 'var(--bg-surface)', 
                            color: 'var(--text-main)', 
                            border: '1px solid var(--border-color)', 
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            outline: 'none'
                          }}
                          defaultValue=""
                        >
                          <option value="" disabled>-- Selecciona un Rack --</option>
                          {racks.map(rack => (
                            <option key={rack.id} value={rack.id}>
                              {rack.name} ({rack.totalUnits}U)
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </>
                  )}

                  {activeToolbarTab === 'table' && (
                    <>
                      <Button variant="secondary" onClick={() => exportInventoryToCsv(racks)} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}>
                        📄 CSV Inventario
                      </Button>
                      <Button variant="secondary" onClick={() => exportConnectionsToCsv(useDesignerStore.getState().connections, racks)} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}>
                        🔗 CSV Conexiones
                      </Button>
                      <Button variant="secondary" onClick={() => exportAllToExcel(racks, useDesignerStore.getState().connections)} style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', backgroundColor: '#107c41', color: 'white', border: 'none' }}>
                        📊 Libro Excel Completo
                      </Button>
                    </>
                  )}
                  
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
              <div 
                className="canvas-area" 
                id="canvas-area-capture" 
                style={{ 
                  transform: `scale(${zoom})`, 
                  transformOrigin: 'top left',
                  minHeight: '100%',
                  display: 'flex',
                  gap: '3rem',
                  padding: '2.5rem 3.5rem',
                  width: `calc(100% / ${zoom})`,
                  height: `calc(100% / ${zoom})`,
                  alignItems: 'flex-start',
                  justifyContent: racks.length === 1 ? 'center' : 'flex-start'
                }}
              >
                {racks.map(rack => (
                  <div key={rack.id} id={`rack-${rack.id}-capture`} style={{ minWidth: '300px', maxWidth: '440px', flexShrink: 0 }}>
                    <Rack rack={rack} />
                  </div>
                ))}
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
