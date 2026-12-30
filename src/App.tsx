import { Routes, Route, Navigate } from 'react-router-dom';
import UsersPage from '@/features/users/pages/UsersPage';
import GreenhousesPage from '@/features/greenhouses/pages/GreenhousesPage';
import ClientsPage from '@/features/clients/pages/ClientsPage';
import PilesPage from '@/features/piles/pages/PilesPage';
import { DevicesPage } from '@/features/devices/pages/DevicesPage';
import { SensorsPage } from '@/features/sensors/pages/SensorsPage';
import { LoginForm } from './features/auth/components/LoginForm';
import { MonitoringPage } from './features/monitoring/pages/MonitoringPage';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginForm />} />
      <Route path="/" element={<Navigate to="/users" />} />
      <Route path="/users" element={<UsersPage />} />
      <Route path="/greenhouses" element={<GreenhousesPage />} />
      <Route path="/clients" element={<ClientsPage />} />
      <Route path="/piles" element={<PilesPage />} />
      <Route path="/devices" element={<DevicesPage />} />
      <Route path="/sensors" element={<SensorsPage />} />
      <Route path="/monitoring" element={<MonitoringPage />} />
    </Routes>
  );
}

export default App;
