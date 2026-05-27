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
