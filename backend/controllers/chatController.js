const Message = require('../models/Message');
const PartnerRequest = require('../models/PartnerRequest');
const Notification = require('../models/Notification');
const createNotification = require('../utils/createNotification');

const ensureAcceptedPartnership = async (userA, userB) => {
  const accepted = await PartnerRequest.findOne({
    status: 'accepted',
    $or: [
      { sender: userA, receiver: userB },
      { sender: userB, receiver: userA },
    ],
  });
  return Boolean(accepted);
};

// @desc    Get all accepted partner conversations with last message & unread count
// @route   GET /api/chat/conversations
// @access  Private
const getConversations = async (req, res, next) => {
  try {
    const acceptedRequests = await PartnerRequest.find({
      status: 'accepted',
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .populate(
        'sender',
        'name profilePicture location interests experienceLevel averageRating'
      )
      .populate(
        'receiver',
        'name profilePicture location interests experienceLevel averageRating'
      )
      .populate('activity', 'title category');

    const conversations = await Promise.all(
      acceptedRequests.map(async (reqDoc) => {
        const partner =
          reqDoc.sender._id.toString() === req.user._id.toString()
            ? reqDoc.receiver
            : reqDoc.sender;

        const [lastMessage, unreadCount] = await Promise.all([
          Message.findOne({
            $or: [
              { sender: req.user._id, receiver: partner._id },
              { sender: partner._id, receiver: req.user._id },
            ],
          }).sort({ createdAt: -1 }),
          Message.countDocuments({
            sender: partner._id,
            receiver: req.user._id,
            read: false,
          }),
        ]);

        return {
          partner,
          activity: reqDoc.activity,
          connectedAt: reqDoc.updatedAt,
          lastMessage,
          unreadCount,
        };
      })
    );

    conversations.sort((a, b) => {
      const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt) : new Date(a.connectedAt);
      const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt) : new Date(b.connectedAt);
      return timeB - timeA;
    });

    res.json({
      success: true,
      conversations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages between current user and an accepted partner
// @route   GET /api/chat/:partnerId
// @access  Private
const getMessages = async (req, res, next) => {
  try {
    const { partnerId } = req.params;

    const isAccepted = await ensureAcceptedPartnership(req.user._id, partnerId);
    if (!isAccepted) {
      res.status(403);
      throw new Error('You can only chat with accepted partners');
    }

    await Message.updateMany(
      { sender: partnerId, receiver: req.user._id, read: false },
      { $set: { read: true } }
    );

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: partnerId },
        { sender: partnerId, receiver: req.user._id },
      ],
    })
      .sort({ createdAt: 1 })
      .populate('sender', 'name profilePicture')
      .populate('receiver', 'name profilePicture');

    res.json({
      success: true,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a chat message to an accepted partner
// @route   POST /api/chat/:partnerId
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { partnerId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      res.status(400);
      throw new Error('Message content cannot be empty');
    }

    const isAccepted = await ensureAcceptedPartnership(req.user._id, partnerId);
    if (!isAccepted) {
      res.status(403);
      throw new Error('You can only chat with accepted partners');
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: partnerId,
      content: content.trim(),
    });

    // Avoid flooding notifications if an unread message notification from this sender already exists
    const existingUnreadNotif = await Notification.findOne({
      user: partnerId,
      relatedUser: req.user._id,
      type: 'new_message',
      read: false,
    });

    if (!existingUnreadNotif) {
      await createNotification({
        user: partnerId,
        type: 'new_message',
        title: 'New Message',
        message: `${req.user.name} sent you a message.`,
        link: `/chat?partner=${req.user._id}`,
        relatedUser: req.user._id,
      });
    }

    const populated = await Message.findById(message._id)
      .populate('sender', 'name profilePicture')
      .populate('receiver', 'name profilePicture');

    res.status(201).json({
      success: true,
      message: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
};
