const express = require('express');
const router = express.Router();
const Reminder = require('../models/Reminder');
const { protect } = require('../middleware/auth');

// @GET /api/reminders
router.get('/', protect, async (req, res) => {
  try {
    const { status, upcoming } = req.query;
    const query = { assignedTo: req.user._id };
    
    if (status) query.status = status;
    if (upcoming === 'true') {
      query.dueDate = { $gte: new Date() };
      query.status = 'pending';
    }
    
    const reminders = await Reminder.find(query)
      .populate('lead', 'name email phone')
      .populate('property', 'title address')
      .sort({ dueDate: 1 });
    
    res.json({ success: true, reminders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/reminders
router.post('/', protect, async (req, res) => {
  try {
    const reminder = await Reminder.create({
      ...req.body,
      assignedTo: req.user._id,
      createdBy: req.user._id
    });
    await reminder.populate('lead', 'name email');
    res.status(201).json({ success: true, reminder });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/reminders/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const reminder = await Reminder.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('lead', 'name email');
    res.json({ success: true, reminder });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/reminders/:id/complete
router.put('/:id/complete', protect, async (req, res) => {
  try {
    const reminder = await Reminder.findByIdAndUpdate(
      req.params.id,
      { status: 'completed' },
      { new: true }
    );
    res.json({ success: true, reminder });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @DELETE /api/reminders/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    await Reminder.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Reminder deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
