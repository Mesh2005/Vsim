const express = require('express');
const Tree = require('../models/Tree');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Complete a Pomodoro session
router.post('/complete', auth, async (req, res) => {
  try {
    const { duration } = req.body; // duration in minutes (typically 25)
    const experienceReward = Math.floor((duration || 25) * 2); // 2 exp per minute

    // Update user stats
    const user = await User.findById(req.userId);
    user.totalPomodorosCompleted += 1;
    user.totalPoints += experienceReward;
    await user.save();

    // Add experience to all user's trees
    const trees = await Tree.find({ userId: req.userId });
    const experiencePromises = trees.map(tree => tree.addExperience(experienceReward));
    await Promise.all(experiencePromises);

    // Get updated trees
    const updatedTrees = await Tree.find({ userId: req.userId });

    // Update daily challenges and streak
    const DailyChallenge = require('../models/DailyChallenge');
    const Streak = require('../models/Streak');
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await DailyChallenge.updateMany(
      { userId: req.userId, challengeDate: { $gte: today }, challengeType: 'complete_2_pomodoros' },
      { $inc: { progress: 1 } }
    );

    let streak = await Streak.findOne({ userId: req.userId });
    if (!streak) {
      streak = new Streak({ userId: req.userId });
    }
    streak.updateStreak();
    await streak.save();

    res.json({
      message: 'Pomodoro completed!',
      experienceAdded: experienceReward,
      treesUpdated: trees.length,
      trees: updatedTrees
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user stats
router.get('/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const trees = await Tree.find({ userId: req.userId });
    
    res.json({
      totalPomodoros: user.totalPomodorosCompleted,
      totalTasks: user.totalTasksCompleted,
      totalPoints: user.totalPoints,
      totalTrees: trees.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

