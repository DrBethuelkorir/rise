import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const navigate = useNavigate();
  const { isAuthenticated, role, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const normalizedRole = role?.trim().toUpperCase();
  const isAdmin = normalizedRole ? (normalizedRole.startsWith('ROLE_') ? normalizedRole.replace(/^ROLE_/, '') : normalizedRole) === 'ADMIN' : false;

  const handleLogout = () => {
    if (!window.confirm('Are you sure you want to log out?')) {
      return;
    }

    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMobileOpen(false);

  return (
    <nav className="top-nav">
      <NavLink to="/" className="brand" onClick={closeMenu}>
        <span className="brand-mark">✦</span>
        Rise Hotel
      </NavLink>
      <button type="button" className="mobile-toggle" onClick={() => setMobileOpen((open) => !open)} aria-label="Toggle navigation">
        ☰
      </button>
      <ul className={`nav-links ${mobileOpen ? 'open' : ''}`}>
        <li><NavLink to="/" onClick={closeMenu}>Home</NavLink></li>
        <li><NavLink to="/rooms" onClick={closeMenu}>Rooms</NavLink></li>
        {isAuthenticated && !isAdmin && <li><NavLink to="/my-bookings" onClick={closeMenu}>My Bookings</NavLink></li>}
        {isAuthenticated && !isAdmin && <li><NavLink to="/profile" onClick={closeMenu}>Profile</NavLink></li>}
        {isAdmin && <li><NavLink to="/admin" onClick={closeMenu}>Admin Dashboard</NavLink></li>}
        {isAdmin && <li><NavLink to="/admin/rooms" onClick={closeMenu}>Manage Rooms</NavLink></li>}
        {isAdmin && <li><NavLink to="/admin/bookings" onClick={closeMenu}>Manage Bookings</NavLink></li>}
        {isAdmin && <li><NavLink to="/admin/users" onClick={closeMenu}>Manage Users</NavLink></li>}
        {!isAuthenticated && <li><NavLink to="/login" onClick={closeMenu}>Login</NavLink></li>}
        {!isAuthenticated && <li><NavLink to="/register" onClick={closeMenu}>Register</NavLink></li>}
        {isAuthenticated && <li><button type="button" className="link-button" onClick={handleLogout}>Logout</button></li>}
      </ul>
    </nav>
  );
};

export default Navbar;