  import { useEffect, useState } from 'react';
  import ApiService from '../../service/ApiService';
  import type { Booking, User } from '../../types';

  const AdminUsersPage = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [selectedBookings, setSelectedBookings] = useState<Booking[]>([]);

    const loadUsers = async () => {
      const data = await ApiService.getAllUsers();
      setUsers(Array.isArray(data) ? data : data?.content || []);
    };

    useEffect(() => {
      void loadUsers();
    }, []);

    const handleDelete = async (userId?: number) => {
      if (!userId || !window.confirm('Delete this user? This action cannot be undone.')) {
        return;
      }
      await ApiService.deleteUser(userId);
      if (selectedUser?.id === userId) {
        setSelectedUser(null);
        setSelectedBookings([]);
      }
      await loadUsers();
    };

    const viewUser = async (user: User) => {
      setSelectedUser(user);
      if (!user.id) {
        setSelectedBookings([]);
        return;
      }
      const data = await ApiService.getUserBookings(user.id);
      setSelectedBookings(Array.isArray(data) ? data : data?.content || []);
    };

    return (
      <div style={{ display: 'grid', gap: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0 }}>Manage users</h1>
            <p style={{ margin: '8px 0 0', color: '#6B6B6B' }}>Review users and access booking history from the system.</p>
          </div>
        </div>

        <section style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '24px', boxShadow: '0 18px 40px rgba(26, 42, 58, 0.08)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ color: '#4C5E7D' }}>
                  <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>ID</th>
                  <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Name</th>
                  <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Email</th>
                  <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Phone</th>
                  <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Role</th>
                  <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => (
                  <tr key={user.id} style={{ backgroundColor: index % 2 === 0 ? '#F9F8F6' : '#FFFFFF' }}>
                    <td style={{ padding: '14px 16px' }}>{user.id}</td>
                    <td style={{ padding: '14px 16px' }}>{user.name}</td>
                    <td style={{ padding: '14px 16px' }}>{user.email}</td>
                    <td style={{ padding: '14px 16px' }}>{user.phone || '—'}</td>
                    <td style={{ padding: '14px 16px' }}>{user.role}</td>
                    <td style={{ padding: '14px 16px', display: 'flex', gap: '10px' }}>
                      <button type="button" onClick={() => void viewUser(user)} style={{ backgroundColor: '#F2F2F2', border: '1px solid #D8D8D8', borderRadius: '10px', padding: '10px 14px', cursor: 'pointer' }}>View</button>
                      <button type="button" onClick={() => void handleDelete(user.id)} style={{ backgroundColor: '#F8D7DA', border: 'none', borderRadius: '10px', padding: '10px 14px', cursor: 'pointer', color: '#9D1F25' }}>Delete</button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '20px', textAlign: 'center', color: '#6B6B6B' }}>No users found.</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        {selectedUser ? (
          <section style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '24px', boxShadow: '0 18px 40px rgba(26, 42, 58, 0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0 }}>User details</h2>
                <p style={{ margin: '8px 0 0', color: '#6B6B6B' }}>Viewing booking history for {selectedUser.name}</p>
              </div>
              <button type="button" onClick={() => { setSelectedUser(null); setSelectedBookings([]); }} style={{ backgroundColor: '#F2F2F2', border: '1px solid #D8D8D8', borderRadius: '12px', padding: '10px 14px', cursor: 'pointer' }}>Close</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '18px', marginTop: '24px' }}>
              <div>
                <p style={{ margin: 0, color: '#6B6B6B' }}>Email</p>
                <p style={{ margin: '8px 0 0', fontWeight: 700 }}>{selectedUser.email}</p>
              </div>
              <div>
                <p style={{ margin: 0, color: '#6B6B6B' }}>Phone</p>
                <p style={{ margin: '8px 0 0', fontWeight: 700 }}>{selectedUser.phone || '—'}</p>
              </div>
              <div>
                <p style={{ margin: 0, color: '#6B6B6B' }}>Role</p>
                <p style={{ margin: '8px 0 0', fontWeight: 700 }}>{selectedUser.role}</p>
              </div>
            </div>

            <div style={{ marginTop: '24px' }}>
              <h3 style={{ margin: 0, marginBottom: '16px' }}>Booking history</h3>
              {selectedBookings.length === 0 ? (
                <p style={{ color: '#6B6B6B' }}>No booking history available for this user.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ color: '#4C5E7D' }}>
                        <th style={{ padding: '12px 16px', borderBottom: '1px solid #E6E6E6' }}>Booking ID</th>
                        <th style={{ padding: '12px 16px', borderBottom: '1px solid #E6E6E6' }}>Room</th>
                        <th style={{ padding: '12px 16px', borderBottom: '1px solid #E6E6E6' }}>Check-In</th>
                        <th style={{ padding: '12px 16px', borderBottom: '1px solid #E6E6E6' }}>Check-Out</th>
                        <th style={{ padding: '12px 16px', borderBottom: '1px solid #E6E6E6' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedBookings.map((booking) => (
                        <tr key={booking.id || booking.bookingId} style={{ backgroundColor: '#F9F8F6' }}>
                          <td style={{ padding: '12px 16px' }}>{booking.id || booking.bookingId}</td>
                          <td style={{ padding: '12px 16px' }}>{booking.roomName || booking.room?.roomType || '—'}</td>
                          <td style={{ padding: '12px 16px' }}>{booking.checkInDate || '—'}</td>
                          <td style={{ padding: '12px 16px' }}>{booking.checkOutDate || '—'}</td>
                          <td style={{ padding: '12px 16px' }}>${booking.totalPrice || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        ) : null}
      </div>
    );
  };

  export default AdminUsersPage;
