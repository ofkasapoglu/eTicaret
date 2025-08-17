import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Category {
  _id: string;
  name: string;
  description?: string;
  isActive: boolean;
}

const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Yeni kategori formu
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/categories');
      setCategories(response.data);
      setError(null);
    } catch (err) {
      setError('Kategoriler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(
        '/api/categories',
        { name, description },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      setName('');
      setDescription('');
      fetchCategories();
    } catch (err) {
      alert('Kategori eklenirken hata oluştu.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bu kategoriyi silmek istediğine emin misin?')) return;
    try {
      await axios.delete(`/api/categories/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      fetchCategories();
    } catch (err) {
      alert('Silme işlemi başarısız oldu.');
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <div>
      <h1>Kategori Yönetimi</h1>

      <form onSubmit={handleAddCategory}>
        <h2>Yeni Kategori Ekle</h2>
        <input
          type="text"
          placeholder="Kategori Adı"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <br />
        <textarea
          placeholder="Açıklama"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <br />
        <button type="submit">Ekle</button>
      </form>

      <hr />

      <h2>Kategoriler</h2>
      {loading ? (
        <p>Yükleniyor...</p>
      ) : error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : (
        <ul>
          {categories.map((cat) => (
            <li key={cat._id}>
              <strong>{cat.name}</strong> - {cat.description || 'Açıklama yok'}{' '}
              - Aktif mi: {cat.isActive ? 'Evet' : 'Hayır'}
              <button
                onClick={() => handleDelete(cat._id)}
                style={{ marginLeft: '1rem', color: 'red' }}
              >
                Sil
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdminCategories;
