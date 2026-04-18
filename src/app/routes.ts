import { createBrowserRouter } from 'react-router';
import { MultiRoleLogin } from './components/MultiRoleLogin';
import { PharmacistDashboard } from './components/PharmacistDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { AppFlow } from './components/AppFlow';
// import { ProfilePage } from './components/ProfilePage';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: MultiRoleLogin,
  },
  {
    path: '/app',
    Component: AppFlow,
  },
  {
    path: '/pharmacist-dashboard',
    Component: PharmacistDashboard,
  },
  {
    path: '/admin-dashboard',
    Component: AdminDashboard,
  },
]);
