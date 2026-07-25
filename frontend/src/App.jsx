import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Unauthorized from './pages/Unauthorized.jsx';

import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import AdminSchemes from './pages/admin/Schemes.jsx';
import AdminApprovals from './pages/admin/Approvals.jsx';
import AdminAudit from './pages/admin/Audit.jsx';
import AdminAI from './pages/admin/AITools.jsx';

import StaffDashboard from './pages/staff/Dashboard.jsx';
import StaffFamilies from './pages/staff/Families.jsx';
import StaffMembers from './pages/staff/Members.jsx';
import StaffApplications from './pages/staff/Applications.jsx';
import StaffCertificates from './pages/staff/Certificates.jsx';

import CitizenDashboard from './pages/citizen/Dashboard.jsx';
import CitizenProfile from './pages/citizen/Profile.jsx';
import CitizenSchemes from './pages/citizen/Schemes.jsx';
import CitizenApplications from './pages/citizen/Applications.jsx';
import CitizenAssistant from './pages/citizen/Assistant.jsx';

const home = (role) => ({ admin: '/admin', staff: '/staff', citizen: '/citizen' }[role] || '/login');

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      {/* Public landing: send logged-in users straight to their dashboard. */}
      <Route path="/" element={user ? <Navigate to={home(user.role)} replace /> : <Landing />} />
      <Route path="/login" element={user ? <Navigate to={home(user.role)} replace /> : <Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/families" element={<StaffFamilies />} />
        <Route path="/admin/members" element={<StaffMembers />} />
        <Route path="/admin/schemes" element={<AdminSchemes />} />
        <Route path="/admin/applications" element={<AdminApprovals />} />
        <Route path="/admin/certificates" element={<StaffCertificates />} />
        <Route path="/admin/audit" element={<AdminAudit />} />
        <Route path="/admin/ai" element={<AdminAI />} />
      </Route>

      <Route element={<ProtectedRoute roles={['staff', 'admin']} />}>
        <Route path="/staff" element={<StaffDashboard />} />
        <Route path="/staff/families" element={<StaffFamilies />} />
        <Route path="/staff/members" element={<StaffMembers />} />
        <Route path="/staff/applications" element={<StaffApplications />} />
        <Route path="/staff/certificates" element={<StaffCertificates />} />
      </Route>

      <Route element={<ProtectedRoute roles={['citizen']} />}>
        <Route path="/citizen" element={<CitizenDashboard />} />
        <Route path="/citizen/profile" element={<CitizenProfile />} />
        <Route path="/citizen/schemes" element={<CitizenSchemes />} />
        <Route path="/citizen/applications" element={<CitizenApplications />} />
        <Route path="/citizen/assistant" element={<CitizenAssistant />} />
      </Route>

      <Route path="*" element={<Navigate to={user ? home(user.role) : '/login'} replace />} />
    </Routes>
  );
}
