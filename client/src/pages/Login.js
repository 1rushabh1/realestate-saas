import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Auth.css';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Demo accounts
  const demoLogin = async (role) => {
    const demos = {
      admin: { email: 'admin@demo.com', password: 'demo123' },
      agent: { email: 'agent@demo.com', password: 'demo123' }
    };
    setForm(demos[role]);
    setLoading(true);
    try {
      await login(demos[role].email, demos[role].password);
      toast.success(`Logged in as ${role}!`);
      navigate('/dashboard');
    } catch {
      toast.error('Demo account not set up. Please register first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-logo">🏠</div>
          <h1>PropEstate</h1>
          <p>Your complete real estate management platform. List properties, capture leads, and close deals faster.</p>
        </div>
        <div className="auth-features">
          {['🏘️ Property Listings with Maps', '🎯 Lead Capture & CRM Pipeline', '📊 Kanban Deal Tracking', '📄 Document Vault', '⏰ Automated Reminders'].map(f => (
            <div key={f} className="auth-feature">{f}</div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Welcome Back</h2>
            <p>Sign in to your account</p>
          </div>

          <div className="demo-btns">
            <button className="demo-btn" onClick={() => demoLogin('admin')}>
              👑 Demo Admin
            </button>
            <button className="demo-btn" onClick={() => demoLogin('agent')}>
              🏠 Demo Agent
            </button>
          </div>

          <div className="auth-divider"><span>or sign in</span></div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? '⏳ Signing in...' : 'Sign In →'}
            </button>
          </form>

          <div className="auth-footer">
            Don't have an account? <Link to="/register">Register as Agent</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
