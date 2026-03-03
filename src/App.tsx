import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AppContent from './AppContent';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { authAPI, authService } from './services/apiService';

interface User {
  id: string;
  name: string;
  email: string;
  tokens: {
    available: number;
    used: number;
    totalPurchased: number;
  };
  subscription: {
    plan: string;
    status: string;
  };
}

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    if (authService.isAuthenticated()) {
      try {
        const response = await authAPI.getCurrentUser();
        setUser(response.data.user);
      } catch (error) {
        console.error('Auth check failed:', error);
        authService.logout();
      }
    }
    setLoading(false);
  };

  const handleLogin = (userData: User) => {
    setUser(userData);
  };

  const handleRegister = (userData: User) => {
    setUser(userData);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/admin/*" element={<AdminDashboard />} />
        <Route path="/login" element={
          user ? <Navigate to="/" replace /> : 
          <Login onLogin={handleLogin} onToggle={() => setShowLogin(false)} />
        } />
        <Route path="/register" element={
          user ? <Navigate to="/" replace /> : 
          <Register onRegister={handleRegister} onToggle={() => setShowLogin(true)} />
        } />
        <Route path="/" element={
          user ? (
            <AppContent 
              user={user} 
              onLogout={handleLogout}
              onUpdateUser={(updatedUser) => setUser(updatedUser)}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        } />
      </Routes>
    </Router>
  );
};

export default App;