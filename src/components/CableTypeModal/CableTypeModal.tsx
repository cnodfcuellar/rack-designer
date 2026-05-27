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
