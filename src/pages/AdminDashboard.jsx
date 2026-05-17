import { useState, useEffect } from 'react';
import API from '../api/axios';
import '../styles/admin.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  // Product Modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '', description: '', price: '',
    stock: '', imageUrl: '', categoryId: ''
  });

  // Category Modal
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '', description: ''
  });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [productsRes, categoriesRes, ordersRes] = await Promise.all([
        API.get('/api/products?page=0&size=100&sortBy=id&direction=asc'),
        API.get('/api/categories'),
        API.get('/api/admin/orders')
      ]);
      setProducts(productsRes.data.content);
      setCategories(categoriesRes.data);
      setOrders(ordersRes.data.reverse());
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (msg, isError = false) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(''), 3000);
  };

  // ---- Product CRUD ----
  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '', description: '', price: '',
      stock: '', imageUrl: '', categoryId: ''
    });
    setShowProductModal(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl || '',
      categoryId: categories.find(c => c.name === product.categoryName)?.id || ''
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async () => {
    try {
      const payload = {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock),
        categoryId: parseInt(productForm.categoryId)
      };
      if (editingProduct) {
        await API.put(`/api/admin/products/${editingProduct.id}`, payload);
        showMessage('Product updated successfully! ✅');
      } else {
        await API.post('/api/admin/products', payload);
        showMessage('Product added successfully! ✅');
      }
      setShowProductModal(false);
      fetchAll();
    } catch (err) {
      showMessage(err.response?.data?.message || 'Failed to save product', true);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await API.delete(`/api/admin/products/${id}`);
      showMessage('Product deleted successfully!');
      fetchAll();
    } catch (err) {
      showMessage('Failed to delete product', true);
    }
  };

  // ---- Category CRUD ----
  const openAddCategory = () => {
    setEditingCategory(null);
    setCategoryForm({ name: '', description: '' });
    setShowCategoryModal(true);
  };

  const openEditCategory = (category) => {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      description: category.description || ''
    });
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async () => {
    try {
      if (editingCategory) {
        await API.put(
          `/api/admin/categories/${editingCategory.id}`,
          null,
          { params: categoryForm }
        );
        showMessage('Category updated successfully! ✅');
      } else {
        await API.post(
          '/api/admin/categories',
          null,
          { params: categoryForm }
        );
        showMessage('Category added successfully! ✅');
      }
      setShowCategoryModal(false);
      fetchAll();
    } catch (err) {
      showMessage(err.response?.data?.message || 'Failed to save category', true);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await API.delete(`/api/admin/categories/${id}`);
      showMessage('Category deleted successfully!');
      fetchAll();
    } catch (err) {
      showMessage('Failed to delete category', true);
    }
  };

  // ---- Order Status Update ----
  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await API.put(`/api/admin/orders/${orderId}/status`, null, {
        params: { status }
      });
      showMessage('Order status updated! ✅');
      fetchAll();
    } catch (err) {
      showMessage('Failed to update order status', true);
    }
  };

  // Stats
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingOrders = orders.filter(o => o.status === 'PENDING').length;

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="admin-container">
      <h1 className="admin-title">⚙️ Admin Dashboard</h1>
      <p className="admin-subtitle">Manage your ShopNest store</p>

      {/* Message */}
      {message && (
        <div className={`alert ${message.isError ? 'alert-error' : 'alert-success'}`}
          style={{ marginBottom: '20px' }}>
          {message.text}
        </div>
      )}

      {/* Stats */}
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-emoji">📦</div>
          <div className="stat-value">{products.length}</div>
          <div className="stat-label">Products</div>
        </div>
        <div className="stat-card">
          <div className="stat-emoji">🗂️</div>
          <div className="stat-value">{categories.length}</div>
          <div className="stat-label">Categories</div>
        </div>
        <div className="stat-card">
          <div className="stat-emoji">🛍️</div>
          <div className="stat-value">{orders.length}</div>
          <div className="stat-label">Total Orders</div>
        </div>
        <div className="stat-card">
          <div className="stat-emoji">⏳</div>
          <div className="stat-value">{pendingOrders}</div>
          <div className="stat-label">Pending Orders</div>
        </div>
        <div className="stat-card">
          <div className="stat-emoji">💰</div>
          <div className="stat-value">
            ₹{(totalRevenue / 1000).toFixed(0)}K
          </div>
          <div className="stat-label">Total Revenue</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        {['products', 'categories', 'orders'].map(tab => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}>
            {tab === 'products' && '📦 '}
            {tab === 'categories' && '🗂️ '}
            {tab === 'orders' && '🛍️ '}
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div>
          <div className="section-header">
            <h2>📦 Products ({products.length})</h2>
            <button className="add-btn" onClick={openAddProduct}>
              + Add Product
            </button>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id}>
                  <td>#{product.id}</td>
                  <td><strong>{product.name}</strong></td>
                  <td>{product.categoryName}</td>
                  <td>₹{product.price?.toLocaleString('en-IN')}</td>
                  <td>
                    <span style={{
                      color: product.stock > 0 ? '#2e7d32' : '#c62828',
                      fontWeight: '700'
                    }}>
                      {product.stock}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="edit-btn"
                        onClick={() => openEditProduct(product)}>
                        ✏️ Edit
                      </button>
                      <button className="delete-btn"
                        onClick={() => handleDeleteProduct(product.id)}>
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Categories Tab */}
      {activeTab === 'categories' && (
        <div>
          <div className="section-header">
            <h2>🗂️ Categories ({categories.length})</h2>
            <button className="add-btn" onClick={openAddCategory}>
              + Add Category
            </button>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(category => (
                <tr key={category.id}>
                  <td>#{category.id}</td>
                  <td><strong>{category.name}</strong></td>
                  <td>{category.description}</td>
                  <td>
                    <div className="table-actions">
                      <button className="edit-btn"
                        onClick={() => openEditCategory(category)}>
                        ✏️ Edit
                      </button>
                      <button className="delete-btn"
                        onClick={() => handleDeleteCategory(category.id)}>
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div>
          <div className="section-header">
            <h2>🛍️ All Orders ({orders.length})</h2>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id}>
                  <td><strong>#{order.id}</strong></td>
                  <td>
                    {new Date(order.orderDate).toLocaleDateString('en-IN')}
                  </td>
                  <td>{order.orderItems?.length} item(s)</td>
                  <td>
                    <strong>
                      ₹{order.totalAmount?.toLocaleString('en-IN')}
                    </strong>
                  </td>
                  <td>
                    <span className={`badge badge-${order.status}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <select
                      className="status-select"
                      value={order.status}
                      onChange={(e) =>
                        handleUpdateOrderStatus(order.id, e.target.value)
                      }>
                      <option value="PENDING">PENDING</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Modal */}
      {showProductModal && (
        <div className="modal-overlay"
          onClick={(e) => e.target === e.currentTarget &&
            setShowProductModal(false)}>
          <div className="modal">
            <h3>{editingProduct ? '✏️ Edit Product' : '➕ Add Product'}</h3>

            <div className="form-group">
              <label>Product Name</label>
              <input type="text" placeholder="Enter product name"
                value={productForm.name}
                onChange={e => setProductForm({
                  ...productForm, name: e.target.value
                })} />
            </div>

            <div className="form-group">
              <label>Description</label>
              <input type="text" placeholder="Enter description"
                value={productForm.description}
                onChange={e => setProductForm({
                  ...productForm, description: e.target.value
                })} />
            </div>

            <div className="form-group">
              <label>Price (₹)</label>
              <input type="number" placeholder="Enter price"
                value={productForm.price}
                onChange={e => setProductForm({
                  ...productForm, price: e.target.value
                })} />
            </div>

            <div className="form-group">
              <label>Stock</label>
              <input type="number" placeholder="Enter stock quantity"
                value={productForm.stock}
                onChange={e => setProductForm({
                  ...productForm, stock: e.target.value
                })} />
            </div>

            <div className="form-group">
              <label>Image URL</label>
              <input type="text" placeholder="Enter image URL"
                value={productForm.imageUrl}
                onChange={e => setProductForm({
                  ...productForm, imageUrl: e.target.value
                })} />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
                style={{
                  width: '100%', padding: '12px 16px',
                  border: '1.5px solid #ddd', borderRadius: '8px',
                  fontSize: '14px', outline: 'none'
                }}
                value={productForm.categoryId}
                onChange={e => setProductForm({
                  ...productForm, categoryId: e.target.value
                })}>
                <option value="">Select Category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="modal-actions">
              <button className="modal-cancel"
                onClick={() => setShowProductModal(false)}>
                Cancel
              </button>
              <button className="modal-save" onClick={handleSaveProduct}>
                {editingProduct ? 'Update' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCategoryModal && (
        <div className="modal-overlay"
          onClick={(e) => e.target === e.currentTarget &&
            setShowCategoryModal(false)}>
          <div className="modal">
            <h3>
              {editingCategory ? '✏️ Edit Category' : '➕ Add Category'}
            </h3>

            <div className="form-group">
              <label>Category Name</label>
              <input type="text" placeholder="Enter category name"
                value={categoryForm.name}
                onChange={e => setCategoryForm({
                  ...categoryForm, name: e.target.value
                })} />
            </div>

            <div className="form-group">
              <label>Description</label>
              <input type="text" placeholder="Enter description"
                value={categoryForm.description}
                onChange={e => setCategoryForm({
                  ...categoryForm, description: e.target.value
                })} />
            </div>

            <div className="modal-actions">
              <button className="modal-cancel"
                onClick={() => setShowCategoryModal(false)}>
                Cancel
              </button>
              <button className="modal-save" onClick={handleSaveCategory}>
                {editingCategory ? 'Update' : 'Add Category'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;