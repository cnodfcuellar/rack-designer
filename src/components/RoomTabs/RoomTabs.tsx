import React, { useState } from 'react';
import { useDesignerStore } from '../../store/useDesignerStore';
import './RoomTabs.css';

export const RoomTabs: React.FC = () => {
  const rooms = useDesignerStore(state => state.rooms);
  const activeRoomId = useDesignerStore(state => state.activeRoomId);
  const addRoom = useDesignerStore(state => state.addRoom);
  const updateRoom = useDesignerStore(state => state.updateRoom);
  const removeRoom = useDesignerStore(state => state.removeRoom);
  const setActiveRoom = useDesignerStore(state => state.setActiveRoom);

  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAddRoom = () => {
    const newRoomId = `room-${Date.now()}`;
    addRoom({ id: newRoomId, name: `Nueva Sala ${rooms.length + 1}` });
    setActiveRoom(newRoomId);
  };

  const handleRemoveRoom = (e: React.MouseEvent, roomId: string) => {
    e.stopPropagation();
    if (rooms.length <= 1) {
      alert("No puedes eliminar la única sala del proyecto.");
      return;
    }
    if (window.confirm("¿Estás seguro de eliminar esta sala? También se eliminarán los racks que estén en ella.")) {
      removeRoom(roomId);
    }
  };

  return (
    <div className="room-tabs-container">
      {rooms.map(room => (
        <div 
          key={room.id}
          className={`room-tab ${activeRoomId === room.id ? 'active' : ''}`}
          onClick={() => setActiveRoom(room.id)}
          onDoubleClick={() => setEditingId(room.id)}
        >
          {editingId === room.id ? (
            <input
              autoFocus
              className="room-tab-input"
              defaultValue={room.name}
              onBlur={(e) => {
                updateRoom(room.id, e.target.value);
                setEditingId(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  updateRoom(room.id, e.currentTarget.value);
                  setEditingId(null);
                } else if (e.key === 'Escape') {
                  setEditingId(null);
                }
              }}
            />
          ) : (
            <span className="room-tab-name">{room.name}</span>
          )}
          
          {rooms.length > 1 && (
            <button className="room-tab-close" onClick={(e) => handleRemoveRoom(e, room.id)}>×</button>
          )}
        </div>
      ))}
      <button className="room-tab-add" onClick={handleAddRoom} title="Añadir Sala">
        +
      </button>
    </div>
  );
};
