import { Designer } from './pages/Designer/Designer';
import './App.css';

function App() {
  return (
    <div className="app-container" style={{ height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <Designer />
    </div>
  );
}

export default App;
