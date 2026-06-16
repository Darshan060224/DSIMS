import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { authService } from './services/api';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import IncidentsList from './pages/IncidentsList';
import CreateIncident from './pages/CreateIncident';
import ActiveIncidents from './pages/ActiveIncidents';
import ClosedIncidents from './pages/ClosedIncidents';
import IncidentDetails from './pages/IncidentDetails';
import Timeline from './pages/Timeline';
import AuditLogs from './pages/AuditLogs';
import Reports from './pages/Reports';
import SeverityTrends from './pages/SeverityTrends';
import Users from './pages/Users';
import Roles from './pages/Roles';
import Settings from './pages/Settings';

// Components
import Layout from './components/Layout';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  if (loading) return null;

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={!isAuthenticated ? <Login setAuth={setIsAuthenticated} /> : <Navigate to="/" />} 
        />
        
        {/* Protected Routes */}
        <Route path="/" element={isAuthenticated ? <Layout setAuth={setIsAuthenticated} /> : <Navigate to="/login" />}>
          <Route index element={<Dashboard />} />
          
          {/* Incidents */}
          <Route path="incidents" element={<IncidentsList />} />
          <Route path="incidents/new" element={<CreateIncident />} />
          <Route path="incidents/active" element={<ActiveIncidents />} />
          <Route path="incidents/closed" element={<ClosedIncidents />} />
          <Route path="incidents/:id" element={<IncidentDetails />} />

          {/* Activity */}
          <Route path="timeline" element={<Timeline />} />
          <Route path="audit" element={<AuditLogs />} />

          {/* Analytics */}
          <Route path="reports" element={<Reports />} />
          <Route path="trends" element={<SeverityTrends />} />

          {/* Admin */}
          <Route path="users" element={<Users />} />
          <Route path="roles" element={<Roles />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
