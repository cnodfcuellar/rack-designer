import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import './RackUnit.css';

interface RackUnitProps {
  unitNumber: number;
  rackId: string;
}

export const RackUnit: React.FC<RackUnitProps> = ({ unitNumber, rackId }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `rack-${rackId}-unit-${unitNumber}`,
    data: {
      type: 'rack_unit',
      rackId,
      unitNumber
    }
  });

  return (
    <div 
      ref={setNodeRef}
      className={`rack-unit ${isOver ? 'is-over' : ''}`}
    >
      <div className="rack-unit-label">U{unitNumber}</div>
      <div className="rack-unit-content">
        <div className="rack-unit-holes">
          <span className="hole"></span>
          <span className="hole"></span>
          <span className="hole"></span>
        </div>
        <div className="rack-unit-space"></div>
        <div className="rack-unit-holes">
          <span className="hole"></span>
          <span className="hole"></span>
          <span className="hole"></span>
        </div>
      </div>
    </div>
  );
};
