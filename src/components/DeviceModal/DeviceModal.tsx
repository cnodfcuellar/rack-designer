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
            <label>Tamaño (Unidades U)</label>
            <input 
              type="number" 
              min="1" 
              max="20" 
              value={units} 
              onChange={e => setUnits(parseInt(e.target.value) || 1)} 
              className="form-select"
              style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Color Identificativo</label>
          <input 
            type="color" 
            value={color} 
            onChange={e => setColor(e.target.value)} 
            style={{ width: '100%', height: '40px', border: 'none', cursor: 'pointer', backgroundColor: 'transparent' }} 
          />
        </div>
        
        <div className="form-actions" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" onClick={handleSave}>{editDevice ? "Guardar Cambios" : "Añadir al Catálogo"}</Button>
        </div>
      </div>
    </Modal>
  );
};
