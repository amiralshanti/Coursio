const router = require('express').Router();
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const { body } = require('express-validator');
const { validate } = require('../utils/validators');
const {
  getInstructorSessionTypes,
  getMySessionTypes,
  createSessionType,
  updateSessionType,
  deleteSessionType,
} = require('../controllers/sessionType.controller');

const validateCreate = [
  body('title').trim().notEmpty().isLength({ max: 120 }),
  body('mode').isIn(['one_on_one', 'group']),
  body('durationMinutes').isInt({ min: 15, max: 240 }),
  body('price').isFloat({ min: 0 }),
];

router.get('/instructor/:instructorId', getInstructorSessionTypes);
router.get('/me', protect, authorize('instructor', 'admin'), getMySessionTypes);
router.post('/', protect, authorize('instructor', 'admin'), validateCreate, validate, createSessionType);
router.patch('/:id', protect, authorize('instructor', 'admin'), updateSessionType);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteSessionType);

module.exports = router;
