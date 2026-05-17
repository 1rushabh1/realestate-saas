const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  dueDate: { type: Date, required: true },
  dueTime: String,
  
  type: {
    type: String,
    enum: ['follow_up', 'site_visit', 'document', 'payment', 'meeting', 'other'],
    default: 'follow_up'
  },
  
  status: {
    type: String,
    enum: ['pending', 'completed', 'snoozed', 'cancelled'],
    default: 'pending'
  },
  
  priority: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium'
  },
  
  // Associations
  lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // Email notification
  emailSent: { type: Boolean, default: false },
  emailSentAt: Date,
  
  // Recurrence
  isRecurring: { type: Boolean, default: false },
  recurringType: { type: String, enum: ['daily', 'weekly', 'monthly'] },
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Reminder', reminderSchema);
