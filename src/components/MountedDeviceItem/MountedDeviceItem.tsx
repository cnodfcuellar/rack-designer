import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { useDesignerStore } from '../../store/useDesignerStore';
import type { MountedDevice } from '../../types/rack';
import './MountedDeviceItem.css';

interface MountedDeviceItemProps {
  device: MountedDevice;
  totalRackUnits: number;
  rackId: string;
  searchQuery?: string;
}

export const MountedDeviceItem: React.FC<MountedDeviceItemProps> = ({ device, totalRackUnits, rackId, searchQuery }) => {
  const removeDeviceFromRack = useDesignerStore(state => state.removeDeviceFromRack);
  const setEditingMountedDevice = useDesignerStore(state => state.setEditingMountedDevice);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `mounted-${device.instanceId}`,
    data: {
      type: 'mounted_device',
      device: device
    }
  });

  const topOffset = (totalRackUnits - device.startUnit - device.units + 1) * 32;
  const height = device.units * 32;

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('¿Seguro que deseas quitar este equipo del rack? ADVERTENCIA: Se perderán todas las conexiones creadas hacia él.')) {
      removeDeviceFromRack(rackId, device.instanceId);
    }
  };

  const renderFrontPanel = () => {
    const type = device.type.toLowerCase();
    
    if (type.includes('patch')) {
      return (
        <div className="panel-patch">
          <div className="patch-port-row">
            {Array.from({ length: 24 }).map((_, i) => (
              <div key={i} className="patch-port-container">
                <span className="port-rj45 patch-rj45"><span className="port-pin"></span></span>
                <span className="patch-port-number">{i + 1}</span>
              </div>
            ))}
          </div>
          <div className="patch-label">CAT 6A</div>
        </div>
      );
    }

    if (type.includes('switch')) {
      return (
        <div className="panel-switch">
          <div className="panel-leds">
            <span className="led led-active"></span>
            <span className="led led-active"></span>
          </div>
          <div className="port-grid">
            {Array.from({ length: 16 }).map((_, i) => (
              <span key={i} className="port-rj45"><span className="port-pin"></span></span>
            ))}
          </div>
        </div>
      );
    }
    
    if (type.includes('ups')) {
      return (
        <div className="panel-ups">
          <div className="lcd-display">
            <div className="lcd-text">BAT: 100%</div>
            <div className="lcd-text">LOAD: 1.1kW</div>
          </div>
          <div className="panel-leds">
            <span className="led led-standby"></span>
          </div>
        </div>
      );
    }

    if (type.includes('storage')) {
      return (
        <div className="panel-storage">
          <div className="disk-bays">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="disk-bay">
                <span className="disk-latch"></span>
                <span className={`led ${i % 3 === 0 ? 'led-warning' : 'led-active'}`}></span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (type.includes('firewall')) {
      return (
        <div className="panel-firewall">
          <div className="firewall-shield">🔥</div>
          <div className="port-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="port-rj45 firewall-port"><span className="port-pin"></span></span>
            ))}
          </div>
          <div className="panel-leds">
            <span className="led led-alert"></span>
            <span className="led led-active"></span>
          </div>
        </div>
      );
    }

    if (type.includes('router')) {
      return (
        <div className="panel-router">
          <div className="router-sfp">
            <span className="port-sfp"></span>
            <span className="port-sfp"></span>
          </div>
          <div className="port-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="port-rj45"><span className="port-pin"></span></span>
            ))}
          </div>
          <div className="panel-leds">
            <span className="led led-active"></span>
            <span className="led led-warning"></span>
          </div>
        </div>
      );
    }

    // Default Server front (Server / Computing node)
    return (
      <div className="panel-server">
        <div className="ventilation-grille"></div>
        <div className="server-controls">
          <span className="led led-active"></span>
          <span className="power-btn"></span>
        </div>
        <div className="ventilation-grille"></div>
      </div>
    );
  };

  const query = searchQuery?.toLowerCase()?.trim() || '';
  const isMatch = query !== '' && (
    device.name.toLowerCase().includes(query) ||
    (device.customName && device.customName.toLowerCase().includes(query)) ||
    (device.ipAddress && device.ipAddress.toLowerCase().includes(query)) ||
    (device.macAddress && device.macAddress.toLowerCase().includes(query)) ||
    (device.serialNumber && device.serialNumber.toLowerCase().includes(query)) ||
    (device.notes && device.notes.toLowerCase().includes(query))
  );

  return (
    <div 
      id={`device-${device.instanceId}`}
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`mounted-device ${isMatch ? 'search-highlight' : ''}`}
      style={{
        top: `${topOffset}px`,
        height: `${height}px`,
        cursor: 'grab',
        zIndex: isDragging ? 100 : undefined,
        opacity: isDragging ? 0.3 : 1,
        touchAction: 'none'
      }}
    >
      {/* Oreja Metálica Izquierda */}
      <div className="mounting-ear ear-left">
        <span className="screw"></span>
      </div>

      {/* Cuerpo del Servidor */}
      <div className="mounted-device-inner glass" style={{ borderLeft: `4px solid ${device.color}` }}>
        <div className="device-label-area">
          <span className="mounted-name">{device.customName || device.name}</span>
          <span className="mounted-type">{device.type} ({device.units}U)</span>
        </div>

        {/* Panel Frontal Físico en Alta Fidelidad */}
        {renderFrontPanel()}

        {/* Botones de Control de la Tarjeta */}
        <div className="device-action-buttons">
          <button 
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); setEditingMountedDevice({ rackId, device }); }}
            className="action-btn edit-btn"
            title="Editar Propiedades"
          >
            ✏️
          </button>
          <button 
            onPointerDown={(e) => e.stopPropagation()}
            onClick={handleRemove}
            className="action-btn delete-btn"
            title="Quitar del rack"
          >
            ✕
          </button>
        </div>

        {/* Tooltip Hover Ficha Técnica con Glassmorphism */}
        <div className="device-tooltip glass">
          <div className="tooltip-header" style={{ borderBottomColor: device.color }}>
            <span className="tooltip-title">{device.customName || device.name}</span>
            <span className="tooltip-badge" style={{ backgroundColor: device.color }}>{device.type.toUpperCase()}</span>
          </div>
          <div className="tooltip-body">
            <div className="tooltip-row"><span>Gabinete:</span> <strong style={{ color: 'var(--text-cyan)' }}>U{device.startUnit} - U{device.startUnit + device.units - 1}</strong></div>
            <div className="tooltip-row"><span>Marca/Modelo:</span> <span>{device.brand || 'No especificada'}</span></div>
            <div className="tooltip-row"><span>IP:</span> <code>{device.ipAddress || 'Sin configurar'}</code></div>
            <div className="tooltip-row"><span>MAC:</span> <code>{device.macAddress || 'Sin configurar'}</code></div>
            <div className="tooltip-row"><span>S/N:</span> <code>{device.serialNumber || 'Sin configurar'}</code></div>
            {device.notes && (
              <div className="tooltip-row" style={{ marginTop: '4px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '4px' }}>
                <span style={{ display: 'flex', flexDirection: 'column', gap: '2px', width: '100%' }}>
                  <span>📝 Notas:</span>
                  <span style={{ color: 'var(--text-main)', whiteSpace: 'pre-wrap', fontSize: '0.7rem' }}>{device.notes}</span>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Oreja Metálica Derecha */}
      <div className="mounting-ear ear-right">
        <span className="screw"></span>
      </div>
    </div>
  );
};
