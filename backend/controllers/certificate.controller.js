const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Certificate = require('../models/Certificate');

exports.getMyCertificates = asyncHandler(async (req, res) => {
  const certificates = await Certificate.find({ student: req.user._id })
    .populate('course', 'title thumbnail')
    .sort('-issuedAt');
  res.json({ success: true, data: certificates });
});

exports.getCertificate = asyncHandler(async (req, res) => {
  const certificate = await Certificate.findOne({
    certificateId: req.params.certId
  }).populate('course', 'title thumbnail').populate('student', 'name');

  if (!certificate) throw new ApiError('Certificate not found', 404);
  res.json({ success: true, data: certificate });
});

exports.verifyCertificate = asyncHandler(async (req, res) => {
  const certificate = await Certificate.findOne({ certificateId: req.params.certId })
    .populate('course', 'title')
    .populate('student', 'name');

  if (!certificate) {
    return res.json({ success: true, valid: false });
  }

  res.json({
    success: true,
    valid: true,
    data: {
      studentName: certificate.studentName,
      courseTitle: certificate.courseTitle,
      instructorName: certificate.instructorName,
      issuedAt: certificate.issuedAt,
      certificateId: certificate.certificateId
    }
  });
});
