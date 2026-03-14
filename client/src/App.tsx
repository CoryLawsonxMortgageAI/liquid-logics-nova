import { Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Loans } from './pages/Loans';
import { FraudIntelligence } from './pages/FraudIntelligence';
import { EntityGraph } from './pages/EntityGraph';
import { Investigations } from './pages/Investigations';
import { AgentMonitor } from './pages/AgentMonitor';
import { Settings } from './pages/Settings';
import { Login } from './pages/Login';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/loans" element={<Loans />} />
          <Route path="/fraud" element={<FraudIntelligence />} />
          <Route path="/entities" element={<EntityGraph />} />
          <Route path="/investigations" element={<Investigations />} />
          <Route path="/agents" element={<AgentMonitor />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
