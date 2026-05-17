const express = require('express');
const router = express.Router();
const Property = require('../models/Property');
const Lead = require('../models/Lead');
const User = require('../models/User');
const { protect, agentOrAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const path = require('path');

// @GET /api/properties - Public listings
router.get('/', async (req, res) => {
  try {
    const { type, listingType, city, minPrice, maxPrice, bedrooms, status, search, page = 1, limit = 12, agent } = req.query;
    
    const query = {};
    if (status) query.status = status;
    else query.status = 'active';
    if (type) query.type = type;
    if (listingType) query.listingType = listingType;
    if (city) query['address.city'] = new RegExp(city, 'i');
    if (bedrooms) query.bedrooms = parseInt(bedrooms);
    if (agent) query.agent = agent;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseInt(minPrice);
      if (maxPrice) query.price.$lte = parseInt(maxPrice);
    }
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { 'address.city': new RegExp(search, 'i') },
        { 'address.street': new RegExp(search, 'i') }
      ];
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Property.countDocuments(query);
    const properties = await Property.find(query)
      .populate('agent', 'name email phone agency avatar')
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    res.json({
      success: true,
      properties,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/properties/my - Agent's own properties
router.get('/my', protect, async (req, res) => {
  try {
    const properties = await Property.find({ agent: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ success: true, properties });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/properties/:id
router.get('/:id', async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('agent', 'name email phone agency avatar');
    
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    
    // Increment view count
    await Property.findByIdAndUpdate(req.params.id, { $inc: { viewsCount: 1 } });
    
    res.json({ success: true, property });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/properties - Create property
router.post('/', protect, agentOrAdmin, upload.array('photos', 10), async (req, res) => {
  try {
    const data = JSON.parse(req.body.data || JSON.stringify(req.body));
    
    const photos = req.files ? req.files.map((f, i) => ({
      url: '/uploads/properties/' + path.basename(f.path),
      caption: data.photoCaptions?.[i] || '',
      isPrimary: i === 0
    })) : [];
    
    // If photos were passed as URLs in JSON body (no file upload)
    const existingPhotos = data.photos || [];
    
    const property = await Property.create({
      ...data,
      photos: photos.length > 0 ? photos : existingPhotos,
      agent: req.user._id,
      updatedAt: new Date()
    });
    
    res.status(201).json({ success: true, property });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @PUT /api/properties/:id
router.put('/:id', protect, agentOrAdmin, upload.array('photos', 10), async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    
    if (property.agent.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this property' });
    }
    
    const data = JSON.parse(req.body.data || JSON.stringify(req.body));
    
    if (req.files && req.files.length > 0) {
      const newPhotos = req.files.map((f, i) => ({
        url: '/uploads/properties/' + path.basename(f.path),
        caption: '',
        isPrimary: false
      }));
      data.photos = [...(data.photos || property.photos), ...newPhotos];
    }
    
    data.updatedAt = new Date();
    
    const updated = await Property.findByIdAndUpdate(req.params.id, data, { new: true })
      .populate('agent', 'name email phone');
    
    res.json({ success: true, property: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @DELETE /api/properties/:id
router.delete('/:id', protect, agentOrAdmin, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    
    if (property.agent.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    await Property.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Property deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/properties/:id/enquire - Lead capture
router.post('/:id/enquire', async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate('agent');
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    
    const { name, email, phone, message } = req.body;
    
    const lead = await Lead.create({
      name, email, phone, message,
      property: property._id,
      agent: property.agent._id,
      source: 'website',
      stage: 'new'
    });
    
    // Increment enquiry count
    await Property.findByIdAndUpdate(req.params.id, { $inc: { enquiriesCount: 1 } });
    
    // Add in-app notification to agent
    await User.findByIdAndUpdate(property.agent._id, {
      $push: {
        notifications: {
          message: `New enquiry from ${name} for "${property.title}"`,
          type: 'lead',
          link: `/leads/${lead._id}`,
          createdAt: new Date()
        }
      }
    });
    
    // Send email notification (non-blocking)
    const { sendLeadNotificationEmail } = require('../utils/emailService');
    sendLeadNotificationEmail(property.agent, lead, property).catch(console.error);
    
    res.status(201).json({ success: true, message: 'Enquiry submitted successfully', leadId: lead._id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
