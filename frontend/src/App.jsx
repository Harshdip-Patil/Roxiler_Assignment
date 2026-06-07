import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicRoute } from './components/RouteGuards';
import AppLayout from './components/AppLayout';

// Import Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import NormalStores from './pages/NormalStores';
import OwnerDashboard from './pages/OwnerDashboard';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Guest Routes */}
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Route>

          {/* Protected Routes wrapped inside the Persistent AppLayout Shell */}
          <Route element={<AppLayout />}>
            {/* Admin Portal Guard */}
            <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
            
            {/* Normal User Stores Guard */}
            <Route element={<ProtectedRoute allowedRoles={['Normal']} />}>
              <Route path="/stores" element={<NormalStores />} />
            </Route>
            
            {/* Store Owner Dashboard Guard */}
            <Route element={<ProtectedRoute allowedRoles={['Owner']} />}>
              <Route path="/owner" element={<OwnerDashboard />} />
            </Route>
          </Route>

          {/* Catch-all Routing */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
