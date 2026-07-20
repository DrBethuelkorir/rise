import { useEffect, useState } from 'react';
import ApiService from '../../service/ApiService';
import type { Room } from '../../types';

const AdminRoomsPage = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomType, setRoomType] = useState('');
  const [roomPrice, setRoomPrice] = useState('');
  const [roomDescription, setRoomDescription] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [editingRoomId, setEditingRoomId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const loadRooms = async () => {
    try {
      const data = await ApiService.getAllRooms();
      setRooms(Array.isArray(data) ? data : data?.content || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRooms();
  }, []);

  const resetForm = () => {
    setRoomType('');
    setRoomPrice('');
    setRoomDescription('');
    setPhotoFile(null);
    setPhotoPreview('');
    setEditingRoomId(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const payload = new FormData();
    payload.append('roomType', roomType);
    payload.append('roomPrice', roomPrice);
    payload.append('roomDescription', roomDescription);
    if (photoFile) {
      payload.append('photo', photoFile);
    }

    if (editingRoomId) {
      await ApiService.updateRoom(editingRoomId, payload);
    } else {
      if (!photoFile) {
        return;
      }
      await ApiService.addRoom(payload);
    }

    resetForm();
    await loadRooms();
  };

  const loadRoom = async (roomId: number) => {
    const room = await ApiService.getRoomById(roomId);
    setEditingRoomId(roomId);
    setRoomType(room.roomType || '');
    setRoomPrice(room.roomPrice ? String(room.roomPrice) : '');
    setRoomDescription(room.roomDescription || '');
    setPhotoPreview(room.photo || room.photoUrl || room.images?.[0] || '');
    setPhotoFile(null);
  };

  const handleDelete = async (roomId?: number) => {
    if (!roomId || !window.confirm('Are you sure you want to delete this room? This action cannot be undone.')) {
      return;
    }
    await ApiService.deleteRoom(roomId);
    await loadRooms();
  };

  if (loading) {
    return <div className="page-state">Loading rooms…</div>;
  }

  return (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0 }}>Manage rooms</h1>
          <p style={{ margin: '8px 0 0', color: '#6B6B6B' }}>Create and update room inventory with images and pricing.</p>
        </div>
        <button type="button" onClick={resetForm} style={{ backgroundColor: '#C9A84C', color: '#1A2A3A', border: 'none', borderRadius: '12px', padding: '12px 18px', cursor: 'pointer' }}>
          {editingRoomId ? 'Cancel edit' : 'Add room'}
        </button>
      </div>

      <section style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '24px', boxShadow: '0 18px 40px rgba(26, 42, 58, 0.08)' }}>
        <h2 style={{ marginTop: 0 }}>{editingRoomId ? 'Edit room' : 'Add new room'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '18px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
            <label style={{ display: 'grid', gap: '8px' }}>
              Room type
              <input value={roomType} onChange={(event) => setRoomType(event.target.value)} required />
            </label>
            <label style={{ display: 'grid', gap: '8px' }}>
              Price
              <input type="number" value={roomPrice} onChange={(event) => setRoomPrice(event.target.value)} required />
            </label>
          </div>
          <label style={{ display: 'grid', gap: '8px' }}>
            Description
            <textarea rows={4} value={roomDescription} onChange={(event) => setRoomDescription(event.target.value)} required />
          </label>
          <label style={{ display: 'grid', gap: '8px' }}>
            Photo
            <input type="file" accept="image/*" onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setPhotoFile(file);
              if (file) {
                setPhotoPreview(URL.createObjectURL(file));
              }
            }} />
          </label>
          {photoPreview ? <img src={photoPreview} alt="Preview" style={{ width: '100%', maxHeight: '240px', objectFit: 'cover', borderRadius: '14px' }} /> : null}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" style={{ backgroundColor: '#1A2A3A', color: '#FFFFFF', border: 'none', borderRadius: '12px', padding: '12px 18px', cursor: 'pointer' }}>
              {editingRoomId ? 'Update room' : 'Save room'}
            </button>
            {editingRoomId ? (
              <button type="button" onClick={resetForm} style={{ backgroundColor: '#F2F2F2', border: '1px solid #D8D8D8', borderRadius: '12px', padding: '12px 18px', cursor: 'pointer' }}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '24px', boxShadow: '0 18px 40px rgba(26, 42, 58, 0.08)' }}>
        <h2 style={{ marginTop: 0 }}>Room inventory</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ color: '#4C5E7D' }}>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>ID</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Image</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Room Type</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Price</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Description</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room, index) => (
                <tr key={room.id || room.roomId} style={{ backgroundColor: index % 2 === 0 ? '#F9F8F6' : '#FFFFFF' }}>
                  <td style={{ padding: '14px 16px' }}>{room.id || room.roomId}</td>
                  <td style={{ padding: '14px 16px' }}><img src={room.photo || room.photoUrl || room.images?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=150&q=80'} alt={room.roomType} style={{ width: '120px', height: '80px', objectFit: 'cover', borderRadius: '12px' }} /></td>
                  <td style={{ padding: '14px 16px' }}>{room.roomType}</td>
                  <td style={{ padding: '14px 16px' }}>${room.roomPrice}</td>
                  <td style={{ padding: '14px 16px' }}>{room.roomDescription?.slice(0, 90)}{room.roomDescription && room.roomDescription.length > 90 ? '...' : ''}</td>
                  <td style={{ padding: '14px 16px', display: 'flex', gap: '10px' }}>
                    <button type="button" onClick={() => void loadRoom(Number(room.id || room.roomId || 0))} style={{ backgroundColor: '#C9A84C', border: 'none', borderRadius: '10px', padding: '10px 14px', cursor: 'pointer' }}>Edit</button>
                    <button type="button" onClick={() => void handleDelete(Number(room.id || room.roomId))} style={{ backgroundColor: '#F8D7DA', border: 'none', borderRadius: '10px', padding: '10px 14px', cursor: 'pointer', color: '#9D1F25' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminRoomsPage;
