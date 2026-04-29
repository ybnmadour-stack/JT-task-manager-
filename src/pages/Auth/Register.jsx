import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, saveSession } from '../../services/api';

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.username.trim() || !form.email.trim() || !form.password.trim()) {
      setError('Please fill in username, email, and password.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    try {
      setLoading(true);
      const data = await api.register(form);
      saveSession(data);
      setSuccess('Account created. Taking you to your dashboard.');
      setTimeout(() => navigate('/list'), 500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page auth-page">
      <section className="TASKS-TO-DO auth-card">
        <h1>Create Account</h1>
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        <form className="task-form stacked-form" onSubmit={handleSubmit}>
          <label>Username</label>
          <input name="username" type="text" placeholder="Your username" value={form.username} onChange={handleChange} />

          <label>Email</label>
          <input name="email" type="email" placeholder="Your email" value={form.email} onChange={handleChange} />

          <label>Password</label>
          <input name="password" type="password" placeholder="Create a password" value={form.password} onChange={handleChange} />

          <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Register'}</button>
        </form>

        <p>Already have an account? <Link to="/login">Login</Link></p>
      </section>
    </main>
  );
}

export default Register;
