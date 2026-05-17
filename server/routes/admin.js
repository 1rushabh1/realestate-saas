const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Property = require('../models/Property');
const Lead = require('../models/Lead');
const { protect, adminOnly } = require('../middleware/auth');

// @GET /api/admin/dashboard
router.get('/dashboard', protect, adminOnly, async (req, res) => {
  try {
    const [
      totalAgents,
      totalProperties,
      totalLeads,
      closedDeals,
      agents,
      recentLeads,
      recentProperties
    ] = await Promise.all([
      User.countDocuments({ role: 'agent' }),
      Property.countDocuments(),
      Lead.countDocuments(),
      Lead.aggregate([
        { $match: { stage: 'closed_won' } },
        { $group: { _id: null, total: { $sum: '$dealValue' }, count: { $sum: 1 } } }
      ]),
      User.find({ role: 'agent' }).select('name email agency revenueTarget revenueAchieved isActive createdAt'),
      Lead.find().populate('agent', 'name').populate('property', 'title').sort({ createdAt: -1 }).limit(10),
      Property.find().populate('agent', 'name').sort({ createdAt: -1 }).limit(10)
    ]);
    
    res.json({
      success: true,
      dashboard: {
        totalAgents,
        totalProperties,
        totalLeads,
        totalRevenue: closedDeals[0]?.total || 0,
        closedDealsCount: closedDeals[0]?.count || 0,
        agents,
        recentLeads,
        recentProperties
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/admin/agents
router.get('/agents', protect, adminOnly, async (req, res) => {
  try {
    const agents = await User.find({ role: { $in: ['agent', 'admin'] } })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ success: true, agents });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/admin/agents
router.post('/agents', protect, adminOnly, async (req, res) => {
  try {
    const { name, email, password, role, agency, phone, revenueTarget } = req.body;
    const user = await User.create({ name, email, password, role, agency, phone, revenueTarget });
    res.status(201).json({ success: true, user: { ...user.toObject(), password: undefined } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/admin/agents/:id
router.put('/agents/:id', protect, adminOnly, async (req, res) => {
  try {
    const { name, agency, phone, revenueTarget, isActive, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, agency, phone, revenueTarget, isActive, role },
      { new: true }
    ).select('-password');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/admin/pipeline
router.get('/pipeline', protect, adminOnly, async (req, res) => {
  try {
    const { agentId } = req.query;
    const query = agentId ? { agent: agentId } : {};
    
    const leads = await Lead.find(query)
      .populate('property', 'title address price')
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

// @GET /api/admin/revenue
router.get('/revenue', protect, adminOnly, async (req, res) => {
  try {
    const agentRevenue = await Lead.aggregate([
      { $match: { stage: 'closed_won', dealValue: { $exists: true, $gt: 0 } } },
      { $group: { _id: '$agent', totalRevenue: { $sum: '$dealValue' }, deals: { $sum: 1 } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'agent' } },
      { $unwind: '$agent' },
      { $project: { agentName: '$agent.name', agentEmail: '$agent.email', revenueTarget: '$agent.revenueTarget', totalRevenue: 1, deals: 1 } },
      { $sort: { totalRevenue: -1 } }
    ]);
    
    res.json({ success: true, agentRevenue });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
