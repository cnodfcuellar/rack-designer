import { Designer } from './pages/Designer/Designer';
import { useDesignerStore } from './store/useDesignerStore';
import './App.css';

function App() {
  const racks = useDesignerStore((state) => state.racks);
  const connections = useDesignerStore((state) => state.connections);

  // Calcular métricas en tiempo real
  const activeRacksCount = racks.length;
  const totalDevicesCount = racks.reduce((acc, rack) => acc + rack.devices.length, 0);
  const activeConnectionsCount = connections.length;

  // Ocupación en U
  const totalCapacityU = racks.reduce((acc, rack) => acc + rack.totalUnits, 0);
  const occupiedU = racks.reduce((acc, rack) => 
    acc + rack.devices.reduce((devAcc, dev) => devAcc + dev.units, 0), 
    0
  );
  const occupancyRate = totalCapacityU > 0 ? Math.round((occupiedU / totalCapacityU) * 100) : 0;

  // Carga eléctrica estimada (Switches ~120W, Routers ~150W, Storage ~400W, Firewalls ~180W, Patch Panels 0W, UPS 0W)
  const powerEstimate = racks.reduce((acc, rack) => {
    return acc + rack.devices.reduce((devAcc, dev) => {
      const type = dev.type.toLowerCase();
      let watts = 150; // Default
      if (type.includes('switch')) watts = 120;
      else if (type.includes('router')) watts = 160;
      else if (type.includes('storage')) watts = 450;
      else if (type.includes('firewall')) watts = 180;
      else if (type.includes('ups')) watts = 30; // Standby
      else if (type.includes('patch')) watts = 0;
      return devAcc + watts;
    }, 0);
  }, 0);

  return (
    <div className="app-container" style={{ height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '0.5rem' }}>
      <header className="app-header glass" style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '0.5rem 1rem', 
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-glass)',
        background: 'linear-gradient(135deg, rgba(19,27,46,0.9) 0%, rgba(11,15,25,0.9) 100%)',
        boxShadow: 'var(--shadow-sm)',
        flexWrap: 'wrap',
        gap: '0.5rem'
      }}>
        {/* Logo & Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, var(--primary-color) 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', zIndex: 2 }}>⚡</span>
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
              fontSize: '1.5rem', 
              fontWeight: 700, 
              margin: 0,
              background: 'linear-gradient(to right, #ffffff 30%, #93c5fd 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.025em'
            }}>
              <span style={{ WebkitTextFillColor: 'var(--primary-color)' }}>RACK D</span>esigner <span style={{ WebkitTextFillColor: 'var(--primary-color)' }}>I</span>nventary
            </h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="led-active" style={{ width: '6px', height: '6px', borderRadius: '50%', display: 'inline-block' }}></span>
              Consola del Datacenter • Online
            </p>
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="metrics-grid" style={{ 
          display: 'flex', 
          gap: '1.5rem', 
          flexWrap: 'wrap'
        }}>
          {/* Metric 1 */}
          <div className="metric-card" style={{ display: 'flex', flexDirection: 'column', minWidth: '90px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '500' }}>GABINETES</span>
            <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-main)' }}>
              {activeRacksCount} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>Activos</span>
            </span>
          </div>

          {/* Metric 2 */}
          <div className="metric-card" style={{ display: 'flex', flexDirection: 'column', minWidth: '90px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '500' }}>EQUIPAMIENTO</span>
            <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-main)' }}>
              {totalDevicesCount} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>Units</span>
            </span>
          </div>

          {/* Metric 3 */}
          <div className="metric-card" style={{ display: 'flex', flexDirection: 'column', minWidth: '90px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '500' }}>ENLACES ACTIVOS</span>
            <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-cyan)' }}>
              🔌 {activeConnectionsCount}
            </span>
          </div>

          {/* Metric 4 */}
          <div className="metric-card" style={{ display: 'flex', flexDirection: 'column', minWidth: '120px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '500' }}>RACK CAPACIDAD</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.15rem' }}>
              <div style={{ 
                flex: 1, 
                height: '6px', 
                backgroundColor: 'rgba(255,255,255,0.08)', 
                borderRadius: '9999px',
                overflow: 'hidden',
                width: '60px'
              }}>
                <div style={{ 
                  height: '100%', 
                  width: `${occupancyRate}%`, 
                  background: 'linear-gradient(to right, #3b82f6, #06b6d4)',
                  borderRadius: '9999px',
                  boxShadow: '0 0 8px rgba(6,182,212,0.6)'
                }} />
              </div>
              <span style={{ fontSize: '1.05rem', fontWeight: '700', color: occupancyRate > 80 ? 'var(--led-red)' : 'var(--text-main)' }}>
                {occupancyRate}%
              </span>
            </div>
          </div>

          {/* Metric 5 */}
          <div className="metric-card" style={{ display: 'flex', flexDirection: 'column', minWidth: '100px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '500' }}>POTENCIA (EST.)</span>
            <span style={{ fontSize: '1.25rem', fontWeight: '700', color: '#10b981' }}>
              {powerEstimate > 0 ? `${(powerEstimate / 1000).toFixed(2)} kW` : '0.00 kW'}
            </span>
          </div>
        </div>
      </header>

      <Designer />
    </div>
  );
}

export default App;
