import { useDesignerStore } from '../store/useDesignerStore';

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
    const response = await fetch('/ejemplo.rack');
    if (!response.ok) throw new Error('No se pudo descargar el archivo de ejemplo.');
    
    const projectData = await response.json();
    
    // Validación básica
    if (!projectData.racks || !projectData.connections || !projectData.catalog || !projectData.cableTypes) {
      throw new Error('El archivo de ejemplo está corrupto.');
    }

    const loadProject = useDesignerStore.getState().loadProject;
    loadProject({
      racks: projectData.racks,
      connections: projectData.connections,
      catalog: projectData.catalog,
      cableTypes: projectData.cableTypes
    });
  } catch (error) {
    console.error('Error cargando ejemplo:', error);
    throw error;
  }
};
