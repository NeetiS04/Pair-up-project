const mongoose = require('mongoose');

const CATEGORIES = [
  'Sports',
  'Travel',
  'Fitness',
  'Gaming',
  'Learning',
  'Music',
  'Entertainment',
];

const activitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Activity title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Activity description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: CATEGORIES,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Activity date is required'],
    },
    time: {
      type: String,
      required: [true, 'Activity time is required'],
      trim: true,
    },
    maxParticipants: {
      type: Number,
      required: [true, 'Maximum number of participants is required'],
      min: [2, 'An activity must allow at least 2 participants'],
      max: [100, 'Maximum participants cannot exceed 100'],
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    experienceLevel: {
      type: String,
      enum: ['Any', 'Beginner', 'Intermediate', 'Advanced'],
      default: 'Any',
    },
    budget: {
      type: String,
      required: [true, 'Budget information is required'],
      trim: true,
      default: 'Free',
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['upcoming', 'completed', 'cancelled'],
      default: 'upcoming',
    },
  },
  {
    timestamps: true,
  }
);

activitySchema.index({ category: 1, location: 1, date: 1 });
activitySchema.index({ title: 'text', description: 'text', location: 'text' });

module.exports = mongoose.model('Activity', activitySchema);
module.exports.CATEGORIES = CATEGORIES;
