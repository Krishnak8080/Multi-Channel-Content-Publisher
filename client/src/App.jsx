import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Compose from './pages/Compose';
import ScheduledPosts from './pages/ScheduledPosts';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Login Route */}
          <Route path="/login" element={<Login />} />

          {/* Protected Dashboard Layout Routes */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute allowedRoles={['super_admin', 'editor', 'viewer']}>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Dashboard pages */}
            <Route index element={<Dashboard />} />
            
            <Route 
              path="compose" 
              element={
                <ProtectedRoute allowedRoles={['super_admin', 'editor']}>
                  <Compose />
                </ProtectedRoute>
              } 
            />
            
            <Route path="scheduled" element={<ScheduledPosts />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
