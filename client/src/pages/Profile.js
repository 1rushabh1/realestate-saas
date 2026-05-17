import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    agency: user?.agency || '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const handleProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axios.put('/api/auth/profile', form);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return toast.error('New passwords do not match');
    }
    if (pwForm.newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    setSavingPw(true);
    try {
      await axios.put('/api/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setSavingPw(false);
    }
  };

  const formatCurrency = (n) => {
    if (!n) return '₹0';
    if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)} Cr`;
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)} L`;
    return `₹${n?.toLocaleString('en-IN')}`;
  };

  const progress = user?.revenueTarget > 0
    ? Math.min(100, ((user?.revenueAchieved || 0) / user.revenueTarget) * 100)
    : 0;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your account settings and preferences</p>
      </div>

      {/* Profile card */}
      <div className="card" style={{ padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28, paddingBottom: 24, borderBottom: '1px solid var(--border)' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--navy), var(--blue))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, color: 'white', fontWeight: 700, flexShrink: 0
          }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontSize: 22, fontFamily: 'Playfair Display', marginBottom: 4 }}>{user?.name}</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className={`badge ${user?.role === 'admin' ? 'badge-purple' : 'badge-blue'}`}>
                {user?.role === 'admin' ? '👑 Admin' : '🏠 Agent'}
              </span>
              {user?.agency && <span className="badge badge-gray">🏢 {user.agency}</span>}
              <span className="badge badge-gray">📧 {user?.email}</span>
            </div>
          </div>
          {user?.revenueTarget > 0 && (
            <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--green)', fontFamily: 'Playfair Display' }}>
                {Math.round(progress)}%
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-light)' }}>
                {formatCurrency(user?.revenueAchieved || 0)} / {formatCurrency(user?.revenueTarget)}
              </div>
              <div style={{ width: 140, height: 6, background: 'var(--bg)', borderRadius: 3, marginTop: 6, overflow: 'hidden' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, var(--green), #4ade80)' }}></div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-light)', marginTop: 2 }}>Revenue Target</div>
            </div>
          )}
        </div>

        <form onSubmit={handleProfile}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18, color: 'var(--navy)' }}>Personal Information</h3>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input className="form-input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 9876543210" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Agency / Company</label>
            <input className="form-input" value={form.agency} onChange={e => setForm(f => ({ ...f, agency: e.target.value }))} placeholder="Your Real Estate Agency" />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" value={user?.email} disabled style={{ background: 'var(--bg)', color: 'var(--text-light)' }} />
            <p style={{ fontSize: 11, color: 'var(--text-light)', marginTop: 4 }}>Email cannot be changed</p>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? '⏳ Saving...' : '✅ Save Changes'}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card" style={{ padding: 28 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18, color: 'var(--navy)' }}>Change Password</h3>
        <form onSubmit={handlePassword}>
          <div className="form-group">
            <label className="form-label">Current Password *</label>
            <input className="form-input" type="password" value={pwForm.currentPassword}
              onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} required />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">New Password *</label>
              <input className="form-input" type="password" placeholder="Min 6 characters"
                value={pwForm.newPassword} onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password *</label>
              <input className="form-input" type="password" placeholder="Repeat new password"
                value={pwForm.confirmPassword} onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))} required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={savingPw}>
            {savingPw ? '⏳ Changing...' : '🔒 Change Password'}
          </button>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="card" style={{ padding: 28, border: '1px solid #fecaca' }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, color: '#b91c1c' }}>Sign Out</h3>
        <p style={{ color: 'var(--text-mid)', fontSize: 13, marginBottom: 16 }}>
          You'll need to sign in again to access your account.
        </p>
        <button className="btn btn-sm" style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca' }}
          onClick={() => { logout(); window.location.href = '/login'; }}>
          ⏏ Sign Out
        </button>
      </div>
    </div>
  );
}
