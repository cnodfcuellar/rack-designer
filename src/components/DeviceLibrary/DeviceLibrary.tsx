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
  const activeRoomId = useDesignerStore(state => state.activeRoomId);
  const addRack = useDesignerStore(state => state.addRack);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<CatalogDevice | null>(null);
  
  // Filtros de búsqueda y categoría
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'server' | 'network' | 'storage' | 'ups'>('all');

  const handleEditDevice = (device: CatalogDevice) => {
    setEditingDevice(device);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setEditingDevice(null), 200); // Wait for transition
  };

  const handleAddRack = () => {
    const newRackId = `rack-${Date.now()}`;
    addRack({
      id: newRackId,
      roomId: activeRoomId,
      name: `Nuevo Rack ${racks.length + 1}`,
      totalUnits: 42,
      devices: []
    });
  };

  // Filtrado de equipos
  const filteredCatalog = catalog.filter(device => {
    const matchesSearch = device.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          device.type.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeCategory === 'all') return matchesSearch;
    if (activeCategory === 'server') return matchesSearch && device.type.toLowerCase() === 'server';
    if (activeCategory === 'storage') return matchesSearch && device.type.toLowerCase() === 'storage';
    if (activeCategory === 'ups') return matchesSearch && device.type.toLowerCase() === 'ups';
    if (activeCategory === 'network') {
      const type = device.type.toLowerCase();
      return matchesSearch && (type === 'switch' || type === 'router' || type === 'firewall' || type === 'patch_panel');
    }
    return matchesSearch;
  });

  return (
    <>
      <Card className="device-library" title="Catálogo de Equipos">
        {/* Botones de acción principal */}
        <div style={{ padding: '0 0.5rem 0.5rem', display: 'flex', gap: '0.5rem', justifyContent: 'flex-start', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={handleAddRack} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', flex: 1, whiteSpace: 'nowrap' }}>
            + Agregar Rack
          </Button>
          <Button variant="primary" onClick={() => setIsModalOpen(true)} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', flex: 1, whiteSpace: 'nowrap' }}>
            + Nuevo Equipo
          </Button>
        </div>

        {/* Buscador Integrado */}
        <div className="search-container" style={{ padding: '0 0.5rem 0.75rem' }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>🔍</span>
            <input 
              type="text" 
              placeholder="Buscar por nombre o tipo..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="library-search-input"
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem 0.5rem 2rem',
                backgroundColor: 'rgba(0, 0, 0, 0.25)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-main)',
                fontSize: '0.85rem',
                outline: 'none',
                transition: 'border-color var(--transition-fast)'
              }}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Píldoras de Categorías */}
        <div className="category-tabs-container" style={{ 
          padding: '0 0.5rem 0.75rem', 
          display: 'flex', 
          gap: '0.35rem', 
          overflowX: 'auto',
          whiteSpace: 'nowrap',
          scrollbarWidth: 'none' // Firefox
        }}>
          {(['all', 'server', 'network', 'storage', 'ups'] as const).map(cat => {
            const labelMap = { all: 'Todos', server: 'Servers', network: 'Red', storage: 'Storage', ups: 'Power' };
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: '0.3rem 0.65rem',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  borderRadius: '9999px',
                  border: '1px solid',
                  borderColor: isActive ? 'var(--primary-color)' : 'var(--border-color)',
                  backgroundColor: isActive ? 'rgba(59, 130, 246, 0.15)' : 'rgba(0, 0, 0, 0.15)',
                  color: isActive ? 'var(--primary-color)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
              >
                {labelMap[cat]}
              </button>
            );
          })}
        </div>

        {/* Lista de Equipos */}
        <div className="library-list">
          {filteredCatalog.length > 0 ? (
            filteredCatalog.map((device) => (
              <DraggableDevice key={device.id} device={device} onEdit={() => handleEditDevice(device)} />
            ))
          ) : (
            <div style={{ 
              padding: '2rem 1rem', 
              textAlign: 'center', 
              color: 'var(--text-muted)', 
              fontSize: '0.85rem',
              border: '1px dashed var(--border-color)',
              borderRadius: 'var(--radius-md)',
              margin: '0 0.5rem'
            }}>
              No se encontraron equipos
            </div>
          )}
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
