import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Chatbot from './components/Chatbot';

import Login from './pages/Login';
import Register from './pages/Register';
import AccessDenied from './pages/AccessDenied';

import CandidatDashboard from './pages/candidat/Dashboard';
import CandidatProfil from './pages/candidat/Profil';
import CandidatCVAnalyzer from './pages/candidat/CVAnalyzer';

import RecruteurDashboard from './pages/recruteur/Dashboard';
import RecruteurAnalyzer from './pages/recruteur/CVAnalyzer';

import AdminDashboard from './pages/admin/Dashboard';

const Spinner = () => (
  <div className="flex items-center justify-center h-screen bg-gray-50">
    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
  </div>
);

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/access-denied" />;
  return children;
};

function App() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;

  return (
    <BrowserRouter>
      <Routes>
        
        <Route path="/login" element={!user ? <Login /> : <Navigate to={`/${user.role}`} />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to={`/${user.role}`} />} />
        <Route path="/access-denied" element={<AccessDenied />} />

        <Route path="/candidat" element={<ProtectedRoute allowedRoles={['candidat']}><CandidatDashboard /></ProtectedRoute>} />
        <Route path="/candidat/profil" element={<ProtectedRoute allowedRoles={['candidat']}><CandidatProfil /></ProtectedRoute>} />
        <Route path="/candidat/cv-analyzer" element={<ProtectedRoute allowedRoles={['candidat']}><CandidatCVAnalyzer /></ProtectedRoute>} />

        <Route path="/recruteur" element={<ProtectedRoute allowedRoles={['recruteur']}><RecruteurDashboard /></ProtectedRoute>} />
        <Route path="/recruteur/analyzer" element={<ProtectedRoute allowedRoles={['recruteur']}><RecruteurAnalyzer /></ProtectedRoute>} />

        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
      <Chatbot />
    </BrowserRouter>
  );
}

export default App;
