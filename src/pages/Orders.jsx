import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import '../styles/orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await API.get('/api/orders/my-orders');
      // Show latest orders first
      setOrders(res.data.reverse());
    } catch (err) {
      console.error('Error fetching orders:', err);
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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusClass = (status) => `status-${status}`;

  if (loading) return <div className="loading">Loading orders...</div>;

  return (
    <div className="orders-container">
      <h1 className="orders-title">📦 My Orders</h1>

      {orders.length === 0 ? (
        <div className="orders-empty">
          <div style={{ fontSize: '80px', marginBottom: '16px' }}>📦</div>
          <h2>No orders yet!</h2>
          <p>Start shopping to see your orders here</p>
          <button onClick={() => navigate('/')}>
            Start Shopping
          </button>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order.id}
            className={`order-card ${order.status}`}>

            {/* Order Header */}
            <div className="order-header">
              <div>
                <div className="order-id">Order #{order.id}</div>
                <div className="order-date">
                  📅 {formatDate(order.orderDate)}
                </div>
              </div>
              <span className={`order-status ${getStatusClass(order.status)}`}>
                {order.status === 'PENDING' && '⏳ '}
                {order.status === 'CONFIRMED' && '✅ '}
                {order.status === 'SHIPPED' && '🚚 '}
                {order.status === 'DELIVERED' && '🎉 '}
                {order.status === 'CANCELLED' && '❌ '}
                {order.status}
              </span>
            </div>

            {/* Order Items */}
            <div className="order-items">
              {order.orderItems?.map((item, index) => (
                <div key={index} className="order-item-row">
                  <span className="order-item-emoji">
                    {getProductEmoji(item.productName)}
                  </span>
                  <span className="order-item-name">
                    {item.productName}
                  </span>
                  <span className="order-item-qty">
                    Qty: {item.quantity}
                  </span>
                  <span className="order-item-price">
                    ₹{(item.price * item.quantity)?.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* Order Footer */}
            <div className="order-footer">
              <div className="order-items-count">
                {order.orderItems?.length} item(s)
              </div>
              <div className="order-total">
                Total: <span>
                  ₹{order.totalAmount?.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Orders;