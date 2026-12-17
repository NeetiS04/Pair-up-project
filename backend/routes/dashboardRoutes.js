const express = require('express');
const router = express.Router();
const {
  getDashboardData,
  markNotificationRead,
  markAllNotificationsRead,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getDashboardData);
router.put('/notifications/read-all', markAllNotificationsRead);
router.put('/notifications/:id/read', markNotificationRead);

module.exports = router;
