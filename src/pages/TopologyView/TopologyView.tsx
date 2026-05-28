import React, { useMemo } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType
} from '@xyflow/react';
import type { Node, Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useDesignerStore } from '../../store/useDesignerStore';
import './TopologyView.css';

export const TopologyView: React.FC = () => {
  const racks = useDesignerStore(state => state.racks);
  const connections = useDesignerStore(state => state.connections);
  const activeRoomId = useDesignerStore(state => state.activeRoomId);
  
  // Compatibilidad hacia atrás para racks sin roomId (legacy)
  const roomRacks = racks.filter(r => r.roomId === activeRoomId || (!r.roomId && activeRoomId === 'room-1'));

  // Generamos los nodos y aristas a partir del estado de Zustand
  const { initialNodes, initialEdges } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    // 1. Crear Nodos Padre (Gabinetes) y Nodos Hijos (Equipos)
    racks.forEach((rack, rackIndex) => {
      // Posición X del rack en un grid horizontal simple
      const rackX = rackIndex * 400;

      nodes.push({
        id: `rack-${rack.id}`,
        type: 'group',
        position: { x: rackX, y: 0 },
        style: {
          width: 320,
          height: Math.max(200, rack.devices.length * 80 + 60),
          backgroundColor: 'rgba(30, 41, 59, 0.5)',
          border: '1px dashed var(--border-color)',
          borderRadius: '8px',
        },
        data: { label: rack.name || `Rack ${rackIndex + 1}` },
      });

      // Equipos dentro del rack
      rack.devices.forEach((device, devIndex) => {
        nodes.push({
          id: device.instanceId,
          parentId: `rack-${rack.id}`,
          extent: 'parent',
          position: { x: 20, y: 40 + devIndex * 80 },
          data: {
            label: (
              <div style={{ textAlign: 'center', padding: '5px' }}>
                <div style={{ fontSize: '0.8rem', opacity: 0.7, color: device.color }}>{device.type}</div>
                <div style={{ fontWeight: 'bold' }}>{device.customName || device.name}</div>
                <div style={{ fontSize: '0.7rem', marginTop: '2px' }}>U{device.startUnit}</div>
              </div>
            )
          },
          style: {
            background: 'var(--bg-surface)',
            color: 'var(--text-main)',
            border: `2px solid ${device.color}`,
            borderRadius: '6px',
            width: 280,
          }
        });
      });
    });

    // 2. Crear Aristas (Conexiones)
    connections.forEach(conn => {
      edges.push({
        id: conn.id,
        source: conn.sourceDeviceId,
        target: conn.targetDeviceId,
        animated: true,
        style: { stroke: conn.color || 'var(--text-cyan)', strokeWidth: 2 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: conn.color || 'var(--text-cyan)',
        },
      });
    });

    return { initialNodes: nodes, initialEdges: edges };
  }, [racks, connections]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Sincronizar si cambian los datos globales
  React.useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  return (
    <div className="topology-view-container">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        className="topology-flow"
        minZoom={0.2}
        maxZoom={2}
      >
        <Controls style={{ background: 'var(--bg-surface)', fill: 'var(--text-main)' }} />
        <MiniMap 
          nodeColor={(node) => {
            if (node.type === 'group') return 'var(--border-color)';
            return 'var(--text-cyan)';
          }}
          maskColor="rgba(0,0,0,0.7)"
          style={{ background: 'var(--bg-main)' }}
        />
        <Background color="#aaa" gap={16} />
      </ReactFlow>
    </div>
  );
};
