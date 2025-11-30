const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activityType: {
    type: String,
    enum: [
      'pomodoro',
      'task',
      'daily_challenge',
      'streak',
      'memory_game',
      'typing_test',
      'meditation',
      'exercise',
      'reading',
      'achievement'
    ],
    required: true
  },
  experienceEarned: {
    type: Number,
    required: true,
    default: 0
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  completedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
activitySchema.index({ userId: 1, completedAt: -1 });
activitySchema.index({ userId: 1, activityType: 1 });

module.exports = mongoose.model('Activity', activitySchema);




