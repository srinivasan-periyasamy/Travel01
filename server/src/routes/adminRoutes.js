const express = require('express');
const path = require('path');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { uploadPackageImage } = require('../middleware/upload');
const packageController = require('../controllers/packageController');
const adminController = require('../controllers/adminController');
const { create: packageCreateValidator, update: packageUpdateValidator } = require('../validators/packageValidators');

router.use(authMiddleware);
router.use(adminMiddleware);

// Dashboard
router.get('/dashboard', adminController.dashboard);

// Package management
router.get('/packages', packageController.adminList);
router.post('/packages', uploadPackageImage.single('image'), packageCreateValidator, packageController.adminCreate);
router.put('/packages/:id', uploadPackageImage.single('image'), packageUpdateValidator, packageController.adminUpdate);
router.delete('/packages/:id', packageController.adminDelete);

// Booking management
router.get('/bookings', adminController.bookings);
router.get('/bookings/export', adminController.exportBookingsCsv);
router.post('/bookings/:id/confirm', adminController.confirmBooking);
router.post('/bookings/:id/cancel', adminController.cancelBooking);

// User management
router.get('/users', adminController.users);
router.patch('/users/:id/active', adminController.setUserActive);
router.patch('/users/:id/role', adminController.setUserRole);

// Mark booking completed (sends trip completed email)
router.post('/bookings/:id/complete', adminController.completeBooking);

module.exports = router;
