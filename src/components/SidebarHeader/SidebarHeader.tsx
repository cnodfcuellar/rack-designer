import React from 'react';
import { useDesignerStore } from '../../store/useDesignerStore';

export const SidebarHeader: React.FC = () => {
  const racks = useDesignerStore((state) => state.racks);
  const connections = useDesignerStore((state) => state.connections);

  const activeRacksCount = racks.length;
  const totalDevicesCount = racks.reduce((acc, rack) => acc + rack.devices.length, 0);
  const activeConnectionsCount = connections.length;

  const totalCapacityU = racks.reduce((acc, rack) => acc + rack.totalUnits, 0);
  const occupiedU = racks.reduce((acc, rack) => 
    acc + rack.devices.reduce((devAcc, dev) => devAcc + dev.units, 0), 
    0
  );
  const occupancyRate = totalCapacityU > 0 ? Math.round((occupiedU / totalCapacityU) * 100) : 0;

  const powerEstimateW = racks.reduce((acc, rack) => {
    return acc + rack.devices.reduce((devAcc, dev) => {
      let watts = dev.powerConsumption;
      if (watts === undefined) {
        const type = dev.type.toLowerCase();
        watts = 150;
        if (type.includes('switch')) watts = 120;
        else if (type.includes('router')) watts = 160;
        else if (type.includes('storage')) watts = 450;
        else if (type.includes('firewall')) watts = 180;
        else if (type.includes('ups')) watts = 30;
        else if (type.includes('patch')) watts = 0;
      }
      return devAcc + watts;
    }, 0);
  }, 0);

  const powerEstimateKW = (powerEstimateW / 1000).toFixed(2);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-glass)' }}>
      {/* Brand & Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '8px',
          background: 'linear-gradient(135deg, var(--primary-color) 0%, #06b6d4 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)',
          position: 'relative',
          overflow: 'hidden',
          flexShrink: 0
        }}>
          <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#f59e0b', zIndex: 2, textShadow: '0 0 5px rgba(245,158,11,0.5)' }}>⚡</span>
          <div style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 60%)',
            top: 0,
            left: 0
          }} />
        </div>
        <div>
          <h1 style={{ 
            fontSize: '1.2rem', 
            fontWeight: 800, 
            margin: 0,
            background: 'linear-gradient(to right, #ffffff 30%, #93c5fd 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.025em',
            lineHeight: 1.2
          }}>
            <span style={{ WebkitTextFillColor: 'var(--primary-color)' }}>RACK D</span>esigner <span style={{ WebkitTextFillColor: '#e2e8f0' }}>Inventory</span>
          </h1>
          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '2px' }}>
            <span className="led-active" style={{ width: '5px', height: '5px', borderRadius: '50%', display: 'inline-block' }}></span>
            Consola del Datacenter • Online
          </p>
        </div>
      </div>

      {/* Metrics Dashboard */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>GABINETES</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {activeRacksCount} <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 400 }}>Activos</span>
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>EQUIPAMIENTO</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {totalDevicesCount} <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 400 }}>Units</span>
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>ENLACES ACTIVOS</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-cyan)' }}>
              🔌 {activeConnectionsCount}
            </span>
          </div>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginTop: '0.25rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>RACK CAPACIDAD</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.15rem' }}>
              <div style={{ 
                flex: 1, 
                height: '4px', 
                backgroundColor: 'rgba(255,255,255,0.08)', 
                borderRadius: '9999px',
                overflow: 'hidden'
              }}>
                <div style={{ 
                  height: '100%', 
                  width: `${occupancyRate}%`, 
                  background: occupancyRate > 90 ? 'var(--danger-color)' : occupancyRate > 75 ? 'var(--warning-color)' : 'var(--primary-color)',
                  borderRadius: '9999px',
                  transition: 'width 0.5s ease-out'
                }} />
              </div>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-main)' }}>{occupancyRate}%</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', minWidth: '70px' }}>
            <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>POTENCIA (EST.)</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--led-green)' }}>
              {powerEstimateKW} kW
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
