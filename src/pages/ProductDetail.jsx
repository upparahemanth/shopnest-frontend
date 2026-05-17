import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import '../styles/productDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/api/products/${id}`);
      setProduct(res.data);
    } catch (err) {
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  const getProductEmoji = (name) => {
    const n = name?.toLowerCase();
    if (n?.includes('iphone') || n?.includes('samsung') ||
        n?.includes('pixel') || n?.includes('oneplus') ||
        n?.includes('xiaomi') || n?.includes('sony')) return '📱';
    if (n?.includes('laptop') || n?.includes('mac')) return '💻';
    if (n?.includes('watch')) return '⌚';
    if (n?.includes('tablet') || n?.includes('ipad')) return '📲';
    if (n?.includes('headphone') || n?.includes('earphone')) return '🎧';
    return '🛍️';
  };

  const handleAddToCart = async () => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await API.post('/api/cart/add', null, {
        params: { productId: product.id, quantity }
      });
      showMessage('Added to cart successfully! 🛒');
    } catch (err) {
      showMessage(err.response?.data?.message || 'Failed to add to cart', true);
    } finally {
      setAdding(false);
    }
  };

  const showMessage = (msg, isError = false) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(''), 3000);
  };

  if (loading) return <div className="loading">Loading product...</div>;

  if (!product) return (
    <div className="product-detail-container">
      <div style={{ textAlign: 'center', padding: '60px', color: '#888' }}>
        <h2>Product not found!</h2>
        <button className="back-btn" onClick={() => navigate('/')}>
          ← Go Back
        </button>
      </div>
    </div>
  );

  return (
    <div className="product-detail-container">

      {/* Back Button */}
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      {/* Message */}
      {message && (
        <div className={`alert ${message.isError ? 'alert-error' : 'alert-success'}`}
          style={{ marginBottom: '20px' }}>
          {message.text}
        </div>
      )}

      {/* Product Card */}
      <div className="product-detail-card">

        {/* Product Image */}
        <div className="product-detail-image">
          {getProductEmoji(product.name)}
        </div>

        {/* Product Info */}
        <div className="product-detail-info">
          <span className="product-detail-category">
            {product.categoryName}
          </span>

          <h1 className="product-detail-name">{product.name}</h1>

          <p className="product-detail-description">
            {product.description}
          </p>

          <div className="product-detail-price">
            ₹{product.price?.toLocaleString('en-IN')}
          </div>

          <div className={`product-detail-stock ${product.stock > 0 ? 'in-stock' : 'out-stock'}`}>
            {product.stock > 0
              ? `✅ In Stock (${product.stock} available)`
              : '❌ Out of Stock'}
          </div>

          {/* Quantity Selector */}
          {product.stock > 0 && (
            <div className="quantity-selector">
              <label>Quantity:</label>
              <div className="quantity-controls">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  disabled={quantity <= 1}>
                  −
                </button>
                <span>{quantity}</span>
                <button
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}>
                  +
                </button>
              </div>
            </div>
          )}

          {/* Buttons */}
          <button
            className="detail-add-btn"
            onClick={handleAddToCart}
            disabled={product.stock === 0 || adding}>
            {adding ? 'Adding...' : '🛒 Add to Cart'}
          </button>

          <button
            className="detail-cart-btn"
            onClick={() => navigate('/cart')}>
            View Cart
          </button>
        </div>
      </div>

      {/* Product Specs */}
      <div className="product-specs">
        <h3>📋 Product Details</h3>
        <div className="specs-grid">
          <div className="spec-item">
            <div className="spec-label">Product Name</div>
            <div className="spec-value">{product.name}</div>
          </div>
          <div className="spec-item">
            <div className="spec-label">Category</div>
            <div className="spec-value">{product.categoryName}</div>
          </div>
          <div className="spec-item">
            <div className="spec-label">Price</div>
            <div className="spec-value">
              ₹{product.price?.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="spec-item">
            <div className="spec-label">Availability</div>
            <div className="spec-value">
              {product.stock > 0 ? `${product.stock} units` : 'Out of Stock'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;