import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/navbar.css';

const Navbar = () => {
  const { user, logout, isLoggedIn, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        Shop<span>Nest</span>
      </Link>

      <ul className="navbar-links">
        <li><Link to="/">Home</Link></li>

        {isLoggedIn() && (
          <>
            <li><Link to="/cart">🛒 Cart</Link></li>
            <li><Link to="/orders">My Orders</Link></li>
          </>
        )}

        {isAdmin() && (
          <li><Link to="/admin">Admin</Link></li>
        )}

        {isLoggedIn() ? (
          <>
            <li className="navbar-user">👤 {user?.email}</li>
            <li>
              <button className="navbar-btn" onClick={handleLogout}>
                Logout
              </button>
            </li>
          </>
        ) : (
          <>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Register</Link></li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;