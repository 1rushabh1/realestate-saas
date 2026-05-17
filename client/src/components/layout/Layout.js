import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from './NotificationBell';
import './Layout.css';

const navItems = [
  { path: '/dashboard', icon: '⊞', label: 'Dashboard', roles: ['agent', 'admin'] },
  { path: '/properties', icon: '🏠', label: 'Properties', roles: ['agent', 'admin'] },
  { path: '/leads', icon: '🎯', label: 'Leads', roles: ['agent', 'admin'] },
  { path: '/pipeline', icon: '📊', label: 'CRM Pipeline', roles: ['agent', 'admin'] },
  { path: '/documents', icon: '📄', label: 'Documents', roles: ['agent', 'admin'] },
  { path: '/reminders', icon: '⏰', label: 'Reminders', roles: ['agent', 'admin'] },
  { path: '/admin', icon: '⚙️', label: 'Admin Panel', roles: ['admin'] },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredNav = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <div className="layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-logo">
          <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="logo-icon">🏠</div>
            <div>
              <div className="logo-text">PropEstate</div>
              <div className="logo-sub">SaaS Platform</div>
            </div>
          </Link>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {filteredNav.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path || location.pathname.startsWith(item.path + '/') ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link to="/profile" className="user-card" onClick={() => setSidebarOpen(false)}>
            <div className="user-avatar">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} />
              ) : (
                user?.name?.charAt(0)?.toUpperCase()
              )}
            </div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </Link>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <span>⏏</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="main-wrapper">
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <span></span><span></span><span></span>
            </button>
            <div className="breadcrumb">
              {filteredNav.find(n => location.pathname.startsWith(n.path))?.label || 'Dashboard'}
            </div>
          </div>
          <div className="header-right">
            <Link to="/" className="btn btn-ghost btn-sm" target="_blank">
              🌐 Public Site
            </Link>
            <NotificationBell />
            <Link to="/properties/add" className="btn btn-accent btn-sm">
              + List Property
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
