export type DeviceType = string;

export interface CatalogDevice {
  id: string;
  name: string;
  type: DeviceType;
  units: number; // Altura en U
  color: string; // Color hexadecimal
  powerConsumption?: number; // Consumo en Watts
}

// Para cuando coloquemos un dispositivo en el rack
export interface MountedDevice extends CatalogDevice {
  instanceId: string; // ID único para la instancia en el rack
  startUnit: number;  // La U base donde está montado
  customName?: string;
  ipAddress?: string;
  macAddress?: string;
  brand?: string;
  serialNumber?: string;
  notes?: string;
}

export interface Room {
  id: string;
  name: string;
}

export interface RackData {
  id: string;
  roomId: string; // Referencia a la sala donde está este rack
  name: string;
  groupLabel?: string; // Para agrupar racks dentro de una sala
  color?: string; // Color del grupo para identificación visual
  pduCapacityW?: number; // Capacidad de energía del rack (ej. 5000W)
  totalUnits: number;
  devices: MountedDevice[];
}

export type CableType = string;

export interface Connection {
  id: string;
  sourceDeviceId: string;
  sourcePort: string;
  targetDeviceId: string;
  targetPort: string;
  cableType: CableType;
  color: string;
}
