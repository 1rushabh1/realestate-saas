import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Reminders.css';

const TYPES = ['follow_up', 'site_visit', 'document', 'payment', 'meeting', 'other'];
const typeIcon = { follow_up: '📞', site_visit: '🏠', document: '📄', payment: '💰', meeting: '🤝', other: '📌' };

export default function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [filterStatus, setFilterStatus] = useState('pending');
  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState({
    title: '', description: '', dueDate: '', type: 'follow_up',
    priority: 'medium', lead: '', isRecurring: false, recurringType: 'daily'
  });

  useEffect(() => {
    fetchReminders();
    axios.get('/api/leads?limit=100').then(r => setLeads(r.data.leads || [])).catch(() => {});
  }, [filterStatus]);

  const fetchReminders = async () => {
    try {
      const params = filterStatus ? { status: filterStatus } : {};
      const res = await axios.get('/api/reminders', { params });
      setReminders(res.data.reminders || []);
    } catch { toast.error('Failed to load reminders'); }
    finally { setLoading(false); }
  };

  const addReminder = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/reminders', form);
      toast.success('Reminder set! You\'ll get an email notification. ⏰');
      setShowAdd(false);
      setForm({ title: '', description: '', dueDate: '', type: 'follow_up', priority: 'medium', lead: '', isRecurring: false, recurringType: 'daily' });
      fetchReminders();
    } catch { toast.error('Failed to add reminder'); }
  };

  const completeReminder = async (id) => {
    try {
      await axios.put(`/api/reminders/${id}/complete`);
      setReminders(r => r.map(x => x._id === id ? { ...x, status: 'completed' } : x));
      toast.success('Reminder marked as done ✅');
    } catch { toast.error('Failed'); }
  };

  const deleteReminder = async (id) => {
    try {
      await axios.delete(`/api/reminders/${id}`);
      setReminders(r => r.filter(x => x._id !== id));
      toast.success('Reminder deleted');
    } catch { toast.error('Failed'); }
  };

  const isOverdue = (reminder) => {
    return reminder.status === 'pending' && new Date(reminder.dueDate) < new Date();
  };

  const isToday = (date) => {
    const d = new Date(date);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  };

  const pendingCount = reminders.filter(r => r.status === 'pending').length;
  const overdueCount = reminders.filter(isOverdue).length;

  return (
    <div className="reminders-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Follow-Up Reminders</h1>
          <p className="page-subtitle">
            {pendingCount} pending · {overdueCount > 0 && <span style={{ color: 'var(--red)', fontWeight: 700 }}>{overdueCount} overdue · </span>}
            Daily email digest sent at 8 AM
          </p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowAdd(true)}>+ Add Reminder</button>
      </div>

      {/* Status tabs */}
      <div className="rem-tabs">
        {[
          { val: 'pending', label: '⏳ Pending' },
          { val: 'completed', label: '✅ Completed' },
          { val: '', label: '📋 All' },
        ].map(t => (
          <button key={t.val} className={`rem-tab ${filterStatus === t.val ? 'active' : ''}`}
            onClick={() => setFilterStatus(t.val)}>{t.label}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex-center" style={{ height: 200 }}><div className="loading-spinner"></div></div>
      ) : reminders.length === 0 ? (
        <div className="empty-state card" style={{ padding: 60 }}>
          <div className="empty-state-icon">⏰</div>
          <h3>No reminders</h3>
          <p style={{ marginBottom: 20 }}>Set reminders and get automatic daily email notifications</p>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add First Reminder</button>
        </div>
      ) : (
        <div className="reminders-grid">
          {reminders.map(r => (
            <div key={r._id} className={`reminder-card card ${isOverdue(r) ? 'overdue' : ''} ${r.status === 'completed' ? 'completed' : ''}`}>
              <div className="rem-card-header">
                <span className="rem-type-icon">{typeIcon[r.type] || '📌'}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="rem-title">{r.title}</div>
                  {r.description && <div className="rem-desc">{r.description}</div>}
                </div>
                <span className={`badge ${r.priority === 'high' ? 'badge-red' : r.priority === 'medium' ? 'badge-yellow' : 'badge-blue'}`}>
                  {r.priority}
                </span>
              </div>

              <div className="rem-card-body">
                <div className={`rem-date ${isOverdue(r) ? 'overdue-date' : isToday(r.dueDate) ? 'today-date' : ''}`}>
                  📅 {new Date(r.dueDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                  {isToday(r.dueDate) && <span className="today-badge">Today</span>}
                  {isOverdue(r) && <span className="overdue-badge">Overdue</span>}
                </div>
                {r.lead && <div style={{ fontSize: 12, color: 'var(--text-mid)', marginTop: 4 }}>👤 {r.lead.name} · {r.lead.phone}</div>}
                {r.property && <div style={{ fontSize: 12, color: 'var(--text-mid)' }}>🏠 {r.property.title}</div>}
                {r.isRecurring && <div style={{ fontSize: 11, color: 'var(--blue)', marginTop: 4 }}>🔁 Recurring {r.recurringType}</div>}
                {r.emailSent && <div style={{ fontSize: 11, color: 'var(--green)', marginTop: 4 }}>✉️ Email sent</div>}
              </div>

              <div className="rem-card-actions">
                {r.status === 'pending' && (
                  <button className="btn btn-sm" style={{ background: '#dcfce7', color: '#15803d', border: 'none' }}
                    onClick={() => completeReminder(r._id)}>✅ Done</button>
                )}
                <button className="btn btn-ghost btn-sm" onClick={() => deleteReminder(r._id)}>🗑 Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Reminder Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 style={{ fontSize: 20, fontFamily: 'Playfair Display' }}>⏰ Add Reminder</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowAdd(false)}>✕</button>
            </div>
            <form onSubmit={addReminder}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Title *</label>
                  <input className="form-input" placeholder="e.g. Follow up with Sharma about site visit" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-textarea" rows={2} placeholder="Additional details..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Due Date *</label>
                    <input className="form-input" type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} min={new Date().toISOString().split('T')[0]} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                      {TYPES.map(t => <option key={t} value={t}>{typeIcon[t]} {t.replace('_', ' ')}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select className="form-select" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                      <option value="high">🔴 High</option>
                      <option value="medium">🟡 Medium</option>
                      <option value="low">🔵 Low</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Link to Lead (optional)</label>
                    <select className="form-select" value={form.lead} onChange={e => setForm(f => ({ ...f, lead: e.target.value }))}>
                      <option value="">None</option>
                      {leads.map(l => <option key={l._id} value={l._id}>{l.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="checkbox-label">
                    <input type="checkbox" checked={form.isRecurring} onChange={e => setForm(f => ({ ...f, isRecurring: e.target.checked }))} />
                    <span>🔁 Recurring reminder</span>
                  </label>
                </div>
                {form.isRecurring && (
                  <div className="form-group">
                    <label className="form-label">Frequency</label>
                    <select className="form-select" value={form.recurringType} onChange={e => setForm(f => ({ ...f, recurringType: e.target.value }))}>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                )}
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#1e40af' }}>
                  📧 You'll receive an automated email at <strong>8:00 AM</strong> on the due date as a reminder.
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">⏰ Set Reminder</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
