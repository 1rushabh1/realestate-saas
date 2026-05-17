import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Properties.css';

const formatPrice = (price, type) => {
  if (!price) return 'Price on Request';
  const suffix = type === 'rent' ? '/mo' : '';
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr${suffix}`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2)} L${suffix}`;
  return `₹${price.toLocaleString('en-IN')}${suffix}`;
};

export default function Properties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const res = await axios.get('/api/properties/my');
      setProperties(res.data.properties || []);
    } catch {
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await axios.delete(`/api/properties/${id}`);
      setProperties(p => p.filter(x => x._id !== id));
      toast.success('Property deleted');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting(null);
    }
  };

  const statusColor = { active: 'badge-green', sold: 'badge-red', rented: 'badge-blue', inactive: 'badge-gray' };

  if (loading) return <div className="flex-center" style={{ height: 300 }}><div className="loading-spinner"></div></div>;

  return (
    <div className="properties-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Properties</h1>
          <p className="page-subtitle">{properties.length} listing{properties.length !== 1 ? 's' : ''} total</p>
        </div>
        <Link to="/properties/add" className="btn btn-accent">+ Add New Property</Link>
      </div>

      {properties.length === 0 ? (
        <div className="empty-state card" style={{ padding: '60px 20px' }}>
          <div className="empty-state-icon">🏠</div>
          <h3>No properties listed yet</h3>
          <p style={{ marginBottom: 20 }}>Start by adding your first property listing</p>
          <Link to="/properties/add" className="btn btn-primary">+ Add Property</Link>
        </div>
      ) : (
        <div className="prop-grid">
          {properties.map(p => (
            <div key={p._id} className="prop-card card">
              <div className="prop-img">
                {p.photos?.[0]?.url ? (
                  <img src={p.photos[0].url} alt={p.title} />
                ) : (
                  <div className="prop-img-placeholder">🏠</div>
                )}
                <span className={`badge ${statusColor[p.status] || 'badge-gray'} prop-status`}>{p.status}</span>
                <span className={`prop-type-badge ${p.listingType}`}>{p.listingType === 'rent' ? 'For Rent' : 'For Sale'}</span>
              </div>
              <div className="prop-body">
                <div className="prop-price">{formatPrice(p.price, p.listingType)}</div>
                <h3 className="prop-title">{p.title}</h3>
                <div className="prop-location">📍 {p.address?.city}, {p.address?.state}</div>
                <div className="prop-meta">
                  {p.bedrooms > 0 && <span>🛏 {p.bedrooms} Bed</span>}
                  {p.bathrooms > 0 && <span>🚿 {p.bathrooms} Bath</span>}
                  {p.area && <span>📐 {p.area} sqft</span>}
                  <span className="badge badge-gray" style={{ fontSize: 10 }}>{p.type}</span>
                </div>
                <div className="prop-stats">
                  <span>👁 {p.viewsCount || 0} views</span>
                  <span>📩 {p.enquiriesCount || 0} enquiries</span>
                </div>
              </div>
              <div className="prop-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/properties/edit/${p._id}`)}>✏️ Edit</button>
                <Link to={`/properties/${p._id}`} className="btn btn-outline btn-sm">👁 View</Link>
                <button className="btn btn-sm" style={{ background: '#fee2e2', color: '#b91c1c', border: 'none' }}
                  onClick={() => handleDelete(p._id)} disabled={deleting === p._id}>
                  {deleting === p._id ? '...' : '🗑'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
