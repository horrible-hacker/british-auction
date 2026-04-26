const express = require('express');
const router = express.Router();
const { submitBid, listBids } = require('../controllers/bidController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.post('/', authenticate, requireRole('supplier'), submitBid);
router.get('/:rfq_id', authenticate, listBids);

module.exports = router;