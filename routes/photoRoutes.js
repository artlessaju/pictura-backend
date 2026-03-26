const express = require('express');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;
const Photo = require('../models/Photo');

const router = express.Router();

// --- 1. CLOUDINARY CONFIGURATION ---
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'pictura_authentic', 
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
  },
});

const upload = multer({ storage: storage });

// --- 2. THE CLOUD UPLOAD ROUTE ---
// --- 2. THE CLOUD UPLOAD ROUTE (BULLETPROOF VERSION) ---
router.post('/upload', function (req, res) {
  // 1. Manually run the Multer/Cloudinary upload FIRST
  upload.single('image')(req, res, async function (cloudinaryErr) {
    
    // If Cloudinary fails, intercept it and print the REAL error!
    if (cloudinaryErr) {
      console.error("\n❌ CLOUDINARY ERROR TRAPPED ❌");
      console.error(cloudinaryErr.message || cloudinaryErr);
      console.error("--------------------------------\n");
      return res.status(500).json({ message: 'Cloudinary rejected the upload.' });
    }

    // 2. If Cloudinary succeeds, we move on to MongoDB
    try {
      if (!req.file) return res.status(400).json({ message: 'No image file provided.' });

      const newPhoto = new Photo({
        title: req.body.title || 'Authentic Capture',
        photographerName: req.body.photographerName || 'Verified Artist',
        imageUrl: req.file.path, // This is the URL Cloudinary just gave us
        cameraMake: req.body.cameraMake,
        cameraModel: req.body.cameraModel,
        exposureTime: req.body.exposureTime,
        iso: req.body.iso,
        status: 'Pending'
      });

      const savedPhoto = await newPhoto.save();
      res.status(201).json({ message: 'Upload Success', photo: savedPhoto });
      
    } catch (dbError) {
      console.error("\n❌ DATABASE ERROR TRAPPED ❌");
      console.error(dbError.message);
      console.error("------------------------------\n");
      res.status(500).json({ message: 'Database failed to save the photo.' });
    }
  });
});

// --- 3. GET PENDING PHOTOS ---
router.get('/pending', async (req, res) => {
  try {
    const pendingPhotos = await Photo.find({ status: 'Pending' }).sort({ createdAt: -1 });
    res.status(200).json(pendingPhotos);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch pending photos.' });
  }
});

// --- 4. GET APPROVED PHOTOS ---
router.get('/approved', async (req, res) => {
  try {
    const approvedPhotos = await Photo.find({ status: 'Approved' }).sort({ createdAt: -1 });
    res.status(200).json(approvedPhotos);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch approved photos.' });
  }
});

// --- 5. UPDATE STATUS ---
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }

    const updatedPhoto = await Photo.findByIdAndUpdate(
      req.params.id, 
      { status: status }, 
      { new: true }
    );

    if (!updatedPhoto) return res.status(404).json({ message: 'Photo not found.' });
    res.status(200).json({ message: `Photo ${status}`, photo: updatedPhoto });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update photo status.' });
  }
});

// --- 6. DELETE A PHOTO ---
router.delete('/:id', async (req, res) => {
  try {
    const deletedPhoto = await Photo.findByIdAndDelete(req.params.id);
    
    if (!deletedPhoto) {
      return res.status(404).json({ message: 'Photo not found in database.' });
    }

    res.status(200).json({ message: 'Photo permanently deleted.' });
  } catch (error) {
    console.error("Delete Route Error:", error);
    res.status(500).json({ message: 'Server error while deleting photo.' });
  }
});

module.exports = router;