const { body } = require('express-validator');

exports.create = [
  body('package_id').isInt().withMessage('Valid package is required'),
  body('adults').optional().isInt({ min: 1 }).toInt(),
  body('children').optional().isInt({ min: 0 }).toInt(),
  body('travel_date').notEmpty().withMessage('Travel date is required').isDate(),
  body('special_request').optional().trim().isLength({ max: 1000 }),
];
