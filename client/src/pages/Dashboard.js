import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const formatCurrency = (n) => {
  if (!n) return '₹0';
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  return `₹${n.toLocaleString('en-IN')}`;
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [properties, setProperties] = useState([]);
  const [leads, setLeads] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [pipelineRes, propertiesRes, leadsRes, remindersRes] = await Promise.all([
          axios.get('/api/pipeline/stats'),
          axios.get('/api/properties/my'),
          axios.get('/api/leads?limit=5'),
          axios.get('/api/reminders?upcoming=true')
        ]);
        setStats(pipelineRes.data.stats);
        setProperties(propertiesRes.data.properties?.slice(0, 5) || []);
        setLeads(leadsRes.data.leads || []);
        setReminders(remindersRes.data.reminders?.slice(0, 5) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return (
    <div className="flex-center" style={{ height: 300 }}>
      <div className="loading-spinner"></div>
    </div>
  );

  const progress = user?.revenueTarget > 0
    ? Math.min(100, ((user?.revenueAchieved || 0) / user.revenueTarget) * 100)
    : 0;

  const stageCounts = stats?.byStage || {};

  return (
    <div className="dashboard">
      {/* Welcome */}
      <div className="dash-welcome">
        <div>
          <h1 className="page-title">Good morning, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="page-subtitle">
            {user?.agency && `${user.agency} · `}
            Here's your business overview for today
          </p>
        </div>
        <Link to="/properties/add" className="btn btn-accent">
          + List New Property
        </Link>
      </div>

      {/* Stats Row */}
      <div className="dash-stats">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eff6ff', color: '#1d4ed8' }}>🏠</div>
          <div className="stat-value">{properties.length}</div>
          <div className="stat-label">My Listings</div>
          <Link to="/properties" className="stat-link">View all →</Link>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff7ed', color: '#c2410c' }}>🎯</div>
          <div className="stat-value">{stats?.total || 0}</div>
          <div className="stat-label">Total Leads</div>
          <Link to="/leads" className="stat-link">View all →</Link>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef9c3', color: '#a16207' }}>🔥</div>
          <div className="stat-value">{stats?.hotLeads || 0}</div>
          <div className="stat-label">Hot Leads</div>
          <Link to="/leads?priority=hot" className="stat-link">Follow up →</Link>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dcfce7', color: '#15803d' }}>🤝</div>
          <div className="stat-value">{stats?.closedCount || 0}</div>
          <div className="stat-label">Deals Closed</div>
          <div className="stat-sub">{formatCurrency(stats?.totalRevenue)}</div>
        </div>
      </div>

      {/* Revenue Progress */}
      {user?.revenueTarget > 0 && (
        <div className="revenue-card card">
          <div className="flex-between" style={{ marginBottom: 12 }}>
            <div>
              <h3 style={{ fontSize: 16, fontFamily: 'DM Sans', fontWeight: 700 }}>Revenue Target Progress</h3>
              <p style={{ color: 'var(--text-light)', fontSize: 13, marginTop: 2 }}>
                {formatCurrency(user.revenueAchieved || 0)} of {formatCurrency(user.revenueTarget)}
              </p>
            </div>
            <div className="revenue-percent">{Math.round(progress)}%</div>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <p style={{ color: 'var(--text-light)', fontSize: 12, marginTop: 8 }}>
            {formatCurrency(Math.max(0, (user.revenueTarget || 0) - (user.revenueAchieved || 0)))} remaining to hit your target
          </p>
        </div>
      )}

      {/* Pipeline Summary */}
      <div className="pipeline-summary card">
        <div className="card-header">
          <h3>CRM Pipeline Overview</h3>
          <Link to="/pipeline" className="btn btn-ghost btn-sm">Full Pipeline →</Link>
        </div>
        <div className="pipeline-stages">
          {[
            { key: 'new', label: 'New', color: '#3b82f6', icon: '🆕' },
            { key: 'contacted', label: 'Contacted', color: '#8b5cf6', icon: '📞' },
            { key: 'site_visit', label: 'Site Visit', color: '#f59e0b', icon: '🏠' },
            { key: 'negotiation', label: 'Negotiation', color: '#f97316', icon: '🤝' },
            { key: 'closed_won', label: 'Won', color: '#22c55e', icon: '✅' },
            { key: 'closed_lost', label: 'Lost', color: '#ef4444', icon: '❌' },
          ].map(stage => (
            <Link to="/pipeline" key={stage.key} className="pipeline-stage-card" style={{ '--stage-color': stage.color }}>
              <span className="stage-icon">{stage.icon}</span>
              <div className="stage-count">{stageCounts[stage.key] || 0}</div>
              <div className="stage-name">{stage.label}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="dash-bottom">
        {/* Recent Leads */}
        <div className="card">
          <div className="card-header">
            <h3>Recent Leads</h3>
            <Link to="/leads" className="btn btn-ghost btn-sm">All Leads →</Link>
          </div>
          {leads.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 20px' }}>
              <div className="empty-state-icon">🎯</div>
              <p>No leads yet. Share your listings!</p>
            </div>
          ) : (
            <div className="lead-list">
              {leads.map(lead => (
                <Link to="/leads" key={lead._id} className="lead-item">
                  <div className="lead-avatar">{lead.name?.charAt(0)}</div>
                  <div className="lead-info">
                    <div className="lead-name">{lead.name}</div>
                    <div className="lead-detail">{lead.email}</div>
                  </div>
                  <div className={`lead-priority priority-${lead.priority}`}>
                    {lead.priority}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Reminders */}
        <div className="card">
          <div className="card-header">
            <h3>Upcoming Reminders</h3>
            <Link to="/reminders" className="btn btn-ghost btn-sm">All →</Link>
          </div>
          {reminders.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 20px' }}>
              <div className="empty-state-icon">⏰</div>
              <p>No upcoming reminders</p>
            </div>
          ) : (
            <div className="reminder-list">
              {reminders.map(r => (
                <div key={r._id} className="reminder-item">
                  <div className={`reminder-priority-dot priority-dot-${r.priority}`}></div>
                  <div className="reminder-info">
                    <div className="reminder-title">{r.title}</div>
                    <div className="reminder-date">
                      📅 {new Date(r.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {r.lead && ` · ${r.lead.name}`}
                    </div>
                  </div>
                  <span className={`badge ${r.priority === 'high' ? 'badge-red' : r.priority === 'medium' ? 'badge-yellow' : 'badge-blue'}`}>
                    {r.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
