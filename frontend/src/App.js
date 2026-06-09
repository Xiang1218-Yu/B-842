import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import api, { setCSRFToken } from './api/axios';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import Contacts from './components/Contacts';
import DeathRegistry from './components/DeathRegistry';
import Population from './components/Population';
import Events from './components/Events';
import './App.css';

function App() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);

    // Set CSRF token if provided in login response
    if (userData.csrf_token) {
      setCSRFToken(userData.csrf_token);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/logout.php');
      setIsAuthenticated(false);
      setUser(null);
      setCSRFToken(null);
    } catch (error) {
      console.error('Logout error:', error);
      // Still logout on client side even if API call fails
      setIsAuthenticated(false);
      setUser(null);
      setCSRFToken(null);
    }
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-bold text-gray-800">村级管理系统</h1>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                <NavLink to="/dashboard">首页</NavLink>
                <NavLink to="/contacts">联系人</NavLink>
                <NavLink to="/death-registry">死亡登记</NavLink>
                <NavLink to="/population">人口统计</NavLink>
                <NavLink to="/events">村务公告</NavLink>
              </div>
            </div>
            <div className="flex items-center">
              <span className="text-gray-600 mr-4">欢迎, {user?.name || '管理员'}</span>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition"
              >
                退出
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/contacts" element={<Contacts />} />
          <Route path="/death-registry" element={<DeathRegistry />} />
          <Route path="/population" element={<Population />} />
          <Route path="/events" element={<Events />} />
        </Routes>
      </main>
    </div>
  );
}

function NavLink({ to, children }) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition ${isActive
        ? 'border-blue-500 text-gray-900'
        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
        }`}
    >
      {children}
    </Link>
  );
}

export default App;
