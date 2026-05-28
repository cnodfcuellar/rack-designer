import { useStore } from 'zustand';
import { useDesignerStore } from '../store/useDesignerStore';

/**
 * Hook para acceder al historial de deshacer/rehacer del store.
 * Usa el middleware `temporal` de zundo que está configurado en useDesignerStore.
 */
export const useUndoRedo = () => {
  // useDesignerStore.temporal es la referencia al store temporal creado por zundo
  const { undo, redo, futureStates, pastStates, clear } = useStore(
    useDesignerStore.temporal
  );

  return {
    undo,
    redo,
    clear,                              // Limpiar todo el historial
    canUndo: pastStates.length > 0,    // ¿Hay algo para deshacer?
    canRedo: futureStates.length > 0,  // ¿Hay algo para rehacer?
    historyCount: pastStates.length,   // Cuántos pasos atrás se puede ir
  };
};
