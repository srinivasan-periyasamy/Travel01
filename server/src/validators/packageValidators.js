const { body } = require('express-validator');

const packageFields = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 255 }),
  body('location_from').trim().notEmpty().withMessage('From location is required').isLength({ max: 255 }),
  body('location_to').trim().notEmpty().withMessage('To location is required').isLength({ max: 255 }),
  body('description').optional().trim(),
  body('itinerary').optional(),
  body('travel_mode').optional().trim().isLength({ max: 100 }),
  body('hotel_info').optional().trim(),
  body('base_price').optional().isFloat({ min: 0 }).toFloat(),
  body('discount_percentage').optional().isFloat({ min: 0, max: 100 }).toFloat(),
  body('max_seats').optional().isInt({ min: 0 }).toInt(),
  body('is_active').optional().isBoolean().toBoolean(),
];

exports.create = packageFields;
exports.update = [
  body('title').optional().trim().notEmpty().isLength({ max: 255 }),
  body('location_from').optional().trim().isLength({ max: 255 }),
  body('location_to').optional().trim().isLength({ max: 255 }),
  body('description').optional().trim(),
  body('itinerary').optional(),
  body('travel_mode').optional().trim().isLength({ max: 100 }),
  body('hotel_info').optional().trim(),
  body('base_price').optional().isFloat({ min: 0 }).toFloat(),
  body('discount_percentage').optional().isFloat({ min: 0, max: 100 }).toFloat(),
  body('max_seats').optional().isInt({ min: 0 }).toInt(),
  body('is_active').optional().isBoolean().toBoolean(),
];
