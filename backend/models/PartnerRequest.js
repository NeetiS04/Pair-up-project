const mongoose = require('mongoose');

const partnerRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    activity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Activity',
      default: null,
    },
    message: {
      type: String,
      trim: true,
      maxlength: [400, 'Message cannot exceed 400 characters'],
      default: 'Hey! I would love to pair up for activities.',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

partnerRequestSchema.index({ sender: 1, receiver: 1 });

module.exports = mongoose.model('PartnerRequest', partnerRequestSchema);
