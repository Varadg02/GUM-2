import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Page Imports
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ReceiptForm from './pages/ReceiptForm';
import ReceiptPreview from './pages/ReceiptPreview';
import ReceiptHistory from './pages/ReceiptHistory';
import Reports from './pages/Reports';
import Buildings from './pages/Buildings';
import Flats from './pages/Flats';
import Donors from './pages/Donors';
import Expenses from './pages/Expenses';
import Users from './pages/Users';
import Settings from './pages/Settings';
import BackupRestore from './pages/BackupRestore';
import Vendors from './pages/Vendors';
import Gallery from './pages/Gallery';
import './App.css';

// Route protection wrapper based on session state and roles
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { userRole } = useAuth();
  
  if (!userRole) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />

            {/* Core Application Routes (Protected) */}
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={['admin', 'volunteer']}>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/receipt/new" element={
              <ProtectedRoute allowedRoles={['admin', 'volunteer']}>
                <ReceiptForm />
              </ProtectedRoute>
            } />
            <Route path="/receipt/preview/:id" element={
              // Preview is public so that scanning the QR code allows anyone to verify it online!
              <ReceiptPreview />
            } />
            <Route path="/receipts" element={
              <ProtectedRoute allowedRoles={['admin', 'volunteer']}>
                <ReceiptHistory />
              </ProtectedRoute>
            } />
            <Route path="/reports" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Reports />
              </ProtectedRoute>
            } />
            <Route path="/buildings" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Buildings />
              </ProtectedRoute>
            } />
            <Route path="/flats/:buildingId" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Flats />
              </ProtectedRoute>
            } />
            <Route path="/donors" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Donors />
              </ProtectedRoute>
            } />
            <Route path="/expenses" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Expenses />
              </ProtectedRoute>
            } />
            <Route path="/vendors" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Vendors />
              </ProtectedRoute>
            } />
            <Route path="/users" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Users />
              </ProtectedRoute>
            } />
            <Route path="/gallery" element={
              <ProtectedRoute allowedRoles={['admin', 'volunteer']}>
                <Gallery />
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Settings />
              </ProtectedRoute>
            } />
            <Route path="/backup" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <BackupRestore />
              </ProtectedRoute>
            } />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;