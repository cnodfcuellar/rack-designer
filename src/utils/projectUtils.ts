import { useDesignerStore } from '../store/useDesignerStore';
import Papa from 'papaparse';
import type { CatalogDevice, MountedDevice, RackData, Room } from '../types/rack';

export const exportProjectToRackFile = () => {
  const state = useDesignerStore.getState();
  const projectData = {
    racks: state.racks,
    connections: state.connections,
    catalog: state.catalog,
    cableTypes: state.cableTypes,
    version: '1.0'
  };

  const jsonString = JSON.stringify(projectData, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `proyecto-${new Date().toISOString().split('T')[0]}.rack`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const importProjectFromRackFile = (file: File): Promise<void> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const projectData = JSON.parse(content);
        
        // Validación básica
        if (!projectData.racks || !projectData.connections || !projectData.catalog || !projectData.cableTypes) {
          throw new Error('El archivo no es un proyecto .rack válido.');
        }

        const loadProject = useDesignerStore.getState().loadProject;
        loadProject({
          racks: projectData.racks,
          connections: projectData.connections,
          catalog: projectData.catalog,
          cableTypes: projectData.cableTypes
        });
        
        resolve();
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Error leyendo el archivo'));
    reader.readAsText(file);
  });
};

export const importExampleProject = async (): Promise<void> => {
  try {
    const response = await fetch('/example.rack');
    const content = await response.text();
    const projectData = JSON.parse(content);
    const loadProject = useDesignerStore.getState().loadProject;
    loadProject({
      racks: projectData.racks,
      connections: projectData.connections,
      catalog: projectData.catalog,
      cableTypes: projectData.cableTypes
    });
  } catch (error) {
    console.error('Error cargando ejemplo:', error);
  }
};

export const importProjectFromCsv = (file: File): Promise<void> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const state = useDesignerStore.getState();
          const { racks, rooms, catalog, addRoom, addDeviceToCatalog } = state;
          
          // Clonamos el estado actual para no mutarlo directamente aquí
          // Usaremos loadProject o simplemente set() a través de funciones del store
          // Para simplificar, añadiremos los racks y devices iterativamente a través del store
          // pero es más eficiente preparar los datos y luego usar `loadProject` si reemplaza todo.
          // Como la instrucción "Importar desde CSV" de la Fase 5 dice:
          // "2. Agrupa filas por rack_name. Si el rack no existe, lo crea."
          // Lo haremos agregando a la sala activa actual.
          
          let currentRacks = [...racks];
          let currentCatalog = [...catalog];
          const activeRoomId = state.activeRoomId || rooms[0]?.id || 'room-default';
          
          // Ensure default room exists if none
          if (rooms.length === 0) {
            addRoom({ id: activeRoomId, name: 'Imported Room', rackIds: [] });
          }

          results.data.forEach((row: any) => {
            const rackName = row.rack_name?.trim();
            const deviceName = row.device_name?.trim();
            const type = row.type?.trim() || 'Desconocido';
            const units = parseInt(row.units) || 1;
            const startUnit = parseInt(row.start_unit);
            
            if (!rackName || !deviceName || isNaN(startUnit)) return;

            // Buscar o crear rack
            let targetRack = currentRacks.find(r => r.name === rackName);
            if (!targetRack) {
              targetRack = {
                id: `rack-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                roomId: activeRoomId,
                name: rackName,
                totalUnits: 42,
                devices: []
              };
              currentRacks.push(targetRack);
            }

            // Buscar o crear dispositivo en el catálogo
            let catalogItem = currentCatalog.find(c => c.name === deviceName);
            if (!catalogItem) {
              catalogItem = {
                id: `cat-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                name: deviceName,
                type: type,
                units: units,
                color: '#3b82f6', // Color por defecto
                powerConsumption: 100
              };
              currentCatalog.push(catalogItem);
            }

            // Crear dispositivo montado
            const mountedDevice: MountedDevice = {
              ...catalogItem,
              instanceId: `inst-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
              startUnit: startUnit,
              customName: row.custom_name?.trim(),
              ipAddress: row.ip?.trim(),
              macAddress: row.mac?.trim(),
              brand: row.brand?.trim(),
              serialNumber: row.serial?.trim()
            };

            targetRack.devices.push(mountedDevice);
          });

          // Actualizar el store en bloque
          state.loadProject({
            racks: currentRacks,
            connections: state.connections, // Mantener conexiones actuales
            catalog: currentCatalog,
            cableTypes: state.cableTypes
          });

          resolve();
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};
