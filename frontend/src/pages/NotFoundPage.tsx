import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage: React.FC = () => {
  return (
    <div className="container">
      <div className="text-center" style={{ padding: '100px 0' }}>
        <h1 style={{ fontSize: '72px', fontWeight: 'bold', color: '#007bff' }}>404</h1>
        <h2 style={{ marginBottom: '20px' }}>Sayfa Bulunamadı</h2>
        <p style={{ marginBottom: '30px', color: '#666' }}>
          Aradığınız sayfa mevcut değil veya taşınmış olabilir.
        </p>
        <Link to="/" className="btn btn-primary btn-lg">
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;

