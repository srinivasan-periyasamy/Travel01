const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const { create } = require('../validators/bookingValidators');

router.use(authMiddleware);

router.post('/', create, bookingController.create);
router.get('/', bookingController.myBookings);
router.get('/:id', bookingController.getOne);

module.exports = router;
