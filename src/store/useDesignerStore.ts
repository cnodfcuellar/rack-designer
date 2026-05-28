import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { temporal } from 'zundo';
import { produce } from 'immer';
import type { RackData, MountedDevice, Connection, CatalogDevice, Room } from '../types/rack';
import { DEVICE_CATALOG } from '../data/deviceCatalog';

const DEFAULT_CABLE_TYPES = [
  { id: 'cat6', name: 'Cat6 (Cobre)' },
  { id: 'fiber', name: 'Fibra Óptica' },
  { id: 'power', name: 'Cable de Energía' },
  { id: 'twinax', name: 'Twinax (DAC)' }
];

export interface SelectionState {
  id: string | null;
  type: 'rack' | 'device' | null;
}

export interface DesignerState {
  rooms: Room[];
  activeRoomId: string;
  racks: RackData[];
  connections: Connection[];
  catalog: CatalogDevice[];
  cableTypes: { id: string; name: string }[];
  selection: SelectionState;
  editingMountedDevice: { rackId: string; device: MountedDevice } | null;

  // Actions
  addRoom: (room: Room) => void;
  updateRoom: (roomId: string, name: string) => void;
  removeRoom: (roomId: string) => void;
  setActiveRoom: (roomId: string) => void;

  addRack: (rack: RackData) => void;
  updateRack: (rackId: string, updates: Partial<RackData>) => void;
  removeRack: (rackId: string) => void;
  addDeviceToRack: (rackId: string, device: MountedDevice) => void;
  removeDeviceFromRack: (rackId: string, deviceInstanceId: string) => void;
  updateDeviceInRack: (rackId: string, device: MountedDevice) => void;
  setActiveSelection: (id: string | null, type: 'rack' | 'device' | null) => void;
  setEditingMountedDevice: (data: { rackId: string; device: MountedDevice } | null) => void;
  
  // Connections & Catalog
  addConnection: (connection: Connection) => void;
  updateConnection: (connection: Connection) => void;
  removeConnection: (connectionId: string) => void;
  addCatalogDevice: (device: CatalogDevice) => void;
  updateCatalogDevice: (deviceId: string, updates: Partial<CatalogDevice>) => void;
  addCableType: (id: string, name: string) => void;

  // Project
  loadProject: (data: Partial<DesignerState>) => void;
  resetStore: () => void;
}

