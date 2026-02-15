const express = require('express');
const router = express.Router();
const packageController = require('../controllers/packageController');

router.get('/', packageController.list);
router.get('/:id', packageController.getOne);

module.exports = router;
