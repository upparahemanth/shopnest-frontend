import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import '../styles/home.css';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [sortBy, setSortBy] = useState('id');
  const [direction, setDirection] = useState('asc');
  const [addingToCart, setAddingToCart] = useState(null);
  const [message, setMessage] = useState('');

  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const size = 8;

  useEffect(() => {
    fetchProducts();
  }, [page, sortBy, direction, keyword]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let res;
      if (keyword) {
        res = await API.get(`/api/products/search`, {
          params: { keyword, page, size }
        });
      } else {
        res = await API.get(`/api/products`, {
          params: { page, size, sortBy, direction }
        });
      }
      setProducts(res.data.content);
      setTotalPages(res.data.totalPages);
      setTotalElements(res.data.totalElements);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setKeyword(searchInput);
    setPage(0);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setKeyword('');
    setPage(0);
  };

  const handleAddToCart = async (productId) => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }
    setAddingToCart(productId);
    try {
      await API.post(`/api/cart/add`, null, {
        params: { productId, quantity: 1 }
      });
      setMessage('Item added to cart! 🛒');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to add to cart');
      setTimeout(() => setMessage(''), 2000);
    } finally {
      setAddingToCart(null);
    }
  };

  const getProductEmoji = (name) => {
    const n = name.toLowerCase();
    if (n.includes('iphone') || n.includes('samsung') ||
        n.includes('pixel') || n.includes('oneplus') ||
        n.includes('xiaomi') || n.includes('sony')) return '📱';
    if (n.includes('laptop') || n.includes('mac')) return '💻';
    if (n.includes('watch')) return '⌚';
    if (n.includes('tablet') || n.includes('ipad')) return '📲';
    if (n.includes('headphone') || n.includes('earphone')) return '🎧';
    return '🛍️';
  };

  return (
    <div className="home-container">

      {/* Hero Section */}
      <div className="home-hero">
        <h1>🛍️ Welcome to ShopNest</h1>
        <p>Discover amazing products at unbeatable prices</p>
        <button className="hero-btn" onClick={() => document.getElementById('products').scrollIntoView({ behavior: 'smooth' })}>
          Shop Now
        </button>
      </div>

      {/* Toast Message */}
      {message && (
        <div className={`alert ${message.includes('Failed') ? 'alert-error' : 'alert-success'}`}
          style={{ marginBottom: '20px' }}>
          {message}
        </div>
      )}

      {/* Products Section */}
      <div id="products">
        <h2 className="section-title">
          {keyword ? `Search results for "${keyword}"` : 'All Products'}
          {totalElements > 0 && ` (${totalElements})`}
        </h2>

        {/* Search Bar */}
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search products..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit">🔍 Search</button>
          {keyword && (
            <button type="button"
              onClick={handleClearSearch}
              style={{ backgroundColor: '#757575' }}>
              ✕ Clear
            </button>
          )}
        </form>

        {/* Sort Bar */}
        {!keyword && (
          <div className="sort-bar">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(0); }}>
              <option value="id">Default</option>
              <option value="price">Price</option>
              <option value="name">Name</option>
            </select>
            <select value={direction} onChange={(e) => { setDirection(e.target.value); setPage(0); }}>
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="loading">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="no-products">
            No products found {keyword && `for "${keyword}"`}
          </div>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <div key={product.id} className="product-card">
                <div className="product-image"
                  onClick={() => navigate(`/products/${product.id}`)}>
                  {getProductEmoji(product.name)}
                </div>
                <div className="product-info">
                  <div className="product-category">{product.categoryName}</div>
                  <div className="product-name"
                    onClick={() => navigate(`/products/${product.id}`)}>
                    {product.name}
                  </div>
                  <div className="product-price">
                    ₹{product.price?.toLocaleString('en-IN')}
                  </div>
                  <div className={`product-stock ${product.stock === 0 ? 'out' : ''}`}>
                    {product.stock > 0 ? `✅ ${product.stock} in stock` : '❌ Out of stock'}
                  </div>
                  <button
                    className="add-to-cart-btn"
                    disabled={product.stock === 0 || addingToCart === product.id}
                    onClick={() => handleAddToCart(product.id)}>
                    {addingToCart === product.id ? 'Adding...' : '🛒 Add to Cart'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <>
            <div className="pagination">
              <button
                onClick={() => setPage(0)}
                disabled={page === 0}>
                «
              </button>
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 0}>
                ‹ Prev
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i)}
                  className={page === i ? 'active' : ''}>
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages - 1}>
                Next ›
              </button>
              <button
                onClick={() => setPage(totalPages - 1)}
                disabled={page === totalPages - 1}>
                »
              </button>
            </div>
            <div className="pagination-info">
              Page {page + 1} of {totalPages} — {totalElements} products total
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Home;