export const useDesignerStore = create<DesignerState>()(
  temporal(
    persist(
      (set) => ({
      rooms: [{ id: 'room-1', name: 'Sala A: Centro de Datos' }],
      activeRoomId: 'room-1',
      racks: [],
      connections: [],
      catalog: DEVICE_CATALOG,
      cableTypes: DEFAULT_CABLE_TYPES,
      selection: { id: null, type: null },
      editingMountedDevice: null,

      addRack: (rack) => set(produce((state: DesignerState) => {
        state.racks.push(rack);
      })),

      removeRack: (rackId) => set(produce((state: DesignerState) => {
        const rackIndex = state.racks.findIndex(r => r.id === rackId);
        if (rackIndex > -1) {
          const rackToDelete = state.racks[rackIndex];
          const deviceIds = new Set(rackToDelete.devices.map(d => d.instanceId));
          
          // Eliminar todas las conexiones que toquen alguno de los dispositivos de este rack
          state.connections = state.connections.filter(c => 
            !deviceIds.has(c.sourceDeviceId) && !deviceIds.has(c.targetDeviceId)
          );
          
          // Limpiar la selección activa si corresponde a este rack o a sus dispositivos
          if (state.selection.id === rackId || (state.selection.id && deviceIds.has(state.selection.id))) {
            state.selection = { id: null, type: null };
          }
          
          // Finalmente, eliminar el rack
          state.racks.splice(rackIndex, 1);
        }
      })),

      updateRack: (rackId, updates) => set(produce((state: DesignerState) => {
        const index = state.racks.findIndex(r => r.id === rackId);
        if (index !== -1) {
          state.racks[index] = { ...state.racks[index], ...updates };
        }
      })),

      addDeviceToRack: (rackId, device) => set(produce((state: DesignerState) => {
        const rack = state.racks.find(r => r.id === rackId);
        if (rack) {
          rack.devices.push(device);
        }
      })),

      removeDeviceFromRack: (rackId, deviceInstanceId) => set(produce((state: DesignerState) => {
        const rack = state.racks.find(r => r.id === rackId);
        if (rack) {
          rack.devices = rack.devices.filter(d => d.instanceId !== deviceInstanceId);
          if (state.selection.id === deviceInstanceId) {
            state.selection = { id: null, type: null };
          }
          // También debemos borrar cualquier conexión asociada a este equipo
          state.connections = state.connections.filter(
            c => c.sourceDeviceId !== deviceInstanceId && c.targetDeviceId !== deviceInstanceId
          );
        }
      })),

      updateDeviceInRack: (rackId, device) => set(produce((state: DesignerState) => {
        const rack = state.racks.find(r => r.id === rackId);
        if (rack) {
          const index = rack.devices.findIndex(d => d.instanceId === device.instanceId);
          if (index !== -1) {
            rack.devices[index] = device;
          }
        }
      })),

      setActiveSelection: (id, type) => set(produce((state: DesignerState) => {
        state.selection = { id, type };
      })),

      setEditingMountedDevice: (data) => set(produce((state: DesignerState) => {
        state.editingMountedDevice = data;
      })),

      addRoom: (room) => set(produce((state: DesignerState) => {
        state.rooms.push(room);
      })),

      updateRoom: (roomId, name) => set(produce((state: DesignerState) => {
        const room = state.rooms.find(r => r.id === roomId);
        if (room) room.name = name;
      })),

      removeRoom: (roomId) => set(produce((state: DesignerState) => {
        state.rooms = state.rooms.filter(r => r.id !== roomId);
        if (state.activeRoomId === roomId && state.rooms.length > 0) {
          state.activeRoomId = state.rooms[0].id;
        }
        
        // Find all racks in this room
        const racksToDelete = state.racks.filter(r => r.roomId === roomId);
        const deviceIds = new Set<string>();
        racksToDelete.forEach(rack => {
          rack.devices.forEach(d => deviceIds.add(d.instanceId));
        });

        // Remove connections connected to those devices
        if (deviceIds.size > 0) {
          state.connections = state.connections.filter(c => 
            !deviceIds.has(c.sourceDeviceId) && !deviceIds.has(c.targetDeviceId)
          );
        }

        // Remove the racks
        state.racks = state.racks.filter(r => r.roomId !== roomId);
      })),

      setActiveRoom: (roomId) => set(produce((state: DesignerState) => {
        state.activeRoomId = roomId;
      })),

      addConnection: (connection) => set(produce((state: DesignerState) => {
        state.connections.push(connection);
      })),

      updateConnection: (connection) => set(produce((state: DesignerState) => {
        const index = state.connections.findIndex(c => c.id === connection.id);
        if (index !== -1) {
          state.connections[index] = connection;
        }
      })),

      removeConnection: (connectionId) => set(produce((state: DesignerState) => {
        state.connections = state.connections.filter(c => c.id !== connectionId);
      })),

      resetStore: () => set({
        rooms: [{ id: 'room-1', name: 'Sala A: Centro de Datos' }],
        activeRoomId: 'room-1',
        racks: [],
        connections: [],
        catalog: DEVICE_CATALOG,
        cableTypes: DEFAULT_CABLE_TYPES,
        selection: { id: null, type: null },
      }),

      addCatalogDevice: (device) => set(produce((state: DesignerState) => {
        state.catalog.push(device);
      })),

      updateCatalogDevice: (deviceId, updates) => set(produce((state: DesignerState) => {
        const index = state.catalog.findIndex(d => d.id === deviceId);
        if (index !== -1) {
          state.catalog[index] = { ...state.catalog[index], ...updates };
        }
      })),

      addCableType: (id, name) => set(produce((state: DesignerState) => {
        if (!state.cableTypes.find(c => c.id === id)) {
          state.cableTypes.push({ id, name });
        }
      })),

      loadProject: (data: Partial<DesignerState> & { roomName?: string }) => set(produce((state: DesignerState) => {
        if (data.racks) state.racks = data.racks;
        if (data.connections) state.connections = data.connections;
        if (data.catalog) state.catalog = data.catalog;
        if (data.cableTypes) state.cableTypes = data.cableTypes;
        
        // Soporte para proyectos antiguos que usaban roomName
        if (data.rooms) {
          state.rooms = data.rooms;
          state.activeRoomId = data.activeRoomId || data.rooms[0]?.id || 'room-1';
        } else if (data.roomName) {
          state.rooms = [{ id: 'room-1', name: data.roomName }];
          state.activeRoomId = 'room-1';
          // Asignar los racks antiguos a esta sala
          state.racks.forEach(r => { if (!r.roomId) r.roomId = 'room-1'; });
        }
        
        state.selection = { id: null, type: null };
      })),
    }),
    {
      name: 'rack-designer-storage',
      partialize: (state) => ({ 
        rooms: state.rooms,
        activeRoomId: state.activeRoomId,
        racks: state.racks, 
        connections: state.connections,
        catalog: state.catalog,
        cableTypes: state.cableTypes,
      }),
    }
  ),
  {
    // Solo guardar en el historial los datos del diseño (no el estado de UI)
    partialize: (state) => ({
      rooms: state.rooms,
      racks: state.racks,
      connections: state.connections,
    }),
    // Límite de 50 pasos para no consumir demasiada memoria
    limit: 50,
  }
  )
);
