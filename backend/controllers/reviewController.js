const Review = require('../models/Review');
const User = require('../models/User');
const Activity = require('../models/Activity');
const PartnerRequest = require('../models/PartnerRequest');
const createNotification = require('../utils/createNotification');

// @desc    Create a review for a partner after accepted request or shared activity
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { revieweeId, activityId, rating, comment } = req.body;

    if (!revieweeId || !rating || !comment) {
      res.status(400);
      throw new Error('Please provide partner, rating, and comment');
    }

    if (revieweeId === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot review yourself');
    }

    const reviewee = await User.findById(revieweeId);
    if (!reviewee) {
      res.status(404);
      throw new Error('Partner user not found');
    }

    // Verify user is connected as an accepted partner or shared a completed/joined activity
    const acceptedPartner = await PartnerRequest.findOne({
      status: 'accepted',
      $or: [
        { sender: req.user._id, receiver: revieweeId },
        { sender: revieweeId, receiver: req.user._id },
      ],
    });

    const sharedCompletedActivity = await Activity.findOne({
      ...(activityId ? { _id: activityId } : {}),
      status: 'completed',
      participants: { $all: [req.user._id, revieweeId] },
    });

    if (!acceptedPartner && !sharedCompletedActivity) {
      res.status(403);
      throw new Error(
        'You can only review partners after an accepted partner request or shared activity'
      );
    }

    const duplicateFilter = {
      reviewer: req.user._id,
      reviewee: revieweeId,
      activity: activityId || null,
    };

    const existingReview = await Review.findOne(duplicateFilter);
    if (existingReview) {
      res.status(400);
      throw new Error('You have already submitted a review for this partner/activity');
    }

    const review = await Review.create({
      reviewer: req.user._id,
      reviewee: revieweeId,
      activity: activityId || null,
      rating: Number(rating),
      comment,
    });

    // Recalculate reviewee average rating and review count
    const stats = await Review.aggregate([
      { $match: { reviewee: reviewee._id } },
      {
        $group: {
          _id: '$reviewee',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      reviewee.averageRating = Math.round(stats[0].avgRating * 10) / 10;
      reviewee.reviewCount = stats[0].count;
      await reviewee.save();
    }

    await createNotification({
      user: revieweeId,
      type: 'new_review',
      title: 'New Partner Review',
      message: `${req.user.name} left you a ${rating}-star review.`,
      link: `/profile/${revieweeId}`,
      relatedUser: req.user._id,
    });

    const populated = await Review.findById(review._id)
      .populate('reviewer', 'name profilePicture location')
      .populate('activity', 'title category');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review: populated,
      averageRating: reviewee.averageRating,
      reviewCount: reviewee.reviewCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for a user
// @route   GET /api/reviews/user/:userId
// @access  Public
const getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .sort({ createdAt: -1 })
      .populate('reviewer', 'name profilePicture location')
      .populate('activity', 'title category');

    res.json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getUserReviews,
};
