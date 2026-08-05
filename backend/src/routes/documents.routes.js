const path = require('node:path');
const fs = require('node:fs');
const express = require('express');
const multer = require('multer');

const documentsController = require('../controllers/documents.controller');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const storagePath = path.resolve(__dirname, '../../storage');
    fs.mkdirSync(storagePath, { recursive: true });
    cb(null, storagePath);
  },
  filename: (req, file, cb) => {
    const uniquePrefix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const sanitizedName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${uniquePrefix}-${sanitizedName}`);
  },
});

const upload = multer({ storage });

router.post('/upload', upload.single('file'), documentsController.uploadDocument);
router.get('/documents', documentsController.listDocuments);
router.get('/documents/:id/download', documentsController.downloadDocument);

module.exports = router;