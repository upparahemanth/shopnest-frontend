import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import '../styles/cart.css';

const Cart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await API.get('/api/cart');
      setCart(res.data);
    } catch (err) {
      console.error('Error fetching cart:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQty = async (cartItemId, newQty) => {
    if (newQty < 1) return;
    try {
      await API.put(`/api/cart/update/${cartItemId}`, null, {
        params: { quantity: newQty }
      });
      fetchCart();
    } catch (err) {
      showMessage(err.response?.data?.message || 'Failed to update quantity', true);
    }
  };

  const handleRemove = async (cartItemId) => {
    try {
      await API.delete(`/api/cart/remove/${cartItemId}`);
      fetchCart();
      showMessage('Item removed from cart');
    } catch (err) {
      showMessage('Failed to remove item', true);
    }
  };

  const handleClearCart = async () => {
    if (!window.confirm('Clear all items from cart?')) return;
    try {
      await API.delete('/api/cart/clear');
      fetchCart();
      showMessage('Cart cleared');
    } catch (err) {
      showMessage('Failed to clear cart', true);
    }
  };

const handlePlaceOrder = async () => {
  setOrdering(true);
  try {
    const res = await API.post('/api/orders/place', { addressId: 1 });
    const order = res.data;
    // Navigate to payment page with order details
    navigate('/payment', {
      state: {
        orderId: order.id,
        totalAmount: order.totalAmount,
        orderItems: order.orderItems
      }
    });
  } catch (err) {
    showMessage(
      err.response?.data?.message || 'Failed to place order', true);
  } finally {
    setOrdering(false);
  }
};

  const showMessage = (msg, isError = false) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(''), 3000);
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

  const getTotalAmount = () => {
    if (!cart?.cartItems) return 0;
    return cart.cartItems.reduce((total, item) =>
      total + (item.product?.price * item.quantity), 0);
  };

  const getTotalItems = () => {
    if (!cart?.cartItems) return 0;
    return cart.cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  if (loading) return <div className="loading">Loading cart...</div>;

  return (
    <div className="cart-container">
      <h1 className="cart-title">🛒 My Cart</h1>

      {message && (
        <div className={`alert ${message.isError ? 'alert-error' : 'alert-success'}`}
          style={{ marginBottom: '16px' }}>
          {message.text}
        </div>
      )}

      {!cart?.cartItems || cart.cartItems.length === 0 ? (
        <div className="cart-empty">
          <div style={{ fontSize: '80px', marginBottom: '16px' }}>🛒</div>
          <h2>Your cart is empty!</h2>
          <p>Add some products to get started</p>
          <button onClick={() => navigate('/')}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <>
          {/* Cart Items */}
          {cart.cartItems.map((item) => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-emoji">
                {getProductEmoji(item.product?.name)}
              </div>

              <div className="cart-item-info">
                <div className="cart-item-name">{item.product?.name}</div>
                <div className="cart-item-category">
                  {item.product?.categoryName}
                </div>
                <div className="cart-item-price">
                  ₹{item.product?.price?.toLocaleString('en-IN')}
                </div>
              </div>

              {/* Quantity Controls */}
              <div className="cart-item-controls">
                <button className="qty-btn"
                  onClick={() => handleUpdateQty(item.id, item.quantity - 1)}>
                  −
                </button>
                <span className="qty-value">{item.quantity}</span>
                <button className="qty-btn"
                  onClick={() => handleUpdateQty(item.id, item.quantity + 1)}>
                  +
                </button>
              </div>

              {/* Item Total */}
              <div style={{ minWidth: '100px', textAlign: 'right' }}>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#333' }}>
                  ₹{(item.product?.price * item.quantity)?.toLocaleString('en-IN')}
                </div>
                <button className="remove-btn"
                  onClick={() => handleRemove(item.id)}
                  style={{ marginTop: '8px' }}>
                  🗑️ Remove
                </button>
              </div>
            </div>
          ))}

          {/* Cart Summary */}
          <div className="cart-summary">
            <h3>Order Summary</h3>

            <div className="summary-row">
              <span>Total Items</span>
              <span>{getTotalItems()}</span>
            </div>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{getTotalAmount().toLocaleString('en-IN')}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span style={{ color: '#4caf50' }}>FREE</span>
            </div>

            <div className="summary-total">
              <span>Total</span>
              <span>₹{getTotalAmount().toLocaleString('en-IN')}</span>
            </div>

            <button
              className="checkout-btn"
              onClick={handlePlaceOrder}
              disabled={ordering}>
              {ordering ? 'Placing Order...' : '✅ Place Order'}
            </button>

            <button className="clear-btn" onClick={handleClearCart}>
              🗑️ Clear Cart
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;