import React, { useEffect, useState, useCallback } from 'react';
import { useDesignerStore } from '../../store/useDesignerStore';
import './ConnectionLines.css';

interface Point {
  x: number;
  y: number;
}

interface RenderConnection {
  id: string;
  sourcePoint: Point;
  targetPoint: Point;
  color: string;
}

interface ConnectionLinesProps {
  zoom: number;
}

export const ConnectionLines: React.FC<ConnectionLinesProps> = ({ zoom }) => {
  const connections = useDesignerStore(state => state.connections);
  const [renderPaths, setRenderPaths] = useState<RenderConnection[]>([]);

  const calculatePaths = useCallback(() => {
    const canvas = document.getElementById('canvas-area-capture');
    if (!canvas) return;

    const canvasRect = canvas.getBoundingClientRect();
    const newPaths: RenderConnection[] = [];

    connections.forEach(conn => {
      const sourceEl = document.getElementById(`device-${conn.sourceDeviceId}`);
      const targetEl = document.getElementById(`device-${conn.targetDeviceId}`);

      if (sourceEl && targetEl) {
        const sourceRect = sourceEl.getBoundingClientRect();
        const targetRect = targetEl.getBoundingClientRect();

        // Calculate center right of source
        const startX = (sourceRect.right - canvasRect.left) / zoom;
        const startY = (sourceRect.top + (sourceRect.height / 2) - canvasRect.top) / zoom;

        // Calculate center left of target
        const endX = (targetRect.left - canvasRect.left) / zoom;
        const endY = (targetRect.top + (targetRect.height / 2) - canvasRect.top) / zoom;

        // Use custom color if defined, otherwise fallback to cyan
        const color = conn.color || 'var(--text-cyan)';

        newPaths.push({
          id: conn.id,
          sourcePoint: { x: startX, y: startY },
          targetPoint: { x: endX, y: endY },
          color
        });
      }
    });

    setRenderPaths(newPaths);
  }, [connections, zoom]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    calculatePaths();
    
    // Resize Observer for the canvas to detect content changes/drags
    const canvas = document.getElementById('canvas-area-capture');
    let resizeObserver: ResizeObserver | null = null;
    
    if (canvas) {
      resizeObserver = new ResizeObserver(() => {
        calculatePaths();
      });
      resizeObserver.observe(canvas);
      
      // Also observe all mounted devices to recalculate when they move (drag and drop)
      const devices = canvas.querySelectorAll('.mounted-device');
      devices.forEach(d => resizeObserver?.observe(d));
    }

    window.addEventListener('resize', calculatePaths);
    
    // Use an animation frame loop as a fallback during dragging since elements are position: absolute and might bypass resize observer
    let rafId: number;
    const loop = () => {
      calculatePaths();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', calculatePaths);
      if (resizeObserver) resizeObserver.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [calculatePaths]);

  // Generates a smooth bezier curve between two points
  const generatePath = (start: Point, end: Point) => {
    const deltaX = Math.abs(end.x - start.x);
    const controlPointOffset = Math.max(deltaX * 0.5, 50); // Mínimo de 50px de curva
    
    // From start facing right, to end facing left
    return `M ${start.x} ${start.y} C ${start.x + controlPointOffset} ${start.y}, ${end.x - controlPointOffset} ${end.y}, ${end.x} ${end.y}`;
  };

  if (renderPaths.length === 0) return null;

  return (
    <svg className="connection-lines-svg">
      {renderPaths.map(path => (
        <g key={path.id}>
          {/* Sombra/Borde oscuro para que resalte sobre los racks */}
          <path
            d={generatePath(path.sourcePoint, path.targetPoint)}
            fill="none"
            stroke="var(--bg-main)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Línea Principal Brillante */}
          <path
            className="connection-path-glow"
            d={generatePath(path.sourcePoint, path.targetPoint)}
            fill="none"
            stroke={path.color}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Círculo Origen */}
          <circle cx={path.sourcePoint.x} cy={path.sourcePoint.y} r="4" fill={path.color} />
          {/* Círculo Destino */}
          <circle cx={path.targetPoint.x} cy={path.targetPoint.y} r="4" fill={path.color} />
        </g>
      ))}
    </svg>
  );
};
