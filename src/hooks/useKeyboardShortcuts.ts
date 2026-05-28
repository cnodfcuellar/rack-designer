import { useEffect } from 'react';
import { useUndoRedo } from './useUndoRedo';

/**
 * Hook que registra atajos de teclado globales para deshacer/rehacer.
 * - Ctrl+Z (o Cmd+Z en Mac): Deshacer
 * - Ctrl+Y o Ctrl+Shift+Z (o Cmd+Y / Cmd+Shift+Z en Mac): Rehacer
 *
 * Se ignora si el usuario está escribiendo en un input o textarea
 * para no interferir con la edición de texto normal.
 */
export const useKeyboardShortcuts = () => {
  const { undo, redo, canUndo, canRedo } = useUndoRedo();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignorar si el foco está en un campo de texto
      const activeElement = document.activeElement;
      const isTyping =
        activeElement instanceof HTMLInputElement ||
        activeElement instanceof HTMLTextAreaElement ||
        activeElement instanceof HTMLSelectElement;

      if (isTyping) return;

      const isCtrlOrCmd = e.ctrlKey || e.metaKey; // Ctrl en Windows/Linux, Cmd en Mac

      // Ctrl+Z → Deshacer
      if (isCtrlOrCmd && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo) undo();
        return;
      }

      // Ctrl+Y → Rehacer (Windows)
      if (isCtrlOrCmd && e.key === 'y') {
        e.preventDefault();
        if (canRedo) redo();
        return;
      }

      // Ctrl+Shift+Z → Rehacer (Mac / alternativa)
      if (isCtrlOrCmd && e.shiftKey && e.key === 'z') {
        e.preventDefault();
        if (canRedo) redo();
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Cleanup: quitar el listener cuando el componente se desmonte
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [undo, redo, canUndo, canRedo]);
};
