import html2canvas from 'html2canvas';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import type { Connection, RackData } from '../types/rack';

export const exportElementToPng = async (elementId: string, filename: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  // Buscar el lienzo de captura para remover temporalmente el zoom
  const canvasArea = document.getElementById('canvas-area-capture');
  let originalZoom = '';
  let originalWidth = '';
  let originalHeight = '';

  if (canvasArea) {
    originalZoom = canvasArea.style.zoom;
    originalWidth = canvasArea.style.width;
    originalHeight = canvasArea.style.height;

    // Remover zoom para que la captura sea perfecta a escala 1:1
    canvasArea.style.zoom = '1';
    canvasArea.style.width = 'auto';
    canvasArea.style.height = 'auto';
  }

  const viewport = document.querySelector('.canvas-viewport') as HTMLElement | null;
  let originalScrollTop = 0;
  let originalScrollLeft = 0;
  let originalOverflow = '';
  
  if (viewport) {
    originalScrollTop = viewport.scrollTop;
    originalScrollLeft = viewport.scrollLeft;
    originalOverflow = viewport.style.overflow;
    
    // Forzar al viewport a mostrar todo y subir al inicio para evitar recortes
    viewport.scrollTop = 0;
    viewport.scrollLeft = 0;
    viewport.style.overflow = 'visible';
  }

  try {
    const canvas = await html2canvas(element, {
      backgroundColor: '#0f172a', // Mantener fondo oscuro para concordancia con el tema
      scale: 2, // Mejor resolución para el PNG
      useCORS: true,
      logging: false,
      width: element.scrollWidth,
      height: element.scrollHeight,
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });

    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = image;
    link.download = `${filename}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error('Error exportando a PNG:', error);
    alert('Hubo un error al exportar la imagen.');
  } finally {
    // Restaurar siempre el zoom original
    if (canvasArea) {
      canvasArea.style.zoom = originalZoom;
      canvasArea.style.width = originalWidth;
      canvasArea.style.height = originalHeight;
    }
    
    // Restaurar viewport
    if (viewport) {
      viewport.style.overflow = originalOverflow;
      viewport.scrollTop = originalScrollTop;
      viewport.scrollLeft = originalScrollLeft;
    }
  }
};

export const exportInventoryToCsv = (racks: RackData[]) => {
  const data = racks.flatMap(rack => 
    rack.devices.map(d => ({
      Rack: rack.name,
      'Posición (U)': d.startUnit,
      Tipo: d.type,
      Modelo: d.name,
      'Nombre Asignado': d.customName || '',
      Marca: d.brand || '',
      'Número de Serie': d.serialNumber || '',
      IP: d.ipAddress || '',
      MAC: d.macAddress || ''
    }))
  );

  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'inventario_equipos.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportConnectionsToCsv = (connections: Connection[], racks: RackData[]) => {
  const allDevices = racks.flatMap(r => r.devices);
  
  const getDeviceName = (instanceId: string) => {
    const d = allDevices.find(dev => dev.instanceId === instanceId);
    return d ? (d.customName || d.name) : 'Desconocido';
  };

  const data = connections.map(conn => ({
    Origen: getDeviceName(conn.sourceDeviceId),
    'Puerto Origen': conn.sourcePort,
    Destino: getDeviceName(conn.targetDeviceId),
    'Puerto Destino': conn.targetPort,
    'Tipo de Cable': conn.cableType,
    Color: conn.color
  }));

  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'conexiones_rack.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportAllToExcel = (racks: RackData[], connections: Connection[]) => {
  // Inventario
  const inventoryData = racks.flatMap(rack => 
    rack.devices.map(d => ({
      Rack: rack.name,
      'Posición (U)': d.startUnit,
      Tipo: d.type,
      Modelo: d.name,
      'Nombre Asignado': d.customName || '',
      Marca: d.brand || '',
      'Número de Serie': d.serialNumber || '',
      IP: d.ipAddress || '',
      MAC: d.macAddress || ''
    }))
  );

  // Conexiones
  const allDevices = racks.flatMap(r => r.devices);
  const getDeviceName = (instanceId: string) => {
    const d = allDevices.find(dev => dev.instanceId === instanceId);
    return d ? (d.customName || d.name) : 'Desconocido';
  };

  const connectionsData = connections.map(conn => ({
    Origen: getDeviceName(conn.sourceDeviceId),
    'Puerto Origen': conn.sourcePort,
    Destino: getDeviceName(conn.targetDeviceId),
    'Puerto Destino': conn.targetPort,
    'Tipo de Cable': conn.cableType,
    Color: conn.color
  }));

  // Crear hojas
  const wsInventory = XLSX.utils.json_to_sheet(inventoryData);
  const wsConnections = XLSX.utils.json_to_sheet(connectionsData);

  // Crear libro
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsInventory, "Inventario");
  XLSX.utils.book_append_sheet(wb, wsConnections, "Conexiones");

  // Exportar
  XLSX.writeFile(wb, "reporte_centro_de_datos.xlsx");
};
