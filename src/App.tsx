/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import DashboardShell from './components/layout/DashboardShell';
import Dashboard from './pages/Dashboard';
import MaintenancePanel from './pages/MaintenancePanel';
import Vehicles from './pages/Vehicles';
import Mechanics from './pages/Mechanics';
import Sidebar from './components/layout/Sidebar';
import Settings from './pages/Settings';
import History from './pages/History';
import Users from './pages/Users';
import ServiceTypes from './pages/ServiceTypes';
import LoginScreen from './components/LoginScreen';
import { VehicleProvider } from './context/VehicleContext';
import { MaintenanceProvider } from './context/MaintenanceContext';
import { MechanicProvider } from './context/MechanicContext';
import { ServiceTypeProvider } from './context/ServiceTypeContext';
import { UserProvider } from './context/UserContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import React from 'react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <ServiceTypeProvider>
      <MechanicProvider>
        <VehicleProvider>
          <MaintenanceProvider>
            {children}
          </MaintenanceProvider>
        </VehicleProvider>
      </MechanicProvider>
    </ServiceTypeProvider>
  );
}

export default function App() {
  return (
    <Router>
      <UserProvider>
        <AuthProvider>
          <Routes>
            <Route path="/*" element={
              <ProtectedRoute>
                <DashboardShell>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/manutencao" element={<MaintenancePanel />} />
                    <Route path="/veiculos" element={<Vehicles />} />
                    <Route path="/mecanicos" element={<Mechanics />} />
                    <Route path="/historico" element={<History />} />
                    <Route path="/tipos-servicos" element={<ServiceTypes />} />
                    <Route path="/usuarios" element={<Users />} />
                    <Route path="/configuracoes" element={<Settings />} />
                  </Routes>
                </DashboardShell>
              </ProtectedRoute>
            } />
          </Routes>
        </AuthProvider>
      </UserProvider>
    </Router>
  );
}
