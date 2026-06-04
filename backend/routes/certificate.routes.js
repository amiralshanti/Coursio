const router = require('express').Router();
const { getMyCertificates, getCertificate, verifyCertificate } = require('../controllers/certificate.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/my', protect, getMyCertificates);
router.get('/verify/:certId', verifyCertificate);
router.get('/:certId', protect, getCertificate);

module.exports = router;
