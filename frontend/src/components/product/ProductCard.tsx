import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await addToCart(product, 1);
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to add to cart:', error);
      // You could add an error notification here
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(price);
  };

  const getDiscountPercentage = () => {
    if (product.comparePrice && product.comparePrice > product.price) {
      return Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100);
    }
    return 0;
  };

  const primaryImage = product.images && product.images.length > 0 
    ? product.images[0].url 
    : 'https://via.placeholder.com/300x300?text=No+Image';

  return (
    <div className="product-card">
      <Link to={`/products/${product.slug}`} className="product-link">
        <div className="product-image">
          <img src={primaryImage} alt={product.name} />
          {product.isFeatured && (
            <span className="product-badge featured">Öne Çıkan</span>
          )}
          {getDiscountPercentage() > 0 && (
            <span className="product-badge discount">
              %{getDiscountPercentage()} İndirim
            </span>
          )}
          {product.stock <= 5 && product.stock > 0 && (
            <span className="product-badge low-stock">
              Son {product.stock} Adet
            </span>
          )}
          {product.stock === 0 && (
            <span className="product-badge out-of-stock">
              Stokta Yok
            </span>
          )}
        </div>

        <div className="product-content">
          <div className="product-category">
            {product.category.name}
          </div>
          
          <h3 className="product-title">{product.name}</h3>
          
          <div className="product-description">
            {product.description && product.description.length > 100
              ? `${product.description.substring(0, 100)}...`
              : product.description
            }
          </div>

          <div className="product-price">
            <span className="current-price">
              {formatPrice(product.price)}
            </span>
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="compare-price">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>

          <div className="product-rating">
            <div className="stars">
              ⭐⭐⭐⭐⭐
            </div>
            <span className="rating-text">(4.5)</span>
          </div>
        </div>
      </Link>

      <div className="product-actions">
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className={`btn btn-primary add-to-cart-btn ${product.stock === 0 ? 'disabled' : ''}`}
        >
          {product.stock === 0 ? 'Stokta Yok' : '🛒 Sepete Ekle'}
        </button>
        
        <button className="btn btn-outline-secondary wishlist-btn" title="Favorilere Ekle">
          ❤️
        </button>
      </div>
    </div>
  );
};

export default ProductCard;

