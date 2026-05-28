import React, { useState } from 'react';
import { Modal } from '../Modal/Modal';
import { Button } from '../Button/Button';
import { useDesignerStore } from '../../store/useDesignerStore';
import type { MountedDevice } from '../../types/rack';
import { QRCodeCanvas } from 'qrcode.react';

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
  const [notes, setNotes] = useState(device?.notes || '');
  const [powerConsumption, setPowerConsumption] = useState<string>(
    device?.powerConsumption !== undefined ? device.powerConsumption.toString() : ''
  );

  const isPatchPanel = device?.type?.toLowerCase().includes('patch');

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
      macAddress: macAddress.trim(),
      notes: notes.trim(),
      powerConsumption: isPatchPanel ? 0 : (powerConsumption !== '' ? parseFloat(powerConsumption) : undefined)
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
            <label>Consumo (Watts)</label>
            <input 
              type="number" 
              placeholder="Ej. 150" 
              value={isPatchPanel ? '0' : powerConsumption} 
              onChange={e => setPowerConsumption(e.target.value)} 
              disabled={isPatchPanel}
              className="form-select"
              style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: isPatchPanel ? 'var(--text-muted)' : 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
            />
            {isPatchPanel && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>N/A para Patch Panels</span>}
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

        <div className="form-group" style={{ marginTop: '0.5rem' }}>
          <label>Notas / Comentarios</label>
          <textarea 
            placeholder="Añadir notas sobre este equipo (mantenimiento, incidentes, etc.)"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            className="form-select"
            style={{ width: '100%', padding: '0.5rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', resize: 'vertical' }}
          />
        </div>

        {/* QR Code Section */}
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginTop: '1rem', padding: '1rem', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
          <div style={{ background: '#fff', padding: '0.5rem', borderRadius: '4px', display: 'inline-block' }}>
            <QRCodeCanvas 
              value={JSON.stringify({
                id: device.instanceId,
                name: customName || device.name,
                ip: ipAddress,
                mac: macAddress,
                sn: serialNumber
              })}
              size={80}
            />
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.9rem' }}>Etiqueta QR Inteligente</h4>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Escanea para ver IP, MAC y Serie desde el celular cuando estés frente al rack físico.
            </p>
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
