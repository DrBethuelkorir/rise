import axios from 'axios';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const phoneNumber = Number(form.phone.trim());
    if (!form.phone.trim() || Number.isNaN(phoneNumber) || phoneNumber <= 0) {
      setError('Please enter a valid phone number using digits only.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await register({ name: form.name.trim(), email: form.email.trim(), phoneNumber, password: form.password });
      navigate('/login');
    } catch (err: unknown) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data as { message?: string })?.message || err.message
        : err instanceof Error
        ? err.message
        : 'Registration failed.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card card">
        <p className="eyebrow">Create account</p>
        <h1>Welcome to Rise</h1>
        <p className="auth-copy">Reserve your next escape with a polished and seamless experience.</p>
        <form onSubmit={handleSubmit}>
          <label>
            Full name
            <input type="text" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </label>
          <label>
            Email
            <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label>
            Phone number
            <input
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          </label>
          <label>
            Confirm password
            <input type="password" value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} required />
          </label>
          {error ? <div className="error-message">{error}</div> : null}
          <button type="submit" className="button-primary" disabled={loading}>{loading ? 'Creating account...' : 'Register'}</button>
        </form>
        <p className="helper-text">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
