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
            <label>Dirección IP</label>
            <input 
              type="text" 
              placeholder="Ej. 192.168.1.10" 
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
          <Button variant="primary" onClick={handleSave}>Guardar Cambios</Button>
        </div>
      </div>
    </Modal>
  );
};
