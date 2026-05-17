const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['apartment', 'house', 'villa', 'plot', 'commercial', 'office'], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['active', 'sold', 'rented', 'inactive'], 
    default: 'active' 
  },
  listingType: { 
    type: String, 
    enum: ['sale', 'rent'], 
    required: true 
  },
  price: { type: Number, required: true },
  priceUnit: { type: String, enum: ['total', 'per_sqft', 'per_month'], default: 'total' },
  
  // Location
  address: {
    street: String,
    city: { type: String, required: true },
    state: String,
    pincode: String,
    country: { type: String, default: 'India' },
    lat: Number,
    lng: Number,
    formattedAddress: String
  },
  
  // Details
  bedrooms: { type: Number, default: 0 },
  bathrooms: { type: Number, default: 0 },
  area: { type: Number }, // in sq ft
  areaUnit: { type: String, default: 'sqft' },
  floor: Number,
  totalFloors: Number,
  facing: { type: String, enum: ['north', 'south', 'east', 'west', 'northeast', 'northwest', 'southeast', 'southwest'] },
  age: Number, // property age in years
  
  // Amenities
  amenities: {
    parking: { type: Boolean, default: false },
    gym: { type: Boolean, default: false },
    pool: { type: Boolean, default: false },
    security: { type: Boolean, default: false },
    powerBackup: { type: Boolean, default: false },
    lift: { type: Boolean, default: false },
    garden: { type: Boolean, default: false },
    clubhouse: { type: Boolean, default: false },
    wifi: { type: Boolean, default: false },
    airConditioning: { type: Boolean, default: false },
    modularKitchen: { type: Boolean, default: false },
    waterSupply: { type: Boolean, default: false },
    gasConnection: { type: Boolean, default: false },
    vastu: { type: Boolean, default: false },
    furnished: { type: String, enum: ['unfurnished', 'semi-furnished', 'fully-furnished'], default: 'unfurnished' }
  },
  
  // Photos
  photos: [{ 
    url: String, 
    caption: String,
    isPrimary: { type: Boolean, default: false }
  }],
  
  // Virtual tour
  virtualTourUrl: String,
  
  // Agent
  agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Enquiries count
  enquiriesCount: { type: Number, default: 0 },
  viewsCount: { type: Number, default: 0 },
  
  // Featured
  isFeatured: { type: Boolean, default: false },
  
  tags: [String],
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

propertySchema.index({ 'address.lat': 1, 'address.lng': 1 });
propertySchema.index({ price: 1, type: 1, status: 1 });
propertySchema.index({ title: 'text', description: 'text', 'address.city': 'text' });

module.exports = mongoose.model('Property', propertySchema);
