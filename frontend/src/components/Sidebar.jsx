import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  AlertOctagon, 
  PlusCircle, 
  CheckCircle,
  Clock,
  List,
  BarChart2,
  TrendingUp,
  Users,
  Shield,
  Settings,
  ShieldAlert
} from 'lucide-react';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <ShieldAlert />
        <span>DSIMS</span>
      </div>
      
      <div className="sidebar-nav">
        <div className="nav-group">
          <div className="nav-group-title">Dashboard</div>
          <NavLink to="/" className="nav-link" end>
            <LayoutDashboard /> Dashboard
          </NavLink>
        </div>

        <div className="nav-group">
          <div className="nav-group-title">Incident Management</div>
          <NavLink to="/incidents" className="nav-link" end>
            <AlertOctagon /> All Incidents
          </NavLink>
          <NavLink to="/incidents/new" className="nav-link">
            <PlusCircle /> Create Incident
          </NavLink>
          <NavLink to="/incidents/active" className="nav-link">
            <AlertOctagon /> Active Incidents
          </NavLink>
          <NavLink to="/incidents/closed" className="nav-link">
            <CheckCircle /> Closed Incidents
          </NavLink>
        </div>

        <div className="nav-group">
          <div className="nav-group-title">Activity</div>
          <NavLink to="/timeline" className="nav-link">
            <Clock /> Timeline
          </NavLink>
          <NavLink to="/audit" className="nav-link">
            <List /> Audit Logs
          </NavLink>
        </div>

        <div className="nav-group">
          <div className="nav-group-title">Analytics</div>
          <NavLink to="/reports" className="nav-link">
            <BarChart2 /> Reports
          </NavLink>
          <NavLink to="/trends" className="nav-link">
            <TrendingUp /> Severity Trends
          </NavLink>
        </div>

        <div className="nav-group">
          <div className="nav-group-title">Administration</div>
          <NavLink to="/users" className="nav-link">
            <Users /> Users
          </NavLink>
          <NavLink to="/roles" className="nav-link">
            <Shield /> Roles
          </NavLink>
          <NavLink to="/settings" className="nav-link">
            <Settings /> Settings
          </NavLink>
        </div>
      </div>
    </aside>
  );
}
