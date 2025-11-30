const mongoose = require('mongoose');

const dailyChallengeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  challengeDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  challengeType: {
    type: String,
    enum: [
      'complete_3_tasks',
      'complete_2_pomodoros',
      'plant_a_tree',
      'reach_streak_3',
      'earn_100_xp',
      'complete_memory_game',
      'complete_typing_test'
    ],
    required: true
  },
  target: {
    type: Number,
    required: true
  },
  progress: {
    type: Number,
    default: 0
  },
  completed: {
    type: Boolean,
    default: false
  },
  experienceReward: {
    type: Number,
    default: 100
  },
  completedAt: {
    type: Date
  }
});

// Ensure one challenge per type per day per user
dailyChallengeSchema.index({ userId: 1, challengeDate: 1, challengeType: 1 }, { unique: true });

module.exports = mongoose.model('DailyChallenge', dailyChallengeSchema);




