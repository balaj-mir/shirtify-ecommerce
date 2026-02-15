const express = require('express');
const router = express.Router();
const {
    register,
    login,
    getCurrentUser,
    updateDetails,
    getAllUsers,
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getCurrentUser);
router.put('/updatedetails', protect, updateDetails);
router.get('/users', protect, authorize('admin'), getAllUsers);

module.exports = router;
