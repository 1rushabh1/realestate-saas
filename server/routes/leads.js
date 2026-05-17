const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const User = require('../models/User');
const { protect, agentOrAdmin } = require('../middleware/auth');

// @GET /api/leads
router.get('/', protect, async (req, res) => {
  try {
    const { stage, priority, page = 1, limit = 20, search } = req.query;
    const query = {};
    
    if (req.user.role !== 'admin') query.agent = req.user._id;
    if (stage) query.stage = stage;
    if (priority) query.priority = priority;
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ];
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Lead.countDocuments(query);
    const leads = await Lead.find(query)
      .populate('property', 'title address photos price')
      .populate('agent', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    res.json({ success: true, leads, total, pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/leads/pipeline - Kanban view grouped by stage
router.get('/pipeline', protect, async (req, res) => {
  try {
    const query = req.user.role !== 'admin' ? { agent: req.user._id } : {};
    
    const leads = await Lead.find(query)
      .populate('property', 'title address photos price type')
      .populate('agent', 'name email avatar')
      .sort({ updatedAt: -1 });
    
    const pipeline = {
      new: leads.filter(l => l.stage === 'new'),
      contacted: leads.filter(l => l.stage === 'contacted'),
      site_visit: leads.filter(l => l.stage === 'site_visit'),
      negotiation: leads.filter(l => l.stage === 'negotiation'),
      closed_won: leads.filter(l => l.stage === 'closed_won'),
      closed_lost: leads.filter(l => l.stage === 'closed_lost')
    };
    
    res.json({ success: true, pipeline });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/leads/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('property')
      .populate('agent', 'name email phone')
      .populate('activities.createdBy', 'name')
      .populate('documents');
    
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    
    if (req.user.role !== 'admin' && lead.agent._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    // Mark as read
    if (!lead.isRead) {
      lead.isRead = true;
      await lead.save();
    }
    
    res.json({ success: true, lead });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/leads - Manual lead creation
router.post('/', protect, agentOrAdmin, async (req, res) => {
  try {
    const lead = await Lead.create({ ...req.body, agent: req.user._id });
    res.status(201).json({ success: true, lead });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/leads/:id/stage - Update pipeline stage
router.put('/:id/stage', protect, async (req, res) => {
  try {
    const { stage, dealValue } = req.body;
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    
    const oldStage = lead.stage;
    lead.stage = stage;
    lead.updatedAt = new Date();
    
    if (stage === 'closed_won') {
      lead.closedAt = new Date();
      if (dealValue) lead.dealValue = dealValue;
      
      // Update agent revenue
      if (dealValue) {
        await User.findByIdAndUpdate(lead.agent, {
          $inc: { revenueAchieved: dealValue }
        });
      }
    }
    
    // Add activity log
    lead.activities.push({
      type: 'stage_change',
      description: `Stage changed from "${oldStage}" to "${stage}"`,
      createdBy: req.user._id
    });
    
    await lead.save();
    
    const updated = await Lead.findById(lead._id)
      .populate('property', 'title address photos price')
      .populate('agent', 'name email');
    
    res.json({ success: true, lead: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/leads/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    
    if (req.user.role !== 'admin' && lead.agent.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    const updated = await Lead.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true }
    ).populate('property', 'title address photos price');
    
    res.json({ success: true, lead: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/leads/:id/activity - Add activity/note
router.post('/:id/activity', protect, async (req, res) => {
  try {
    const { type, description } = req.body;
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    
    lead.activities.push({ type, description, createdBy: req.user._id });
    lead.lastContactedAt = new Date();
    lead.updatedAt = new Date();
    await lead.save();
    
    await lead.populate('activities.createdBy', 'name');
    res.json({ success: true, lead });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @DELETE /api/leads/:id
router.delete('/:id', protect, agentOrAdmin, async (req, res) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Lead deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
