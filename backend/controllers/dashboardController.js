const Activity = require('../models/Activity');
const PartnerRequest = require('../models/PartnerRequest');
const Notification = require('../models/Notification');
const Message = require('../models/Message');

// @desc    Get aggregated dashboard data for logged-in user
// @route   GET /api/dashboard
// @access  Private
const getDashboardData = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      createdActivities,
      joinedActivities,
      sentRequests,
      receivedRequests,
      notifications,
      unreadMessagesCount,
    ] = await Promise.all([
      Activity.find({ creator: userId })
        .sort({ date: 1 })
        .populate('creator', 'name profilePicture location')
        .populate('participants', 'name profilePicture'),
      Activity.find({
        participants: userId,
        creator: { $ne: userId },
      })
        .sort({ date: 1 })
        .populate('creator', 'name profilePicture location averageRating')
        .populate('participants', 'name profilePicture'),
      PartnerRequest.find({ sender: userId })
        .sort({ createdAt: -1 })
        .populate('receiver', 'name profilePicture location interests averageRating')
        .populate('activity', 'title category'),
      PartnerRequest.find({ receiver: userId })
        .sort({ createdAt: -1 })
        .populate('sender', 'name profilePicture location interests averageRating')
        .populate('activity', 'title category'),
      Notification.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(20)
        .populate('relatedUser', 'name profilePicture'),
      Message.countDocuments({ receiver: userId, read: false }),
    ]);

    const acceptedPartnersCount =
      sentRequests.filter((r) => r.status === 'accepted').length +
      receivedRequests.filter((r) => r.status === 'accepted').length;

    res.json({
      success: true,
      stats: {
        createdCount: createdActivities.length,
        joinedCount: joinedActivities.length,
        sentRequestsCount: sentRequests.length,
        receivedRequestsCount: receivedRequests.length,
        pendingReceivedCount: receivedRequests.filter((r) => r.status === 'pending').length,
        acceptedPartnersCount,
        unreadNotificationsCount: notifications.filter((n) => !n.read).length,
        unreadMessagesCount,
      },
      createdActivities,
      joinedActivities,
      sentRequests,
      receivedRequests,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark a single notification as read
// @route   PUT /api/dashboard/notifications/:id/read
// @access  Private
const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!notification) {
      res.status(404);
      throw new Error('Notification not found');
    }

    notification.read = true;
    await notification.save();

    res.json({
      success: true,
      notification,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/dashboard/notifications/read-all
// @access  Private
const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, read: false },
      { $set: { read: true } }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardData,
  markNotificationRead,
  markAllNotificationsRead,
};
