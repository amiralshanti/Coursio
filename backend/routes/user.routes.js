const router = require('express').Router();
const { getUsers, getUser, getPublicProfile, getInstructors, updateUser, deleteUser, updateProfile, changePassword, submitInstructorApplication, getMyInstructorApplication } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const { upload } = require('../middleware/upload.middleware');

router.put('/profile', protect, updateProfile);
router.put('/password', protect, changePassword);
router.post('/instructor-application', protect, upload.single('proof'), submitInstructorApplication);
router.get('/instructor-application', protect, getMyInstructorApplication);
router.get('/instructors', getInstructors); // public directory — must precede '/:id'
router.get('/', protect, authorize('admin'), getUsers);
router.get('/:id/profile', getPublicProfile);
router.get('/:id', protect, authorize('admin'), getUser);
router.put('/:id', protect, authorize('admin'), updateUser);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
