import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { User } from '../../types';

const ProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState<User>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        await refreshUser();
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [refreshUser]);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name, email: user.email, phone: user.phone });
    }
  }, [user]);

  if (loading) {
    return <div className="page-state">Loading your profile…</div>;
  }

  return (
    <div className="card">
      <h1>Your profile</h1>
      <p>Keep your contact information up to date.</p>
      <form>
        <label>
          Name
          <input value={form.name || ''} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </label>
        <label>
          Email
          <input type="email" value={form.email || ''} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </label>
        <label>
          Phone
          <input value={form.phone || ''} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
        </label>
        <button type="button">Save changes</button>
      </form>
    </div>
  );
};

export default ProfilePage;
