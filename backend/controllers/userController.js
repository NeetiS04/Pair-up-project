const User = require('../models/User');
const Activity = require('../models/Activity');
const PartnerRequest = require('../models/PartnerRequest');
const Review = require('../models/Review');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const { sanitizeUser } = require('./authController');

// @desc    Get user profile by ID with activities and reviews
// @route   GET /api/users/:id
// @access  Public (optionalAuth for relationship status)
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const [createdActivities, reviews] = await Promise.all([
      Activity.find({ creator: user._id })
        .sort({ date: 1 })
        .populate('creator', 'name profilePicture location averageRating'),
      Review.find({ reviewee: user._id })
        .sort({ createdAt: -1 })
        .populate('reviewer', 'name profilePicture location')
        .populate('activity', 'title category'),
    ]);

    let relationshipStatus = 'none';
    let requestId = null;

    if (req.user && req.user._id.toString() !== user._id.toString()) {
      const existingReq = await PartnerRequest.findOne({
        $or: [
          { sender: req.user._id, receiver: user._id },
          { sender: user._id, receiver: req.user._id },
        ],
      }).sort({ createdAt: -1 });

      if (existingReq) {
        requestId = existingReq._id;
        if (existingReq.status === 'accepted') {
          relationshipStatus = 'accepted';
        } else if (existingReq.status === 'rejected') {
          relationshipStatus =
            existingReq.sender.toString() === req.user._id.toString()
              ? 'rejected_by_them'
              : 'rejected_by_me';
        } else if (existingReq.sender.toString() === req.user._id.toString()) {
          relationshipStatus = 'pending_sent';
        } else {
          relationshipStatus = 'pending_received';
        }
      }
    }

    res.json({
      success: true,
      user: sanitizeUser(user),
      createdActivities,
      reviews,
      relationshipStatus,
      requestId,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged-in user's profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const {
      name,
      profilePicture,
      bio,
      location,
      interests,
      skills,
      experienceLevel,
      availability,
      preferences,
    } = req.body;

    if (name !== undefined) user.name = name.trim();
    if (profilePicture !== undefined) user.profilePicture = profilePicture;
    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location.trim();
    if (Array.isArray(interests)) {
      user.interests = interests.map((item) => item.trim()).filter(Boolean);
    }
    if (Array.isArray(skills)) {
      user.skills = skills.map((item) => item.trim()).filter(Boolean);
    }
    if (experienceLevel !== undefined) user.experienceLevel = experienceLevel;
    if (Array.isArray(availability)) {
      user.availability = availability.map((item) => item.trim()).filter(Boolean);
    }
    if (preferences && typeof preferences === 'object') {
      user.preferences = {
        groupSize: preferences.groupSize || user.preferences?.groupSize || 'Any',
        partnerVibe:
          preferences.partnerVibe !== undefined
            ? preferences.partnerVibe
            : user.preferences?.partnerVibe || 'Friendly & Consistent',
        lookingFor:
          preferences.lookingFor !== undefined
            ? preferences.lookingFor
            : user.preferences?.lookingFor || 'Activity partners & new friends',
      };
    }

    const updatedUser = await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Recommend matching partners based on interests, location, and availability
// @route   GET /api/users/matches
// @access  Private
const getPartnerMatches = async (req, res, next) => {
  try {
    const { search, interest, location, availability, experienceLevel } = req.query;
    const currentUser = await User.findById(req.user._id);

    const filter = { _id: { $ne: req.user._id } };

    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }
    if (experienceLevel && experienceLevel !== 'All') {
      filter.experienceLevel = experienceLevel;
    }
    if (interest && interest !== 'All') {
      filter.interests = { $elemMatch: { $regex: interest, $options: 'i' } };
    }
    if (availability && availability !== 'All') {
      filter.availability = { $elemMatch: { $regex: availability, $options: 'i' } };
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { interests: { $elemMatch: { $regex: search, $options: 'i' } } },
        { skills: { $elemMatch: { $regex: search, $options: 'i' } } },
      ];
    }

    const candidates = await User.find(filter).select('-password');

    const requests = await PartnerRequest.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    });

    const requestMap = new Map();
    requests.forEach((r) => {
      const otherId =
        r.sender.toString() === req.user._id.toString()
          ? r.receiver.toString()
          : r.sender.toString();

      let status = 'none';
      if (r.status === 'accepted') status = 'accepted';
      else if (r.status === 'rejected') {
        status =
          r.sender.toString() === req.user._id.toString()
            ? 'rejected_by_them'
            : 'rejected_by_me';
      } else if (r.sender.toString() === req.user._id.toString()) {
        status = 'pending_sent';
      } else {
        status = 'pending_received';
      }

      requestMap.set(otherId, { status, requestId: r._id });
    });

    const myInterests = (currentUser.interests || []).map((i) => i.toLowerCase());
    const myAvailability = (currentUser.availability || []).map((a) => a.toLowerCase());
    const myLocation = (currentUser.location || '').toLowerCase().trim();

    const scoredCandidates = candidates.map((candidate) => {
      const candInterests = (candidate.interests || []).map((i) => i.toLowerCase());
      const sharedInterests = (candidate.interests || []).filter((i) =>
        myInterests.includes(i.toLowerCase())
      );

      const candAvailability = (candidate.availability || []).map((a) => a.toLowerCase());
      const sharedAvailability = (candidate.availability || []).filter((a) =>
        myAvailability.includes(a.toLowerCase())
      );

      const candLocation = (candidate.location || '').toLowerCase().trim();
      const sameLocation =
        myLocation &&
        candLocation &&
        (candLocation.includes(myLocation) || myLocation.includes(candLocation));

      // Compute weighted compatibility score out of 100
      let score = 20; // base score
      if (myInterests.length > 0 && candInterests.length > 0) {
        const interestRatio =
          sharedInterests.length / Math.max(1, Math.min(myInterests.length, candInterests.length));
        score += Math.min(45, Math.round(interestRatio * 45));
      } else if (sharedInterests.length > 0) {
        score += 30;
      }

      if (sameLocation) {
        score += 20;
      }

      if (sharedAvailability.length > 0) {
        score += Math.min(15, sharedAvailability.length * 7);
      }

      score = Math.min(99, score);

      const rel = requestMap.get(candidate._id.toString()) || {
        status: 'none',
        requestId: null,
      };

      return {
        ...sanitizeUser(candidate),
        matchScore: score,
        sharedInterests,
        sharedAvailability,
        sameLocation: Boolean(sameLocation),
        relationshipStatus: rel.status,
        requestId: rel.requestId,
      };
    });

    scoredCandidates.sort((a, b) => b.matchScore - a.matchScore);

    res.json({
      success: true,
      count: scoredCandidates.length,
      matches: scoredCandidates,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Browse community users publicly (used if not logged in or general directory)
// @route   GET /api/users
// @access  Public
const getAllUsers = async (req, res, next) => {
  try {
    const { search, interest, location } = req.query;
    const filter = {};
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (interest && interest !== 'All') {
      filter.interests = { $elemMatch: { $regex: interest, $options: 'i' } };
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
        { interests: { $elemMatch: { $regex: search, $options: 'i' } } },
      ];
    }

    const users = await User.find(filter).select('-password').sort({ averageRating: -1 });
    res.json({
      success: true,
      count: users.length,
      users: users.map(sanitizeUser),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete logged-in user's account and associated data
// @route   DELETE /api/users/profile
// @access  Private
const deleteUserAccount = async (req, res, next) => {
  try {
    const userId = req.user._id;

    await Promise.all([
      Activity.deleteMany({ creator: userId }),
      Activity.updateMany({ participants: userId }, { $pull: { participants: userId } }),
      PartnerRequest.deleteMany({ $or: [{ sender: userId }, { receiver: userId }] }),
      Review.deleteMany({ $or: [{ reviewer: userId }, { reviewee: userId }] }),
      Message.deleteMany({ $or: [{ sender: userId }, { receiver: userId }] }),
      Notification.deleteMany({ $or: [{ user: userId }, { relatedUser: userId }] }),
      User.findByIdAndDelete(userId),
    ]);

    res.json({
      success: true,
      message: 'Account and associated records deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  getPartnerMatches,
  getAllUsers,
  deleteUserAccount,
};
