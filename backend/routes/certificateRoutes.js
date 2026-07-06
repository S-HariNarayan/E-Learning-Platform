const express = require('express');
const router = express.Router();
const { getMyCertificates, downloadCertificate, verifyCertificate } = require('../controllers/certificateController');
const { protect } = require('../middleware/auth');

router.get('/my', protect, getMyCertificates);
router.get('/verify/:certId', verifyCertificate);
router.get('/:id/download', protect, downloadCertificate);

module.exports = router;
