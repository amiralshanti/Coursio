const router = require('express').Router();
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const {
  quickCreate,
  browseAll,
  createGroupSession,
  getInstructorGroupSessions,
  getAvailableGroupSessions,
  cancelGroupSession,
} = require('../controllers/groupSession.controller');

router.post('/quick', protect, authorize('instructor', 'admin'), quickCreate);
router.get('/browse', browseAll); // public
router.post('/', protect, authorize('instructor', 'admin'), createGroupSession);
router.get('/me', protect, authorize('instructor', 'admin'), getInstructorGroupSessions);
router.get('/instructor/:instructorId', getAvailableGroupSessions); // public
router.delete('/:id', protect, authorize('instructor', 'admin'), cancelGroupSession);

module.exports = router;
