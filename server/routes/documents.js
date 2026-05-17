const express = require('express');
const router = express.Router();
const Document = require('../models/Document');
const { protect, agentOrAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

// @GET /api/documents
router.get('/', protect, async (req, res) => {
  try {
    const { lead, property, category } = req.query;
    const query = {};
    
    if (req.user.role !== 'admin') {
      query.$or = [
        { uploadedBy: req.user._id },
        { sharedWith: req.user._id }
      ];
    }
    if (lead) query.lead = lead;
    if (property) query.property = property;
    if (category) query.category = category;
    
    const documents = await Document.find(query)
      .populate('uploadedBy', 'name email')
      .populate('lead', 'name email')
      .populate('property', 'title')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, documents });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/documents/upload
router.post('/upload', protect, upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const { name, category, lead, property, description } = req.body;
    
    const document = await Document.create({
      name: name || req.file.originalname,
      originalName: req.file.originalname,
      fileUrl: '/uploads/documents/' + path.basename(req.file.path),
      fileType: path.extname(req.file.originalname).replace('.', '').toUpperCase(),
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      category: category || 'other',
      lead: lead || undefined,
      property: property || undefined,
      description,
      uploadedBy: req.user._id
    });
    
    await document.populate('uploadedBy', 'name email');
    res.status(201).json({ success: true, document });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/documents/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('uploadedBy', 'name email')
      .populate('lead', 'name')
      .populate('property', 'title');
    
    if (!document) return res.status(404).json({ success: false, message: 'Document not found' });
    res.json({ success: true, document });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @DELETE /api/documents/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) return res.status(404).json({ success: false, message: 'Document not found' });
    
    if (document.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    // Delete file from disk
    const filePath = path.join(__dirname, '../../', document.fileUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    
    await Document.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Document deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
