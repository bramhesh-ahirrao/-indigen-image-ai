import React, { useState, useEffect } from 'react';
import AppContent from './AppContent';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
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

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        {showLogin ? (
          <Login onLogin={handleLogin} onToggle={() => setShowLogin(false)} />
        ) : (
          <Register onRegister={handleRegister} onToggle={() => setShowLogin(true)} />
        )}
      </div>
    );
  }

  return (
    <AppContent 
      user={user} 
      onLogout={handleLogout}
      onUpdateUser={(updatedUser) => setUser(updatedUser)}
    />
  );
};

export default App;