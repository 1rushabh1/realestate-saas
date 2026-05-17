import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './PublicListings.css';
import './PublicPropertyDetail.css';

const formatPrice = (price, type) => {
  if (!price) return 'Price on Request';
  const suffix = type === 'rent' ? '/month' : '';
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr${suffix}`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2)} Lakh${suffix}`;
  return `₹${price.toLocaleString('en-IN')}${suffix}`;
};

const AMENITY_LABELS = {
  parking: '🚗 Parking', gym: '💪 Gym', pool: '🏊 Pool', security: '🔒 Security',
  powerBackup: '⚡ Power Backup', lift: '🛗 Lift', garden: '🌳 Garden',
  clubhouse: '🏛 Clubhouse', wifi: '📶 WiFi', airConditioning: '❄️ AC',
  modularKitchen: '🍳 Kitchen', waterSupply: '💧 Water', gasConnection: '🔥 Gas', vastu: '🕉 Vastu'
};

export default function PublicPropertyDetail() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);
  const [enquiry, setEnquiry] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    axios.get(`/api/properties/${id}`)
      .then(res => setProperty(res.data.property))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const submitEnquiry = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(`/api/properties/${id}/enquire`, enquiry);
      setSubmitted(true);
      toast.success('Enquiry sent! The agent will contact you soon 🎉');
    } catch {
      toast.error('Failed to send enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="public-page">
      <nav className="pub-nav">
        <div className="pub-nav-inner">
          <Link to="/" className="pub-logo"><span className="pub-logo-icon">🏠</span><span>PropEstate</span></Link>
        </div>
      </nav>
      <div className="flex-center" style={{ height: 400 }}><div className="loading-spinner"></div></div>
    </div>
  );

  if (!property) return (
    <div className="public-page">
      <nav className="pub-nav">
        <div className="pub-nav-inner">
          <Link to="/" className="pub-logo"><span className="pub-logo-icon">🏠</span><span>PropEstate</span></Link>
        </div>
      </nav>
      <div className="empty-state" style={{ padding: 80 }}>
        <div className="empty-state-icon">🏠</div>
        <h3>Property not found</h3>
        <Link to="/" className="btn btn-primary" style={{ marginTop: 16 }}>Browse All Properties</Link>
      </div>
    </div>
  );

  const amenities = Object.entries(property.amenities || {})
    .filter(([k, v]) => v === true && AMENITY_LABELS[k])
    .map(([k]) => AMENITY_LABELS[k]);

  return (
    <div className="public-page">
      {/* Navbar */}
      <nav className="pub-nav">
        <div className="pub-nav-inner">
          <Link to="/" className="pub-logo">
            <span className="pub-logo-icon">🏠</span>
            <span>PropEstate</span>
          </Link>
          <div className="pub-nav-links">
            <Link to="/" className="btn btn-ghost btn-sm">← Back to Listings</Link>
            <Link to="/login" className="btn btn-primary btn-sm">Agent Login</Link>
          </div>
        </div>
      </nav>

      {/* Breadcrumb */}
      <div className="detail-breadcrumb">
        <div className="detail-breadcrumb-inner">
          <Link to="/">Home</Link> / <Link to="/">Properties</Link> / <span>{property.title}</span>
        </div>
      </div>

      {/* Main */}
      <div className="detail-main">
        <div className="detail-content">
          {/* Photos */}
          <div className="detail-photos">
            <div className="detail-photo-main">
              {property.photos?.length > 0 ? (
                <img src={property.photos[activePhoto]?.url} alt={property.title} />
              ) : (
                <div className="pub-prop-placeholder">🏠</div>
              )}
              <div className="detail-photo-badges">
                <span className={`pub-badge ${property.listingType}`}>
                  {property.listingType === 'sale' ? 'For Sale' : 'For Rent'}
                </span>
                {property.isFeatured && <span className="pub-badge featured">⭐ Featured</span>}
              </div>
            </div>
            {property.photos?.length > 1 && (
              <div className="detail-thumbnails">
                {property.photos.map((ph, i) => (
                  <img key={i} src={ph.url} alt="" onClick={() => setActivePhoto(i)}
                    className={activePhoto === i ? 'active' : ''} />
                ))}
              </div>
            )}
          </div>

          {/* Title + meta */}
          <div className="detail-header-card">
            <div>
              <h1 className="detail-title">{property.title}</h1>
              <div className="detail-location">📍 {property.address?.street && `${property.address.street}, `}{property.address?.city}, {property.address?.state} {property.address?.pincode}</div>
            </div>
            <div className="detail-price">{formatPrice(property.price, property.listingType)}</div>
          </div>

          {/* Specs */}
          <div className="detail-specs-row">
            {property.bedrooms > 0 && <div className="detail-spec"><span className="spec-icon">🛏</span><strong>{property.bedrooms}</strong><span>Bedrooms</span></div>}
            {property.bathrooms > 0 && <div className="detail-spec"><span className="spec-icon">🚿</span><strong>{property.bathrooms}</strong><span>Bathrooms</span></div>}
            {property.area && <div className="detail-spec"><span className="spec-icon">📐</span><strong>{property.area}</strong><span>Sq.Ft.</span></div>}
            {property.floor && <div className="detail-spec"><span className="spec-icon">🏢</span><strong>{property.floor}/{property.totalFloors || '?'}</strong><span>Floor</span></div>}
            {property.facing && <div className="detail-spec"><span className="spec-icon">🧭</span><strong>{property.facing}</strong><span>Facing</span></div>}
            {property.age !== undefined && <div className="detail-spec"><span className="spec-icon">🏗</span><strong>{property.age} yrs</strong><span>Age</span></div>}
            {property.amenities?.furnished && <div className="detail-spec"><span className="spec-icon">🛋</span><strong>{property.amenities.furnished}</strong><span>Furnished</span></div>}
          </div>

          {/* Description */}
          <div className="detail-section">
            <h2 className="detail-section-title">About this Property</h2>
            <p style={{ color: 'var(--text-mid)', lineHeight: 1.9, fontSize: 14 }}>{property.description}</p>
            {property.tags?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
                {property.tags.map(t => <span key={t} className="badge badge-blue">{t}</span>)}
              </div>
            )}
          </div>

          {/* Amenities */}
          {amenities.length > 0 && (
            <div className="detail-section">
              <h2 className="detail-section-title">Amenities & Features</h2>
              <div className="amenities-pub-grid">
                {amenities.map(a => (
                  <div key={a} className="amenity-pub-item">{a}</div>
                ))}
              </div>
            </div>
          )}

          {/* Map */}
          {property.address?.lat && property.address?.lng && (
            <div className="detail-section">
              <h2 className="detail-section-title">Location</h2>
              <div className="map-placeholder">
                <div style={{ fontSize: 40, marginBottom: 12 }}>📍</div>
                <p style={{ fontWeight: 600, color: 'var(--navy)' }}>{property.address?.city}, {property.address?.state}</p>
                <p style={{ fontSize: 13, color: 'var(--text-light)', margin: '4px 0 16px' }}>
                  {property.address.lat}, {property.address.lng}
                </p>
                <a href={`https://www.google.com/maps?q=${property.address.lat},${property.address.lng}&z=16`}
                  target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                  Open in Google Maps 🗺
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="detail-sidebar">
          {/* Agent card */}
          <div className="agent-card">
            <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 16 }}>Listed By</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, var(--navy), var(--blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 20, flexShrink: 0 }}>
                {property.agent?.name?.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{property.agent?.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-light)' }}>{property.agent?.agency || 'Independent Agent'}</div>
                {property.agent?.phone && <div style={{ fontSize: 12, color: 'var(--text-mid)' }}>{property.agent.phone}</div>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {property.agent?.phone && (
                <a href={`tel:${property.agent.phone}`} className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                  📞 Call
                </a>
              )}
              {property.agent?.email && (
                <a href={`mailto:${property.agent.email}`} className="btn btn-outline btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                  📧 Email
                </a>
              )}
            </div>
          </div>

          {/* Enquiry form */}
          <div className="enquiry-card">
            <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 4 }}>Schedule a Visit</h3>
            <p style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 20 }}>Interested? Send an enquiry and the agent will contact you.</p>

            {submitted ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
                <h4 style={{ fontFamily: 'Playfair Display', color: 'var(--navy)', marginBottom: 8 }}>Enquiry Sent!</h4>
                <p style={{ fontSize: 13, color: 'var(--text-mid)' }}>The agent will contact you within 24 hours.</p>
                <button className="btn btn-outline btn-sm" style={{ marginTop: 16 }} onClick={() => setSubmitted(false)}>Send Another</button>
              </div>
            ) : (
              <form onSubmit={submitEnquiry}>
                <div className="form-group">
                  <label className="form-label">Your Name *</label>
                  <input className="form-input" placeholder="Full name" value={enquiry.name}
                    onChange={e => setEnquiry(q => ({ ...q, name: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" type="email" placeholder="your@email.com" value={enquiry.email}
                    onChange={e => setEnquiry(q => ({ ...q, email: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone *</label>
                  <input className="form-input" placeholder="+91 9876543210" value={enquiry.phone}
                    onChange={e => setEnquiry(q => ({ ...q, phone: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea className="form-textarea" rows={3}
                    placeholder="I'm interested in this property. Please contact me..."
                    value={enquiry.message} onChange={e => setEnquiry(q => ({ ...q, message: e.target.value }))} />
                </div>
                <button type="submit" className="btn btn-accent" style={{ width: '100%' }} disabled={submitting}>
                  {submitting ? '⏳ Sending...' : '📩 Send Enquiry'}
                </button>
                <p style={{ fontSize: 11, color: 'var(--text-light)', textAlign: 'center', marginTop: 10 }}>
                  🔒 Your info is safe and won't be shared
                </p>
              </form>
            )}
          </div>

          {/* Property stats */}
          <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 16, fontSize: 13, display: 'flex', gap: 20, justifyContent: 'center' }}>
            <span style={{ color: 'var(--text-mid)' }}>👁 {property.viewsCount || 0} views</span>
            <span style={{ color: 'var(--text-mid)' }}>📩 {property.enquiriesCount || 0} enquiries</span>
            <span className={`badge ${property.status === 'active' ? 'badge-green' : 'badge-gray'}`}>{property.status}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
