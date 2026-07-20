import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (!window.confirm('Logout from admin dashboard?')) {
      return;
    }

    logout();
    navigate('/login');
  };

  const sidebarStyle = {
    backgroundColor: '#1A2A3A',
    color: '#F5F3F0',
    minHeight: '100vh',
    width: '260px',
    padding: '32px 20px',
    boxSizing: 'border-box' as const,
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'space-between' as const,
  };

  const mainStyle = {
    backgroundColor: '#F5F3F0',
    minHeight: '100vh',
    width: '100%',
    padding: '28px',
    boxSizing: 'border-box' as const,
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <aside style={sidebarStyle}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '12px', backgroundColor: '#C9A84C', display: 'grid', placeItems: 'center', color: '#1A2A3A', fontWeight: 700 }}>
              R
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '14px', letterSpacing: '1px', textTransform: 'uppercase', color: '#C9A84C' }}>Rise Hotel</p>
              <h2 style={{ margin: '6px 0 0', fontSize: '20px' }}>Admin</h2>
            </div>
          </div>
          <nav style={{ display: 'grid', gap: '12px' }}>
            <NavLink to="/admin" end style={({ isActive }) => ({ display: 'block', padding: '12px 16px', borderRadius: '10px', color: isActive ? '#1A2A3A' : '#F5F3F0', backgroundColor: isActive ? '#C9A84C' : 'transparent', textDecoration: 'none' })}>Dashboard</NavLink>
            <NavLink to="/admin/rooms" style={({ isActive }) => ({ display: 'block', padding: '12px 16px', borderRadius: '10px', color: isActive ? '#1A2A3A' : '#F5F3F0', backgroundColor: isActive ? '#C9A84C' : 'transparent', textDecoration: 'none' })}>Manage Rooms</NavLink>
            <NavLink to="/admin/bookings" style={({ isActive }) => ({ display: 'block', padding: '12px 16px', borderRadius: '10px', color: isActive ? '#1A2A3A' : '#F5F3F0', backgroundColor: isActive ? '#C9A84C' : 'transparent', textDecoration: 'none' })}>Manage Bookings</NavLink>
            <NavLink to="/admin/users" style={({ isActive }) => ({ display: 'block', padding: '12px 16px', borderRadius: '10px', color: isActive ? '#1A2A3A' : '#F5F3F0', backgroundColor: isActive ? '#C9A84C' : 'transparent', textDecoration: 'none' })}>Manage Users</NavLink>
          </nav>
        </div>
        <button type="button" onClick={handleLogout} style={{ width: '100%', padding: '12px 16px', backgroundColor: '#C9A84C', color: '#1A2A3A', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 700 }}>Logout</button>
      </aside>
      <main style={mainStyle}>
        <header style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ margin: 0, color: '#6B6B6B', textTransform: 'uppercase', letterSpacing: '1px' }}>Admin Dashboard</p>
            <h1 style={{ margin: '8px 0 0', fontSize: '32px' }}>Control center</h1>
          </div>
        </header>
        <section>
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default AdminLayout;
