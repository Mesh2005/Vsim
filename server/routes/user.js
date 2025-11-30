const express = require('express');
const User = require('../models/User');
const Tree = require('../models/Tree');
const Task = require('../models/Task');
const Activity = require('../models/Activity');
const DailyChallenge = require('../models/DailyChallenge');
const Streak = require('../models/Streak');
const Achievement = require('../models/Achievement');
const auth = require('../middleware/auth');
const router = express.Router();

// Get complete user state (for dashboard)
router.get('/state', auth, async (req, res) => {
  try {
    const userId = req.userId;
    
    // Get all user data in parallel
    const [
      user,
      trees,
      tasks,
      activities,
      dailyChallenges,
      streak,
      achievements
    ] = await Promise.all([
      User.findById(userId),
      Tree.find({ userId }).sort({ plantedAt: -1 }),
      Task.find({ userId }).sort({ createdAt: -1 }),
      Activity.find({ userId }).sort({ completedAt: -1 }).limit(50),
      DailyChallenge.find({ 
        userId,
        challengeDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
      }),
      Streak.findOne({ userId }),
      Achievement.find({ userId }).sort({ unlockedAt: -1 })
    ]);

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        totalPoints: user.totalPoints,
        totalTasksCompleted: user.totalTasksCompleted,
        totalPomodorosCompleted: user.totalPomodorosCompleted,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      },
      trees,
      tasks,
      activities,
      dailyChallenges,
      streak: streak || { currentStreak: 0, longestStreak: 0 },
      achievements,
      stats: {
        totalTrees: trees.length,
        totalPomodoros: user.totalPomodorosCompleted,
        totalTasks: user.totalTasksCompleted,
        totalPoints: user.totalPoints,
        totalActivities: activities.length
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get activity history with pagination
router.get('/activities', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const activities = await Activity.find({ userId: req.userId })
      .sort({ completedAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Activity.countDocuments({ userId: req.userId });

    res.json({
      activities,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user profile with summary
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const trees = await Tree.find({ userId: req.userId });
    const activities = await Activity.find({ userId: req.userId });
    const streak = await Streak.findOne({ userId: req.userId });

    // Calculate statistics
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayActivities = activities.filter(a => {
      const activityDate = new Date(a.completedAt);
      activityDate.setHours(0, 0, 0, 0);
      return activityDate.getTime() === today.getTime();
    });

    const thisWeekActivities = activities.filter(a => {
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      return new Date(a.completedAt) >= weekAgo;
    });

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        totalPoints: user.totalPoints,
        totalTasksCompleted: user.totalTasksCompleted,
        totalPomodorosCompleted: user.totalPomodorosCompleted,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      },
      summary: {
        totalTrees: trees.length,
        totalActivities: activities.length,
        todayActivities: todayActivities.length,
        weekActivities: thisWeekActivities.length,
        currentStreak: streak?.currentStreak || 0,
        longestStreak: streak?.longestStreak || 0,
        totalExperienceEarned: activities.reduce((sum, a) => sum + a.experienceEarned, 0)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;




