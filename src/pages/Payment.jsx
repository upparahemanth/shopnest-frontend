import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import '../styles/payment.css';

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId, totalAmount, orderItems } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentId, setPaymentId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) {
      navigate('/cart');
    }
  }, [orderId]);

  const handlePayment = async () => {
    setLoading(true);
    setError('');
    try {
      // Step 1 - Initiate payment from backend
      const res = await API.post(`/api/payments/initiate/${orderId}`);
      const { razorpayOrderId, amount, keyId } = res.data;

      // Step 2 - Open Razorpay checkout
      const options = {
        key: keyId,
        amount: amount * 100,
        currency: 'INR',
        name: 'ShopNest',
        description: `Order #${orderId}`,
        order_id: razorpayOrderId,

        handler: async (response) => {
          try {
            // Step 3 - Verify payment on backend
            await API.post('/api/payments/verify', null, {
              params: {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature
              }
            });
            setPaymentId(response.razorpay_payment_id);
            setPaymentSuccess(true);
          } catch (err) {
            setError('Payment verification failed! Please contact support.');
          }
        },

        prefill: {
          name: 'ShopNest Customer',
          email: localStorage.getItem('user')
            ? JSON.parse(localStorage.getItem('user')).email
            : '',
          contact: '9999999999'
        },

        notes: {
          order_id: orderId
        },

        theme: { color: '#1976d2' },

        modal: {
          ondismiss: () => {
            setLoading(false);
            setError('Payment cancelled. Please try again.');
          }
        }
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', (response) => {
        setError(`Payment failed: ${response.error.description}`);
        setLoading(false);
      });

      razorpay.open();

    } catch (err) {
      setError(err.response?.data?.message || 'Payment initiation failed!');
      setLoading(false);
    }
  };

  // ✅ Payment Success Screen
  if (paymentSuccess) {
    return (
      <div className="payment-container">
        <div className="payment-card">
          <div className="payment-success">
            <div className="success-icon">🎉</div>
            <h2>Payment Successful!</h2>
            <p>Your order <strong>#{orderId}</strong> has been confirmed.</p>
            <p style={{ fontSize: '13px', color: '#aaa', marginBottom: '8px' }}>
              Payment ID: <strong>{paymentId}</strong>
            </p>
            <p style={{ fontSize: '13px', color: '#aaa', marginBottom: '24px' }}>
              Total Paid: <strong>
                ₹{totalAmount?.toLocaleString('en-IN')}
              </strong>
            </p>
            <button onClick={() => navigate('/orders')}>
              📦 View My Orders
            </button>
            <button
              onClick={() => navigate('/')}
              style={{
                marginTop: '12px',
                padding: '10px 24px',
                background: 'white',
                color: '#1976d2',
                border: '2px solid #1976d2',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px'
              }}>
              🛍️ Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-container">
      <div className="payment-card">
        <h2 className="payment-title">💳 Complete Payment</h2>
        <p className="payment-subtitle">
          Secure payment powered by Razorpay
        </p>

        {/* Error Message */}
        {error && (
          <div className="alert alert-error" style={{ marginBottom: '16px' }}>
            {error}
          </div>
        )}

        {/* Order Summary */}
        <div className="payment-summary">
          <h3>Order Summary — #{orderId}</h3>

          {orderItems?.map((item, index) => (
            <div key={index} className="payment-row">
              <span>{item.productName} × {item.quantity}</span>
              <span>
                ₹{(item.price * item.quantity)?.toLocaleString('en-IN')}
              </span>
            </div>
          ))}

          <div className="payment-row">
            <span>Shipping</span>
            <span style={{ color: '#4caf50', fontWeight: '600' }}>
              FREE 🚚
            </span>
          </div>

          <div className="payment-total">
            <span>Total</span>
            <span>₹{totalAmount?.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* ✅ Updated Test Mode Info */}
        <div style={{
          background: '#fff8e1',
          border: '1px solid #ffe082',
          borderRadius: '8px',
          padding: '14px 16px',
          marginBottom: '20px',
          fontSize: '13px',
          color: '#f57f17',
          lineHeight: '1.8'
        }}>
          <strong>🧪 Test Mode — Use these credentials:</strong>
          <br />
          💳 Visa: <strong>4208 5209 4120 7387</strong>
          <br />
          💳 Mastercard: <strong>5267 3181 8797 5449</strong>
          <br />
          📅 Expiry: <strong>12/26</strong> &nbsp;
          🔒 CVV: <strong>123</strong> &nbsp;
          📱 OTP: <strong>1234</strong>
        </div>

        {/* Pay Button */}
        <button
          className="pay-btn"
          onClick={handlePayment}
          disabled={loading}>
          {loading
            ? '⏳ Opening Payment...'
            : `💳 Pay ₹${totalAmount?.toLocaleString('en-IN')}`}
        </button>

        <button
          className="back-to-cart"
          onClick={() => navigate('/cart')}>
          ← Back to Cart
        </button>

        <div className="secure-badge">
          🔒 100% Secure Payment · SSL Encrypted · Powered by Razorpay
        </div>
      </div>
    </div>
  );
};

export default Payment;