import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Properties from './pages/Properties';
import PropertyDetail from './pages/PropertyDetail';
import AddProperty from './pages/AddProperty';
import Leads from './pages/Leads';
import Pipeline from './pages/Pipeline';
import Documents from './pages/Documents';
import Reminders from './pages/Reminders';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import PublicListings from './pages/PublicListings';
import PublicPropertyDetail from './pages/PublicPropertyDetail';

import Layout from './components/layout/Layout';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f0f4f8' }}>
        <div className="loading-spinner"></div>
      </div>
    );
  }
  
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<PublicListings />} />
      <Route path="/property/:id" element={<PublicPropertyDetail />} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Layout><Dashboard /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/properties" element={
        <ProtectedRoute roles={['agent', 'admin']}>
          <Layout><Properties /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/properties/add" element={
        <ProtectedRoute roles={['agent', 'admin']}>
          <Layout><AddProperty /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/properties/edit/:id" element={
        <ProtectedRoute roles={['agent', 'admin']}>
          <Layout><AddProperty /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/properties/:id" element={
        <ProtectedRoute>
          <Layout><PropertyDetail /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/leads" element={
        <ProtectedRoute roles={['agent', 'admin']}>
          <Layout><Leads /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/pipeline" element={
        <ProtectedRoute roles={['agent', 'admin']}>
          <Layout><Pipeline /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/documents" element={
        <ProtectedRoute roles={['agent', 'admin']}>
          <Layout><Documents /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/reminders" element={
        <ProtectedRoute roles={['agent', 'admin']}>
          <Layout><Reminders /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/admin" element={
        <ProtectedRoute roles={['admin']}>
          <Layout><AdminDashboard /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <Layout><Profile /></Layout>
        </ProtectedRoute>
      } />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '14px',
              borderRadius: '10px',
              background: '#0f2744',
              color: '#fff',
              boxShadow: '0 8px 24px rgba(15,39,68,0.2)'
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } }
          }}
        />
      </Router>
    </AuthProvider>
  );
}

export default App;
