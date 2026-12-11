
import { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

const initialForm = {
  name: '',
  category: '',
  price: '',
  stock: ''
};

function App() {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('novastore-products');
    return saved ? JSON.parse(saved) : [];
  });

  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    localStorage.setItem(
      'novastore-products',
      JSON.stringify(products)
    );
  }, [products]);

  // Form alanlarını güncelleme
  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  // Ürün ekleme ve güncelleme
  function handleSubmit(e) {
    e.preventDefault();

    const product = {
      ...form,
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock: Number(form.stock)
    };

    if (!product.name || !product.category) return;

    if (editId !== null) {
      setProducts(products.map(item =>
        item.id === editId
          ? { ...product, id: editId }
          : item
      ));
    } else {
      setProducts([
        ...products,
        { ...product, id: crypto.randomUUID() }
      ]);
    }

    setForm(initialForm);
    setEditId(null);
  }

  // Ürün düzenleme
  function editProduct(product) {
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock
    });

    setEditId(product.id);
  }

  // Ürün silme
  function deleteProduct(id) {
    if (window.confirm('Bu ürünü silmek istiyor musunuz?')) {
      setProducts(products.filter(item => item.id !== id));

      if (editId === id) {
        setEditId(null);
        setForm(initialForm);
      }
    }
  }

  // İstatistik hesaplamaları
  const totalStock = products.reduce(
    (total, item) => total + item.stock, 0
  );

  const totalValue = products.reduce(
    (total, item) => total + item.price * item.stock, 0
  );

  function formatPrice(value) {
    return value.toLocaleString('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    });
  }

  return (
    <>
      <nav className="navbar navbar-dark bg-dark px-4 py-3">
        <span className="navbar-brand fw-bold">
          NovaStore
        </span>
        <span className="text-white-50">
          Ürün Yönetim Sistemi
        </span>
      </nav>

      <main className="container py-4">

        <h2 className="fw-bold">Yönetim Paneli</h2>
        <p className="text-muted">
          Ürünlerinizi ve stok durumunuzu yönetin.
        </p>

        {/* İstatistik paneli */}
        <div className="row g-3 mb-4">

          <div className="col-md-4">
            <div className="card stat-card p-4">
              <span className="text-muted">Toplam Ürün</span>
              <h2 className="text-primary mt-2">
                {products.length}
              </h2>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card stat-card p-4">
              <span className="text-muted">Toplam Stok</span>
              <h2 className="text-success mt-2">
                {totalStock}
              </h2>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card stat-card p-4">
              <span className="text-muted">Stok Değeri</span>
              <h2 className="text-primary mt-2">
                {formatPrice(totalValue)}
              </h2>
            </div>
          </div>

        </div>

        {/* Ürün formu */}
        <div className="card p-4 mb-4">
          <h5 className="fw-bold mb-3">
            {editId !== null ? 'Ürünü Güncelle' : 'Yeni Ürün Ekle'}
          </h5>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">

              <div className="col-md-3">
                <label className="form-label">Ürün Adı</label>
                <input
                  className="form-control"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Ürün adı"
                  required
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Kategori</label>
                <input
                  className="form-control"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="Kategori"
                  required
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Fiyat (TL)</label>
                <input
                  className="form-control"
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Stok Adedi</label>
                <input
                  className="form-control"
                  type="number"
                  name="stock"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            <button className="btn btn-primary mt-3">
              {editId !== null ? 'Güncelle' : '+ Ürün Ekle'}
            </button>

            {editId !== null && (
              <button
                type="button"
                className="btn btn-secondary mt-3 ms-2"
                onClick={() => {
                  setEditId(null);
                  setForm(initialForm);
                }}
              >
                İptal
              </button>
            )}
          </form>
        </div>

        {/* Ürün listeleme */}
        <div className="card p-4">
          <h5 className="fw-bold mb-3">Ürün Listesi</h5>

          <div className="table-responsive">
            <table className="table align-middle table-hover">
              <thead className="table-light">
                <tr>
                  <th>Ürün Adı</th>
                  <th>Kategori</th>
                  <th>Fiyat</th>
                  <th>Stok</th>
                  <th>Durum</th>
                  <th>İşlemler</th>
                </tr>
              </thead>

              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td className="fw-medium">{product.name}</td>
                    <td>{product.category}</td>
                    <td>{formatPrice(product.price)}</td>
                    <td>{product.stock}</td>

                    <td>
                      {product.stock === 0 ? (
                        <span className="badge bg-danger">
                          Tükendi
                        </span>
                      ) : product.stock <= 5 ? (
                        <span className="badge bg-warning text-dark">
                          Düşük Stok
                        </span>
                      ) : (
                        <span className="badge bg-success">
                          Stokta
                        </span>
                      )}
                    </td>

                    <td>
                      <button
                        className="btn btn-outline-primary btn-sm me-2"
                        onClick={() => editProduct(product)}
                      >
                        Düzenle
                      </button>

                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => deleteProduct(product.id)}
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                ))}

                {products.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      Henüz ürün eklenmedi.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <footer className="text-center text-muted mt-4">
          NovaStore © 2026
        </footer>

      </main>
    </>
  );
}

export default App;
