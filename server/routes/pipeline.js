// pipeline.js - just re-exports lead pipeline
const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const { protect } = require('../middleware/auth');

router.get('/stats', protect, async (req, res) => {
  try {
    const query = req.user.role !== 'admin' ? { agent: req.user._id } : {};
    
    const [total, byStage, hotLeads, closedWon] = await Promise.all([
      Lead.countDocuments(query),
      Lead.aggregate([
        { $match: query },
        { $group: { _id: '$stage', count: { $sum: 1 } } }
      ]),
      Lead.countDocuments({ ...query, priority: 'hot' }),
      Lead.aggregate([
        { $match: { ...query, stage: 'closed_won', dealValue: { $exists: true } } },
        { $group: { _id: null, totalRevenue: { $sum: '$dealValue' }, count: { $sum: 1 } } }
      ])
    ]);
    
    res.json({
      success: true,
      stats: {
        total,
        byStage: byStage.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
        hotLeads,
        totalRevenue: closedWon[0]?.totalRevenue || 0,
        closedCount: closedWon[0]?.count || 0
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
