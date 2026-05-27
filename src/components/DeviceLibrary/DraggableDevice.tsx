import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { CatalogDevice } from '../../types/rack';

interface DraggableDeviceProps {
  device: CatalogDevice;
  onEdit?: () => void;
}

export const DraggableDevice: React.FC<DraggableDeviceProps> = ({ device, onEdit }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `drag-${device.id}`,
    data: {
      type: 'catalog_device',
      device
    }
  });

  const style: React.CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    zIndex: isDragging ? 9999 : 1,
    opacity: isDragging ? 0.8 : 1,
    boxShadow: isDragging ? 'var(--shadow-lg)' : undefined,
    borderLeftColor: device.color
  };

  return (
    <div 
      ref={setNodeRef} 
      {...listeners} 
      {...attributes} 
      className="device-item" 
      style={style}
    >
      <div className="device-info">
        <span className="device-name">{device.name}</span>
        <span className="device-type">{device.type}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span className="device-units">{device.units}U</span>
        {onEdit && (
          <button 
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              padding: '0.2rem',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.2s',
            }}
            title="Editar equipo en catálogo"
            onMouseEnter={e => e.currentTarget.style.color = 'var(--primary-color)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            ✏️
          </button>
        )}
      </div>
    </div>
  );
};
