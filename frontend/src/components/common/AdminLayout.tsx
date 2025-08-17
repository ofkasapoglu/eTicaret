import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './AdminLayout.css';

const AdminLayout: React.FC = () => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const isActiveLink = (path: string) => {
    return location.pathname === path ? 'active' : '';
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="admin-layout">
      <div className="admin-sidebar">
        <div className="sidebar-header">
          <Link to="/" className="logo-link">
            <h2>E-Commerce</h2>
          </Link>
          <p className="admin-title">Admin Panel</p>
        </div>

        <nav className="sidebar-nav">
          <ul className="nav-list">
            <li>
              <Link 
                to="/admin" 
                className={`nav-link ${isActiveLink('/admin')}`}
              >
                <span className="nav-icon">📊</span>
                Dashboard
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/products" 
                className={`nav-link ${location.pathname.startsWith('/admin/products') ? 'active' : ''}`}
              >
                <span className="nav-icon">📦</span>
                Ürünler
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/categories" 
                className={`nav-link ${location.pathname.startsWith('/admin/categories') ? 'active' : ''}`}
              >
                <span className="nav-icon">📂</span>
                Kategoriler
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/orders" 
                className={`nav-link ${location.pathname.startsWith('/admin/orders') ? 'active' : ''}`}
              >
                <span className="nav-icon">🛒</span>
                Siparişler
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/users" 
                className={`nav-link ${isActiveLink('/admin/users')}`}
              >
                <span className="nav-icon">👥</span>
                Kullanıcılar
              </Link>
            </li>
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-name">{user?.firstName} {user?.lastName}</span>
            <span className="user-role">Admin</span>
          </div>
          <div className="sidebar-actions">
            <Link to="/" className="btn btn-outline-primary btn-sm">
              Siteye Dön
            </Link>
            <button onClick={handleLogout} className="btn btn-danger btn-sm">
              Çıkış
            </button>
          </div>
        </div>
      </div>

      <div className="admin-main">
        <header className="admin-header">
          <div className="header-content">
            <h1 className="page-title">
              {location.pathname === '/admin' && 'Dashboard'}
              {location.pathname.startsWith('/admin/products') && 'Ürün Yönetimi'}
              {location.pathname.startsWith('/admin/categories') && 'Kategori Yönetimi'}
              {location.pathname.startsWith('/admin/orders') && 'Sipariş Yönetimi'}
              {location.pathname === '/admin/users' && 'Kullanıcı Yönetimi'}
            </h1>
            <div className="header-actions">
              <span className="current-time">
                {new Date().toLocaleDateString('tr-TR')}
              </span>
            </div>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

