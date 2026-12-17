const Activity = require('../models/Activity');
const PartnerRequest = require('../models/PartnerRequest');
const createNotification = require('../utils/createNotification');

const normalizeDateInput = (dateValue) => {
  if (!dateValue) return dateValue;
  if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue.trim())) {
    return new Date(`${dateValue.trim()}T12:00:00.000Z`);
  }
  return new Date(dateValue);
};

// @desc    Get all activities with search & filtering
// @route   GET /api/activities
// @access  Public
const getActivities = async (req, res, next) => {
  try {
    const { search, category, location, date, status, limit } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (date) {
      const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(date.trim())
        ? date.trim()
        : new Date(date).toISOString().split('T')[0];
      const start = new Date(`${dateStr}T00:00:00.000Z`);
      const end = new Date(`${dateStr}T23:59:59.999Z`);
      filter.date = { $gte: start, $lte: end };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    let query = Activity.find(filter)
      .populate('creator', 'name profilePicture location averageRating reviewCount')
      .populate('participants', 'name profilePicture location')
      .sort({ date: 1, createdAt: -1 });

    if (limit) {
      query = query.limit(Number(limit));
    }

    const activities = await query;

    res.json({
      success: true,
      count: activities.length,
      activities,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single activity by ID
// @route   GET /api/activities/:id
// @access  Public
const getActivityById = async (req, res, next) => {
  try {
    const activity = await Activity.findById(req.params.id)
      .populate(
        'creator',
        'name profilePicture bio location interests experienceLevel averageRating reviewCount'
      )
      .populate('participants', 'name profilePicture location experienceLevel averageRating');

    if (!activity) {
      res.status(404);
      throw new Error('Activity not found');
    }

    let creatorRelationship = 'none';
    if (req.user && activity.creator && activity.creator._id.toString() !== req.user._id.toString()) {
      const existingReq = await PartnerRequest.findOne({
        $or: [
          { sender: req.user._id, receiver: activity.creator._id },
          { sender: activity.creator._id, receiver: req.user._id },
        ],
      }).sort({ createdAt: -1 });

      if (existingReq) {
        if (existingReq.status === 'accepted') {
          creatorRelationship = 'accepted';
        } else if (existingReq.status === 'rejected') {
          creatorRelationship =
            existingReq.sender.toString() === req.user._id.toString()
              ? 'rejected_by_them'
              : 'rejected_by_me';
        } else if (existingReq.sender.toString() === req.user._id.toString()) {
          creatorRelationship = 'pending_sent';
        } else {
          creatorRelationship = 'pending_received';
        }
      }
    }

    res.json({
      success: true,
      activity,
      creatorRelationship,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new activity
// @route   POST /api/activities
// @access  Private
const createActivity = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      location,
      date,
      time,
      maxParticipants,
      experienceLevel,
      budget,
    } = req.body;

    if (!title || !description || !category || !location || !date || !time || !maxParticipants) {
      res.status(400);
      throw new Error('Please complete all required activity fields');
    }

    const activity = await Activity.create({
      title,
      description,
      category,
      location,
      date: normalizeDateInput(date),
      time,
      maxParticipants: Number(maxParticipants),
      participants: [req.user._id],
      experienceLevel: experienceLevel || 'Any',
      budget: budget || 'Free',
      creator: req.user._id,
    });

    const populated = await Activity.findById(activity._id)
      .populate('creator', 'name profilePicture location averageRating reviewCount')
      .populate('participants', 'name profilePicture location');

    res.status(201).json({
      success: true,
      message: 'Activity created successfully',
      activity: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an activity
// @route   PUT /api/activities/:id
// @access  Private (creator only)
const updateActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      res.status(404);
      throw new Error('Activity not found');
    }

    if (activity.creator.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only the activity creator can update this activity');
    }

    const updatableFields = [
      'title',
      'description',
      'category',
      'location',
      'date',
      'time',
      'maxParticipants',
      'experienceLevel',
      'budget',
      'status',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'maxParticipants') {
          activity[field] = Number(req.body[field]);
        } else if (field === 'date') {
          activity[field] = normalizeDateInput(req.body[field]);
        } else {
          activity[field] = req.body[field];
        }
      }
    });

    if (activity.maxParticipants < activity.participants.length) {
      res.status(400);
      throw new Error(
        `Maximum participants cannot be less than current participants (${activity.participants.length})`
      );
    }

    await activity.save();

    const updated = await Activity.findById(activity._id)
      .populate('creator', 'name profilePicture location averageRating reviewCount')
      .populate('participants', 'name profilePicture location');

    res.json({
      success: true,
      message: 'Activity updated successfully',
      activity: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an activity
// @route   DELETE /api/activities/:id
// @access  Private (creator only)
const deleteActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      res.status(404);
      throw new Error('Activity not found');
    }

    if (activity.creator.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only the activity creator can delete this activity');
    }

    await activity.deleteOne();

    res.json({
      success: true,
      message: 'Activity deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Join an activity
// @route   POST /api/activities/:id/join
// @access  Private
const joinActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      res.status(404);
      throw new Error('Activity not found');
    }

    if (activity.status !== 'upcoming') {
      res.status(400);
      throw new Error(`Cannot join an activity that is ${activity.status}`);
    }

    const alreadyJoined = activity.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );

    if (alreadyJoined) {
      res.status(400);
      throw new Error('You have already joined this activity');
    }

    if (activity.participants.length >= activity.maxParticipants) {
      res.status(400);
      throw new Error('This activity has reached its maximum participants');
    }

    activity.participants.push(req.user._id);
    await activity.save();

    if (activity.creator.toString() !== req.user._id.toString()) {
      await createNotification({
        user: activity.creator,
        type: 'activity_joined',
        title: 'New Participant Joined',
        message: `${req.user.name} joined your activity "${activity.title}".`,
        link: `/activities/${activity._id}`,
        relatedUser: req.user._id,
      });
    }

    const updated = await Activity.findById(activity._id)
      .populate(
        'creator',
        'name profilePicture bio location interests experienceLevel averageRating reviewCount'
      )
      .populate('participants', 'name profilePicture location experienceLevel averageRating');

    res.json({
      success: true,
      message: 'Successfully joined the activity!',
      activity: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Leave an activity
// @route   POST /api/activities/:id/leave
// @access  Private
const leaveActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      res.status(404);
      throw new Error('Activity not found');
    }

    if (activity.creator.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('Creators cannot leave their own activity. You can edit or delete it instead.');
    }

    const isParticipant = activity.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      res.status(400);
      throw new Error('You are not a participant of this activity');
    }

    activity.participants = activity.participants.filter(
      (p) => p.toString() !== req.user._id.toString()
    );
    await activity.save();

    const updated = await Activity.findById(activity._id)
      .populate(
        'creator',
        'name profilePicture bio location interests experienceLevel averageRating reviewCount'
      )
      .populate('participants', 'name profilePicture location experienceLevel averageRating');

    res.json({
      success: true,
      message: 'You have left the activity',
      activity: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
  joinActivity,
  leaveActivity,
};
