import React, { useState } from 'react';
import { RackUnit } from '../RackUnit/RackUnit';
import { MountedDeviceItem } from '../MountedDeviceItem/MountedDeviceItem';
import { useDesignerStore } from '../../store/useDesignerStore';
import type { RackData } from '../../types/rack';
import './Rack.css';

interface RackProps {
  rack: RackData;
  searchQuery?: string;
}

export const Rack: React.FC<RackProps> = ({ rack, searchQuery }) => {
  const { totalUnits, name, devices } = rack;
  const updateRack = useDesignerStore(state => state.updateRack);
  const removeRack = useDesignerStore(state => state.removeRack);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(name);
  const [editUnits, setEditUnits] = useState(totalUnits);
  const [editGroup, setEditGroup] = useState(rack.groupLabel || '');
  const [editColor, setEditColor] = useState(rack.color || '#3b82f6');

  const units = Array.from({ length: totalUnits }, (_, i) => totalUnits - i);

  const handleSave = () => {
    if (editUnits < 1 || editUnits > 100) {
      alert('El tamaño debe estar entre 1U y 100U');
      return;
    }
    
    // Validar que no haya equipos montados en unidades superiores al nuevo tamaño
    const maxOccupiedUnit = devices.reduce((max, d) => Math.max(max, d.startUnit + d.units - 1), 0);
    if (editUnits < maxOccupiedUnit) {
      alert(`No puedes encoger el rack a ${editUnits}U porque hay un equipo montado que llega hasta la unidad ${maxOccupiedUnit}U. Remueve el equipo primero.`);
      return;
    }

    updateRack(rack.id, { 
      name: editName, 
      totalUnits: editUnits,
      groupLabel: editGroup.trim() || undefined,
      color: editColor
    });
    setIsEditing(false);
  };

  const handleRemoveRack = () => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar el ${name}? ADVERTENCIA: Se perderán todos los equipos montados y sus conexiones.`)) {
      removeRack(rack.id);
    }
  };

  return (
    <div className="rack-container">
      <div className="rack-header">
        {isEditing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
            <div style={{ display: 'flex', gap: '0.5rem', width: '100%', alignItems: 'center' }}>
              <input 
                type="text" 
                value={editName} 
                onChange={e => setEditName(e.target.value)}
                style={{ flex: 1, padding: '0.2rem', backgroundColor: 'var(--bg-base)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                placeholder="Nombre del rack"
              />
              <input 
                type="number" 
                value={editUnits} 
                onChange={e => setEditUnits(parseInt(e.target.value) || 1)}
                style={{ width: '50px', padding: '0.2rem', backgroundColor: 'var(--bg-base)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                title="Unidades (U)"
              />
              <button onClick={handleSave} style={{ backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', padding: '0.2rem 0.5rem', borderRadius: '4px', cursor: 'pointer' }}>✓</button>
              <button onClick={() => setIsEditing(false)} style={{ backgroundColor: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border-color)', padding: '0.2rem 0.5rem', borderRadius: '4px', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', width: '100%', alignItems: 'center' }}>
              <input 
                type="text" 
                value={editGroup} 
                onChange={e => setEditGroup(e.target.value)}
                style={{ flex: 1, padding: '0.2rem', backgroundColor: 'var(--bg-base)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                placeholder="Grupo (opcional)"
              />
              <input 
                type="color" 
                value={editColor} 
                onChange={e => setEditColor(e.target.value)}
                style={{ width: '50px', height: '24px', padding: '0', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer' }}
                title="Color del grupo"
              />
            </div>
          </div>
        ) : (
          <>
            <h2 className="rack-title" style={{ flex: 1 }}>{name}</h2>
            <span className="rack-badge" style={{ cursor: 'pointer' }} onClick={() => setIsEditing(true)} title="Haz clic para editar tamaño">{totalUnits}U ✎</span>
          </>
        )}
      </div>
      <div className="rack-frame">
        <div className="rack-posts">
          {units.map((u) => (
            <RackUnit key={u} unitNumber={u} rackId={rack.id} />
          ))}
          {devices.map(device => (
            <MountedDeviceItem key={device.instanceId} device={device} totalRackUnits={totalUnits} rackId={rack.id} searchQuery={searchQuery} />
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem', width: '100%' }}>
        <button 
          onClick={handleRemoveRack}
          style={{
            background: 'rgba(239, 68, 68, 0.8)',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '0.3rem 0.8rem',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: 'bold',
            boxShadow: 'var(--shadow-sm)'
          }}
          title="Eliminar este rack por completo"
        >
          🗑️ Eliminar Rack
        </button>
      </div>
    </div>
  );
};
