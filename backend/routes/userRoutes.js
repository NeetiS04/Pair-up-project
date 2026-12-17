const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateUserProfile,
  getPartnerMatches,
  getAllUsers,
  deleteUserAccount,
} = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

router.get('/', getAllUsers);
router.get('/matches', protect, getPartnerMatches);
router.route('/profile').put(protect, updateUserProfile).delete(protect, deleteUserAccount);
router.get('/:id', optionalAuth, getUserProfile);

module.exports = router;
