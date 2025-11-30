const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  achievementType: {
    type: String,
    enum: [
      'first_tree',
      'tree_master',
      'pomodoro_warrior',
      'task_completer',
      'streak_king',
      'xp_collector',
      'garden_owner',
      'daily_champion',
      'memory_master',
      'typing_pro'
    ],
    required: true
  },
  unlockedAt: {
    type: Date,
    default: Date.now
  },
  experienceReward: {
    type: Number,
    default: 50
  }
});

// Ensure one achievement per type per user
achievementSchema.index({ userId: 1, achievementType: 1 }, { unique: true });

module.exports = mongoose.model('Achievement', achievementSchema);




