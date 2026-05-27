const fs = require('fs');

const generateExample = () => {
  const cableTypes = [
    { id: 'cat6', name: 'Cat6 (Cobre)' },
    { id: 'fiber', name: 'Fibra Óptica' },
    { id: 'power', name: 'Cable de Energía' },
    { id: 'twinax', name: 'Twinax (DAC)' }
  ];

  const catalog = [
    { id: 'dev-1', name: 'Servidor Dell PowerEdge 1U', type: 'server', units: 1, color: '#3b82f6' },
    { id: 'dev-2', name: 'Servidor HP ProLiant 2U', type: 'server', units: 2, color: '#2563eb' },
    { id: 'dev-3', name: 'Switch Cisco 48 Puertos', type: 'switch', units: 1, color: '#10b981' },
    { id: 'dev-4', name: 'Router Juniper 2U', type: 'router', units: 2, color: '#8b5cf6' },
    { id: 'dev-5', name: 'Patch Panel 24 Puertos', type: 'patch_panel', units: 1, color: '#64748b' },
    { id: 'dev-6', name: 'PDU Vertical (0U)', type: 'pdu', units: 1, color: '#f59e0b' },
    { id: 'dev-7', name: 'SAN Storage 4U', type: 'storage', units: 4, color: '#ec4899' },
    { id: 'dev-8', name: 'Firewall Fortinet 1U', type: 'firewall', units: 1, color: '#ef4444' }
  ];

  const racks = [
    { id: 'rack-A', name: 'Rack Core (Servidores)', totalUnits: 42, devices: [] },
    { id: 'rack-B', name: 'Rack Network (Switches/Routers)', totalUnits: 24, devices: [] },
    { id: 'rack-C', name: 'Rack Edge (Micro Datacenter)', totalUnits: 12, devices: [] }
  ];

  let deviceCounter = 1;
  const allMountedDevices = [];

  // Función para agregar dispositivos a un rack
  const addDevices = (rackId, count, startUnit, types) => {
    const rack = racks.find(r => r.id === rackId);
    let currentU = startUnit;
    for (let i = 0; i < count; i++) {
      const type = types[i % types.length];
      const baseDevice = catalog.find(c => c.type === type);
      const instanceId = `inst-${deviceCounter++}`;
      
      const device = {
        ...baseDevice,
        instanceId,
        startUnit: currentU,
        customName: `${baseDevice.name.split(' ')[0]}-${rackId.split('-')[1]}-0${i+1}`,
        brand: baseDevice.name.split(' ')[1] || 'Generico',
        serialNumber: `SN-${Math.floor(10000 + Math.random() * 90000)}`,
        ipAddress: `10.0.${rackId === 'rack-A' ? 1 : rackId === 'rack-B' ? 2 : 3}.${i+10}`,
        macAddress: `00:1A:2B:${Math.floor(Math.random() * 99)}:${Math.floor(Math.random() * 99)}:${Math.floor(Math.random() * 99)}`
      };
      
      rack.devices.push(device);
      allMountedDevices.push(device);
      currentU += baseDevice.units;
    }
  };

  // Add 20 devices across 3 racks
  addDevices('rack-A', 10, 1, ['server', 'server', 'storage', 'patch_panel', 'switch']); // 10 devices
  addDevices('rack-B', 6, 1, ['switch', 'router', 'firewall', 'patch_panel']); // 6 devices
  addDevices('rack-C', 4, 1, ['server', 'switch', 'firewall', 'storage']); // 4 devices

  // Crear 40 conexiones
  const connections = [];
  const connectionTypes = ['cat6', 'fiber', 'power', 'twinax'];
  const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

  for (let i = 0; i < 40; i++) {
    const srcDevice = allMountedDevices[Math.floor(Math.random() * allMountedDevices.length)];
    let targetDevice = allMountedDevices[Math.floor(Math.random() * allMountedDevices.length)];
    while (targetDevice.instanceId === srcDevice.instanceId) {
      targetDevice = allMountedDevices[Math.floor(Math.random() * allMountedDevices.length)];
    }

    connections.push({
      id: `conn-${i}`,
      sourceDeviceId: srcDevice.instanceId,
      targetDeviceId: targetDevice.instanceId,
      sourcePort: `Port-${Math.floor(1 + Math.random() * 24)}`,
      targetPort: `Port-${Math.floor(1 + Math.random() * 24)}`,
      cableType: connectionTypes[Math.floor(Math.random() * connectionTypes.length)],
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }

  const projectData = {
    racks,
    connections,
    catalog,
    cableTypes,
    version: '1.0'
  };

  fs.writeFileSync('ejemplo.rack', JSON.stringify(projectData, null, 2));
  console.log('Archivo ejemplo.rack generado exitosamente.');
};

generateExample();
