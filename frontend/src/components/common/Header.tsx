import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { Category } from '../../types';
import productService from '../../services/productService';
import './Header.css';

const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { summary } = useCart();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const categoriesData = await productService.getCategories();
      setCategories(categoriesData.slice(0, 6)); // Show only first 6 categories
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <header className="header">
      <div className="header-top">
        <div className="container">
          <div className="header-top-content">
            <div className="header-contact">
              <span>📞 +90 555 123 45 67</span>
              <span>✉️ info@ecommerce.com</span>
            </div>
            <div className="header-auth">
              {isAuthenticated ? (
                <div className="user-menu">
                  <span>Merhaba, {user?.firstName}</span>
                  <Link to="/account">Hesabım</Link>
                  {user?.role === 'ADMIN' && (
                    <Link to="/admin">Admin Panel</Link>
                  )}
                  <button onClick={handleLogout} className="logout-btn">
                    Çıkış
                  </button>
                </div>
              ) : (
                <div className="auth-links">
                  <Link to="/login">Giriş Yap</Link>
                  <Link to="/register">Kayıt Ol</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="header-main">
        <div className="container">
          <div className="header-main-content">
            <Link to="/" className="logo">
              <h1>E-Commerce</h1>
            </Link>

            <form className="search-form" onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Ürün ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              <button type="submit" className="search-btn">
                🔍
              </button>
            </form>

            <div className="header-actions">
              <Link to="/cart" className="cart-link">
                <span className="cart-icon">🛒</span>
                <span className="cart-count">{summary.totalItems}</span>
                <span className="cart-text">Sepet</span>
              </Link>
            </div>

            <button 
              className="mobile-menu-btn"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              ☰
            </button>
          </div>
        </div>
      </div>

      <nav className={`header-nav ${isMenuOpen ? 'mobile-open' : ''}`}>
        <div className="container">
          <ul className="nav-menu">
            <li>
              <Link to="/">Ana Sayfa</Link>
            </li>
            <li>
              <Link to="/products">Tüm Ürünler</Link>
            </li>
            {categories.map((category) => (
              <li key={category.id}>
                <Link to={`/categories/${category.slug}`}>
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/products?featured=true">Öne Çıkanlar</Link>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Header;

