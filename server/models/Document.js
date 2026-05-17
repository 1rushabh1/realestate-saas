const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  originalName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileType: { type: String },
  fileSize: { type: Number },
  mimeType: { type: String },
  
  category: {
    type: String,
    enum: ['agreement', 'deed', 'noc', 'identity', 'property_docs', 'payment', 'other'],
    default: 'other'
  },
  
  // Associations
  lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  description: String,
  tags: [String],
  
  // Access control
  isSharedWithClient: { type: Boolean, default: false },
  sharedWith: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Document', documentSchema);
