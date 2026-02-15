const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { register, login, verifyOtp, resendOtp } = require('../validators/authValidators');

router.post('/register', register, authController.register);
router.post('/login', login, authController.login);
router.post('/verify-otp', verifyOtp, authController.verifyOtp);
router.post('/resend-otp', resendOtp, authController.resendOtp);
router.get('/me', authMiddleware, authController.me);

module.exports = router;
