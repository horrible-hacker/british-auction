const express = require('express');
const router = express.Router();
const { createRFQ, listRFQs, getRFQ } = require('../controllers/rfqController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.post('/', authenticate, requireRole('buyer'), createRFQ);
router.get('/', authenticate, listRFQs);
router.get('/:id', authenticate, getRFQ);

module.exports = router;