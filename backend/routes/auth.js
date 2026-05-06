const express = require('express');
const authMiddleware = require('../middleware/auth');
const { signup, login, getProfile, updateProfile, savePushToken } = require('../controllers/authController');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', authMiddleware, getProfile);
router.put('/me', authMiddleware, updateProfile);
router.post('/push-token', authMiddleware, savePushToken);

module.exports = router;

