import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import './UserLayout.css';

const UserLayout: React.FC = () => {
  const location = useLocation();

  const isActiveLink = (path: string) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <div className="user-layout">
      <Header />
      <main className="user-main">
        <div className="container">
          <div className="row">
            <div className="col-md-3">
              <div className="user-sidebar">
                <div className="sidebar-header">
                  <h3>Hesabım</h3>
                </div>
                <nav className="sidebar-nav">
                  <ul className="nav-list">
                    <li>
                      <Link 
                        to="/account" 
                        className={`nav-link ${isActiveLink('/account')}`}
                      >
                        <span className="nav-icon">📊</span>
                        Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link 
                        to="/account/profile" 
                        className={`nav-link ${isActiveLink('/account/profile')}`}
                      >
                        <span className="nav-icon">👤</span>
                        Profilim
                      </Link>
                    </li>
                    <li>
                      <Link 
                        to="/account/addresses" 
                        className={`nav-link ${isActiveLink('/account/addresses')}`}
                      >
                        <span className="nav-icon">📍</span>
                        Adreslerim
                      </Link>
                    </li>
                    <li>
                      <Link 
                        to="/account/orders" 
                        className={`nav-link ${isActiveLink('/account/orders')}`}
                      >
                        <span className="nav-icon">📦</span>
                        Siparişlerim
                      </Link>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
            <div className="col-md-9">
              <div className="user-content">
                <Outlet />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default UserLayout;

