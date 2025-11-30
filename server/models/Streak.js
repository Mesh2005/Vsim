const mongoose = require('mongoose');

const streakSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  currentStreak: {
    type: Number,
    default: 0
  },
  longestStreak: {
    type: Number,
    default: 0
  },
  lastActivityDate: {
    type: Date
  },
  streakType: {
    type: String,
    enum: ['daily', 'pomodoro', 'task'],
    default: 'daily'
  }
});

streakSchema.methods.updateStreak = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const lastDate = this.lastActivityDate ? new Date(this.lastActivityDate) : null;
  if (lastDate) {
    lastDate.setHours(0, 0, 0, 0);
  }

  // If last activity was today, don't increment
  if (lastDate && lastDate.getTime() === today.getTime()) {
    return this.currentStreak;
  }

  // If last activity was yesterday, continue streak
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (lastDate && lastDate.getTime() === yesterday.getTime()) {
    this.currentStreak += 1;
  } else if (!lastDate || lastDate.getTime() < yesterday.getTime()) {
    // Reset streak if more than 1 day gap
    this.currentStreak = 1;
  } else {
    // First time or same day
    this.currentStreak = this.currentStreak || 1;
  }

  if (this.currentStreak > this.longestStreak) {
    this.longestStreak = this.currentStreak;
  }

  this.lastActivityDate = today;
  return this.currentStreak;
};

module.exports = mongoose.model('Streak', streakSchema);

