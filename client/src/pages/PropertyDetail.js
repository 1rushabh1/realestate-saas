import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const formatPrice = (price, type) => {
  if (!price) return 'Price on Request';
  const suffix = type === 'rent' ? '/month' : '';
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr${suffix}`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2)} Lakh${suffix}`;
  return `₹${price.toLocaleString('en-IN')}${suffix}`;
};

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    Promise.all([
      axios.get(`/api/properties/${id}`),
      axios.get(`/api/leads?limit=100`)
    ]).then(([propRes, leadsRes]) => {
      setProperty(propRes.data.property);
      const propLeads = (leadsRes.data.leads || []).filter(l => l.property?._id === id || l.property === id);
      setLeads(propLeads);
    }).catch(() => toast.error('Failed to load property')).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex-center" style={{ height: 300 }}><div className="loading-spinner"></div></div>;
  if (!property) return <div className="empty-state"><p>Property not found</p></div>;

  const amenityList = Object.entries(property.amenities || {})
    .filter(([k, v]) => v === true)
    .map(([k]) => ({
      parking: '🚗 Parking', gym: '💪 Gym', pool: '🏊 Pool', security: '🔒 Security',
      powerBackup: '⚡ Power Backup', lift: '🛗 Lift', garden: '🌳 Garden',
      clubhouse: '🏛 Clubhouse', wifi: '📶 WiFi', airConditioning: '❄️ AC',
      modularKitchen: '🍳 Kitchen', waterSupply: '💧 Water', gasConnection: '🔥 Gas', vastu: '🕉 Vastu'
    }[k])).filter(Boolean);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title" style={{ fontSize: 22 }}>{property.title}</h1>
          <p className="page-subtitle">📍 {property.address?.street && `${property.address.street}, `}{property.address?.city}, {property.address?.state}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to={`/properties/edit/${id}`} className="btn btn-outline">✏️ Edit</Link>
          <button className="btn btn-outline" onClick={() => navigate('/properties')}>← Back</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Photos */}
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ height: 380, background: '#e8edf3', position: 'relative' }}>
              {property.photos?.length > 0 ? (
                <img src={property.photos[activePhoto]?.url} alt={property.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div className="flex-center" style={{ height: '100%', fontSize: 64 }}>🏠</div>
              )}
            </div>
            {property.photos?.length > 1 && (
              <div style={{ display: 'flex', gap: 8, padding: 12, overflowX: 'auto', background: '#f8fafc' }}>
                {property.photos.map((ph, i) => (
                  <img key={i} src={ph.url} alt="" onClick={() => setActivePhoto(i)}
                    style={{ width: 72, height: 52, objectFit: 'cover', borderRadius: 6, cursor: 'pointer', border: activePhoto === i ? '2px solid var(--blue)' : '2px solid transparent', flexShrink: 0 }} />
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ marginBottom: 12, fontSize: 16, fontFamily: 'DM Sans', fontWeight: 700 }}>About this Property</h3>
            <p style={{ color: 'var(--text-mid)', lineHeight: 1.8, fontSize: 14 }}>{property.description}</p>
            {property.tags?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
                {property.tags.map(tag => <span key={tag} className="badge badge-blue">{tag}</span>)}
              </div>
            )}
          </div>

          {/* Amenities */}
          {amenityList.length > 0 && (
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ marginBottom: 16, fontSize: 16, fontFamily: 'DM Sans', fontWeight: 700 }}>Amenities</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
                {amenityList.map(a => (
                  <div key={a} style={{ background: '#dcfce7', color: '#15803d', padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600 }}>{a}</div>
                ))}
              </div>
              {property.amenities?.furnished && (
                <div style={{ marginTop: 12 }}>
                  <span className="badge badge-purple">🛋 {property.amenities.furnished}</span>
                </div>
              )}
            </div>
          )}

          {/* Map placeholder */}
          {property.address?.lat && property.address?.lng && (
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ marginBottom: 12, fontSize: 16, fontFamily: 'DM Sans', fontWeight: 700 }}>Location Map</h3>
              <div style={{ background: '#e8edf3', borderRadius: 8, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8, color: 'var(--text-mid)' }}>
                <div style={{ fontSize: 32 }}>📍</div>
                <p style={{ fontSize: 13 }}>Lat: {property.address.lat}, Lng: {property.address.lng}</p>
                <a href={`https://www.google.com/maps?q=${property.address.lat},${property.address.lng}`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Open in Google Maps</a>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Price card */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--accent)', fontFamily: 'Playfair Display', marginBottom: 4 }}>
              {formatPrice(property.price, property.listingType)}
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              <span className={`badge ${property.listingType === 'sale' ? 'badge-orange' : 'badge-blue'}`}>
                {property.listingType === 'sale' ? 'For Sale' : 'For Rent'}
              </span>
              <span className={`badge ${property.status === 'active' ? 'badge-green' : 'badge-gray'}`}>{property.status}</span>
              {property.isFeatured && <span className="badge badge-yellow">⭐Featured</span>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
              {property.bedrooms > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-mid)' }}>Bedrooms</span><strong>🛏 {property.bedrooms}</strong></div>}
              {property.bathrooms > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-mid)' }}>Bathrooms</span><strong>🚿 {property.bathrooms}</strong></div>}
              {property.area && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-mid)' }}>Area</span><strong>📐 {property.area} sqft</strong></div>}
              {property.floor && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-mid)' }}>Floor</span><strong>🏢 {property.floor} / {property.totalFloors || '?'}</strong></div>}
              {property.facing && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-mid)' }}>Facing</span><strong>🧭 {property.facing}</strong></div>}
              {property.age !== undefined && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-mid)' }}>Age</span><strong>🏗 {property.age} yrs</strong></div>}
            </div>
            <hr style={{ margin: '16px 0', borderColor: 'var(--border)' }} />
            <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-light)' }}>
              <span>👁 {property.viewsCount || 0} views</span>
              <span>📩 {property.enquiriesCount || 0} enquiries</span>
            </div>
          </div>

          {/* Agent info */}
          <div className="card" style={{ padding: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-mid)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>Listed By</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, var(--navy), var(--blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 18 }}>
                {property.agent?.name?.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{property.agent?.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-light)' }}>{property.agent?.agency || 'Independent Agent'}</div>
                <div style={{ fontSize: 12, color: 'var(--text-light)' }}>{property.agent?.phone}</div>
              </div>
            </div>
          </div>

          {/* Leads for this property */}
          <div className="card" style={{ padding: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-mid)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>Enquiries ({leads.length})</h4>
            {leads.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-light)' }}>No enquiries yet</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {leads.slice(0, 5).map(l => (
                  <div key={l._id} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                    <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12, flexShrink: 0 }}>{l.name?.charAt(0)}</div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{l.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-light)' }}>{l.phone}</div>
                    </div>
                    <span className={`badge badge-${l.priority === 'hot' ? 'red' : l.priority === 'warm' ? 'yellow' : 'blue'}`} style={{ marginLeft: 'auto' }}>{l.priority}</span>
                  </div>
                ))}
                <Link to="/leads" className="btn btn-outline btn-sm" style={{ marginTop: 8 }}>View All Leads →</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
