const express = require('express');
const router = express.Router();
const {
  sendPartnerRequest,
  getPartnerRequests,
  respondToRequest,
  cancelRequest,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').get(getPartnerRequests).post(sendPartnerRequest);
router.route('/:id').put(respondToRequest).delete(cancelRequest);

module.exports = router;
