import React from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { GameProvider, useGame } from './context/GameContext';
import Login from './pages/Login';
import Home from './pages/Home';
import Game from './pages/Game';
import Wallet from './pages/Wallet';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import { UserRole } from './types';
import { Home as HomeIcon, Wallet as WalletIcon, User as UserIcon, Shield } from 'lucide-react';

const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user } = useGame();
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const AdminRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user } = useGame();
  if (!user || user.role !== UserRole.ADMIN) return <Navigate to="/" replace />;
  return children;
};

const Navigation = () => {
  const { pathname } = useLocation();
  const { user } = useGame();
  if (pathname === '/login' || !user) return null;

  const navClass = (path: string) => `flex flex-col items-center justify-center w-full h-full ${pathname === path ? 'text-purple-400' : 'text-slate-400'}`;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-slate-900 border-t border-slate-800 flex justify-around items-center z-50 pb-safe">
      <div onClick={() => window.location.hash = '#/'} className={navClass('/')}>
        <HomeIcon size={24} />
        <span className="text-xs mt-1">Home</span>
      </div>
      <div onClick={() => window.location.hash = '#/wallet'} className={navClass('/wallet')}>
        <WalletIcon size={24} />
        <span className="text-xs mt-1">Wallet</span>
      </div>
      <div onClick={() => window.location.hash = '#/profile'} className={navClass('/profile')}>
        <UserIcon size={24} />
        <span className="text-xs mt-1">Profile</span>
      </div>
      {user.role === UserRole.ADMIN && (
        <div onClick={() => window.location.hash = '#/admin'} className={navClass('/admin')}>
          <Shield size={24} />
          <span className="text-xs mt-1">Admin</span>
        </div>
      )}
    </div>
  );
};

const AppContent = () => {
  return (
    <div className="min-h-screen pb-20 bg-slate-950 text-white overflow-hidden">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/game/:type" element={<ProtectedRoute><Game /></ProtectedRoute>} />
        <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <Navigation />
    </div>
  );
};

const App = () => {
  return (
    <GameProvider>
      <HashRouter>
        <AppContent />
      </HashRouter>
    </GameProvider>
  );
};

export default App;
