const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  // Lead Info
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true },
  phone: { type: String, required: true },
  message: { type: String },
  
  // Source
  source: { 
    type: String, 
    enum: ['website', 'referral', 'walk-in', 'phone', 'social_media', 'portal', 'other'],
    default: 'website'
  },
  
  // Property of interest
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  
  // Assigned Agent
  agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // CRM Pipeline Stage
  stage: {
    type: String,
    enum: ['new', 'contacted', 'site_visit', 'negotiation', 'closed_won', 'closed_lost'],
    default: 'new'
  },
  
  // Priority
  priority: {
    type: String,
    enum: ['hot', 'warm', 'cold'],
    default: 'warm'
  },
  
  // Budget
  budget: {
    min: Number,
    max: Number
  },
  
  // Requirements
  requirements: {
    propertyType: [String],
    bedrooms: Number,
    location: String,
    listingType: { type: String, enum: ['sale', 'rent'] }
  },
  
  // Activity log
  activities: [{
    type: { 
      type: String, 
      enum: ['note', 'call', 'email', 'site_visit', 'stage_change', 'document_shared'],
      default: 'note'
    },
    description: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }],
  
  // Follow-up
  nextFollowUp: Date,
  lastContactedAt: Date,
  
  // Deal value (if closed)
  dealValue: Number,
  closedAt: Date,
  
  // Documents
  documents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
  
  isRead: { type: Boolean, default: false },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Lead', leadSchema);
