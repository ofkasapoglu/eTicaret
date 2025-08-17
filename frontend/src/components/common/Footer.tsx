import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="container">
          <div className="row">
            <div className="col-md-3">
              <div className="footer-section">
                <h3>E-Commerce</h3>
                <p>
                  Kaliteli ürünler, uygun fiyatlar ve hızlı teslimat ile 
                  online alışverişin en güvenilir adresi.
                </p>
                <div className="social-links">
                  <a href="#" aria-label="Facebook">📘</a>
                  <a href="#" aria-label="Twitter">🐦</a>
                  <a href="#" aria-label="Instagram">📷</a>
                  <a href="#" aria-label="LinkedIn">💼</a>
                </div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="footer-section">
                <h4>Kategoriler</h4>
                <ul className="footer-links">
                  <li><Link to="/categories/elektronik">Elektronik</Link></li>
                  <li><Link to="/categories/giyim">Giyim</Link></li>
                  <li><Link to="/categories/ev-yasam">Ev & Yaşam</Link></li>
                  <li><Link to="/categories/spor-outdoor">Spor & Outdoor</Link></li>
                  <li><Link to="/products">Tüm Ürünler</Link></li>
                </ul>
              </div>
            </div>

            <div className="col-md-3">
              <div className="footer-section">
                <h4>Müşteri Hizmetleri</h4>
                <ul className="footer-links">
                  <li><Link to="/help/shipping">Kargo & Teslimat</Link></li>
                  <li><Link to="/help/returns">İade & Değişim</Link></li>
                  <li><Link to="/help/payment">Ödeme Seçenekleri</Link></li>
                  <li><Link to="/help/faq">Sık Sorulan Sorular</Link></li>
                  <li><Link to="/contact">İletişim</Link></li>
                </ul>
              </div>
            </div>

            <div className="col-md-3">
              <div className="footer-section">
                <h4>Hesabım</h4>
                <ul className="footer-links">
                  <li><Link to="/login">Giriş Yap</Link></li>
                  <li><Link to="/register">Kayıt Ol</Link></li>
                  <li><Link to="/account">Hesabım</Link></li>
                  <li><Link to="/account/orders">Siparişlerim</Link></li>
                  <li><Link to="/cart">Sepetim</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <div className="footer-bottom-content">
            <div className="footer-info">
              <p>&copy; 2024 E-Commerce. Tüm hakları saklıdır.</p>
            </div>
            <div className="footer-legal">
              <Link to="/privacy">Gizlilik Politikası</Link>
              <Link to="/terms">Kullanım Şartları</Link>
              <Link to="/cookies">Çerez Politikası</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-features">
        <div className="container">
          <div className="row">
            <div className="col-md-3">
              <div className="feature-item">
                <span className="feature-icon">🚚</span>
                <div className="feature-content">
                  <h5>Ücretsiz Kargo</h5>
                  <p>500 TL üzeri siparişlerde</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="feature-item">
                <span className="feature-icon">🔒</span>
                <div className="feature-content">
                  <h5>Güvenli Ödeme</h5>
                  <p>SSL sertifikası ile korumalı</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="feature-item">
                <span className="feature-icon">↩️</span>
                <div className="feature-content">
                  <h5>Kolay İade</h5>
                  <p>14 gün içinde ücretsiz iade</p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="feature-item">
                <span className="feature-icon">📞</span>
                <div className="feature-content">
                  <h5>7/24 Destek</h5>
                  <p>Müşteri hizmetleri desteği</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

