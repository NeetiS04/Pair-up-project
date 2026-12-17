const PartnerRequest = require('../models/PartnerRequest');
const User = require('../models/User');
const createNotification = require('../utils/createNotification');

// @desc    Send a partner request
// @route   POST /api/requests
// @access  Private
const sendPartnerRequest = async (req, res, next) => {
  try {
    const { receiverId, activityId, message } = req.body;

    if (!receiverId) {
      res.status(400);
      throw new Error('Receiver ID is required');
    }

    if (receiverId === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot send a partner request to yourself');
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      res.status(404);
      throw new Error('Target user not found');
    }

    // Prevent duplicate requests (any existing request from sender->receiver, or active reverse request)
    const existingSent = await PartnerRequest.findOne({
      sender: req.user._id,
      receiver: receiverId,
    });

    if (existingSent) {
      res.status(400);
      if (existingSent.status === 'accepted') {
        throw new Error('You are already connected as partners with this user');
      }
      if (existingSent.status === 'pending') {
        throw new Error('You have already sent a pending partner request to this user');
      }
      throw new Error('A previous partner request to this user was already declined');
    }

    const existingReverse = await PartnerRequest.findOne({
      sender: receiverId,
      receiver: req.user._id,
      status: { $in: ['pending', 'accepted'] },
    });

    if (existingReverse) {
      res.status(400);
      if (existingReverse.status === 'accepted') {
        throw new Error('You are already connected as partners with this user');
      }
      throw new Error(
        'This user has already sent you a partner request. Check your received requests to accept it.'
      );
    }

    const partnerRequest = await PartnerRequest.create({
      sender: req.user._id,
      receiver: receiverId,
      activity: activityId || null,
      message: message || 'Hey! I would love to pair up for upcoming activities.',
      status: 'pending',
    });

    await createNotification({
      user: receiverId,
      type: 'partner_request',
      title: 'New Partner Request',
      message: `${req.user.name} sent you a partner request.`,
      link: '/requests',
      relatedUser: req.user._id,
    });

    const populated = await PartnerRequest.findById(partnerRequest._id)
      .populate('sender', 'name profilePicture location interests experienceLevel averageRating')
      .populate('receiver', 'name profilePicture location interests experienceLevel averageRating')
      .populate('activity', 'title category date');

    res.status(201).json({
      success: true,
      message: 'Partner request sent successfully',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get sent and received partner requests for logged-in user
// @route   GET /api/requests
// @access  Private
const getPartnerRequests = async (req, res, next) => {
  try {
    const [received, sent] = await Promise.all([
      PartnerRequest.find({ receiver: req.user._id })
        .sort({ createdAt: -1 })
        .populate(
          'sender',
          'name profilePicture bio location interests availability experienceLevel averageRating reviewCount'
        )
        .populate('activity', 'title category date location'),
      PartnerRequest.find({ sender: req.user._id })
        .sort({ createdAt: -1 })
        .populate(
          'receiver',
          'name profilePicture bio location interests availability experienceLevel averageRating reviewCount'
        )
        .populate('activity', 'title category date location'),
    ]);

    res.json({
      success: true,
      received,
      sent,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept or reject a received partner request
// @route   PUT /api/requests/:id
// @access  Private
const respondToRequest = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['accepted', 'rejected'].includes(status)) {
      res.status(400);
      throw new Error('Status must be either accepted or rejected');
    }

    const partnerRequest = await PartnerRequest.findById(req.params.id);
    if (!partnerRequest) {
      res.status(404);
      throw new Error('Partner request not found');
    }

    if (partnerRequest.receiver.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only the recipient can accept or reject this partner request');
    }

    if (partnerRequest.status !== 'pending') {
      res.status(400);
      throw new Error(`This request has already been ${partnerRequest.status}`);
    }

    partnerRequest.status = status;
    await partnerRequest.save();

    await createNotification({
      user: partnerRequest.sender,
      type: status === 'accepted' ? 'request_accepted' : 'request_rejected',
      title: status === 'accepted' ? 'Partner Request Accepted!' : 'Partner Request Update',
      message:
        status === 'accepted'
          ? `${req.user.name} accepted your partner request. You can now chat!`
          : `${req.user.name} declined your partner request.`,
      link: status === 'accepted' ? `/chat?partner=${req.user._id}` : '/requests',
      relatedUser: req.user._id,
    });

    const updated = await PartnerRequest.findById(partnerRequest._id)
      .populate(
        'sender',
        'name profilePicture bio location interests availability experienceLevel averageRating reviewCount'
      )
      .populate(
        'receiver',
        'name profilePicture bio location interests availability experienceLevel averageRating reviewCount'
      )
      .populate('activity', 'title category date location');

    res.json({
      success: true,
      message:
        status === 'accepted'
          ? 'Partner request accepted! You can now chat together.'
          : 'Partner request declined.',
      request: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel a pending sent partner request
// @route   DELETE /api/requests/:id
// @access  Private
const cancelRequest = async (req, res, next) => {
  try {
    const partnerRequest = await PartnerRequest.findById(req.params.id);
    if (!partnerRequest) {
      res.status(404);
      throw new Error('Partner request not found');
    }

    if (partnerRequest.sender.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('You can only cancel requests you sent');
    }

    if (partnerRequest.status !== 'pending') {
      res.status(400);
      throw new Error('Only pending requests can be cancelled');
    }

    await partnerRequest.deleteOne();

    res.json({
      success: true,
      message: 'Partner request cancelled',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendPartnerRequest,
  getPartnerRequests,
  respondToRequest,
  cancelRequest,
};
