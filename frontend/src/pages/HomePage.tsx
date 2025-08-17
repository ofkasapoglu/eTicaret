import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Product, Category } from '../types';
import productService from '../services/productService';
import ProductCard from '../components/product/ProductCard';
import './HomePage.css';

const HomePage: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      setIsLoading(true);
      const [productsData, categoriesData] = await Promise.all([
        productService.getFeaturedProducts(8),
        productService.getCategories()
      ]);

      setFeaturedProducts(productsData);
      setCategories(categoriesData.slice(0, 4)); // Show only first 4 categories
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="home-loading">
        <div className="spinner-lg"></div>
        <p>Yükleniyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-error">
        <div className="alert alert-danger">
          <h4>Hata!</h4>
          <p>{error}</p>
          <button onClick={loadHomeData} className="btn btn-primary">
            Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-md-6">
                <div className="hero-text">
                  <h1>En İyi Ürünler, En Uygun Fiyatlar</h1>
                  <p>
                    Kaliteli ürünler, hızlı teslimat ve güvenli ödeme seçenekleri ile 
                    online alışverişin keyfini çıkarın.
                  </p>
                  <div className="hero-actions">
                    <Link to="/products" className="btn btn-primary btn-lg">
                      Alışverişe Başla
                    </Link>
                    <Link to="/categories/elektronik" className="btn btn-outline-primary btn-lg">
                      Kategorileri İncele
                    </Link>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="hero-image">
                  <img 
                    src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop" 
                    alt="Online Shopping" 
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <div className="section-header">
            <h2>Kategoriler</h2>
            <p>Popüler kategorilerimizi keşfedin</p>
          </div>
          <div className="row">
            {categories.map((category) => (
              <div key={category.id} className="col-md-3 col-sm-6">
                <Link to={`/categories/${category.slug}`} className="category-card">
                  <div className="category-image">
                    <img src={category.image || 'https://via.placeholder.com/300x200'} alt={category.name} />
                  </div>
                  <div className="category-content">
                    <h3>{category.name}</h3>
                    <p>{category.description}</p>
                    <span className="category-link">Ürünleri Gör →</span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="featured-products-section">
        <div className="container">
          <div className="section-header">
            <h2>Öne Çıkan Ürünler</h2>
            <p>En popüler ve kaliteli ürünlerimiz</p>
          </div>
          <div className="row">
            {featuredProducts.map((product) => (
              <div key={product.id} className="col-lg-3 col-md-4 col-sm-6">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
          <div className="text-center mt-4">
            <Link to="/products" className="btn btn-outline-primary btn-lg">
              Tüm Ürünleri Gör
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="row">
            <div className="col-md-3 col-sm-6">
              <div className="feature-item">
                <div className="feature-icon">🚚</div>
                <h4>Ücretsiz Kargo</h4>
                <p>500 TL üzeri siparişlerde ücretsiz kargo</p>
              </div>
            </div>
            <div className="col-md-3 col-sm-6">
              <div className="feature-item">
                <div className="feature-icon">🔒</div>
                <h4>Güvenli Ödeme</h4>
                <p>SSL sertifikası ile korumalı ödeme</p>
              </div>
            </div>
            <div className="col-md-3 col-sm-6">
              <div className="feature-item">
                <div className="feature-icon">↩️</div>
                <h4>Kolay İade</h4>
                <p>14 gün içinde ücretsiz iade</p>
              </div>
            </div>
            <div className="col-md-3 col-sm-6">
              <div className="feature-item">
                <div className="feature-icon">📞</div>
                <h4>7/24 Destek</h4>
                <p>Müşteri hizmetleri desteği</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-content">
            <div className="row align-items-center">
              <div className="col-md-6">
                <h3>Kampanyalardan Haberdar Olun</h3>
                <p>E-bültenimize abone olun, özel indirimlerden ilk siz haberdar olun.</p>
              </div>
              <div className="col-md-6">
                <form className="newsletter-form">
                  <div className="input-group">
                    <input 
                      type="email" 
                      className="form-control" 
                      placeholder="E-posta adresiniz"
                    />
                    <button type="submit" className="btn btn-primary">
                      Abone Ol
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

