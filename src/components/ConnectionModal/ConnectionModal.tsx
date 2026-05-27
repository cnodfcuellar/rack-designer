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
            <input type="text" placeholder="Ej. eth1, Gi0/2" value={targetPort} onChange={e => setTargetPort(e.target.value)} className="form-select" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Tipo de Cable</label>
            <select value={cableType} onChange={e => setCableType(e.target.value)} className="form-select">
              {cableTypesList.map(type => (
                <option key={type.id} value={type.id}>{type.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Color</label>
            <input type="color" value={color} onChange={e => setColor(e.target.value)} className="form-color" />
          </div>
        </div>

        <div className="form-actions">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" onClick={handleSave}>{editingConnectionId ? "Actualizar Conexión" : "Guardar Conexión"}</Button>
        </div>
      </div>
    </Modal>
  );
};
