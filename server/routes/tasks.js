const express = require('express');
const Task = require('../models/Task');
const Tree = require('../models/Tree');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all tasks for user
router.get('/', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new task
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, experienceReward } = req.body;
    
    const task = new Task({
      userId: req.userId,
      title,
      description,
      experienceReward: experienceReward || 50
    });
    
    await task.save();
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Complete a task
router.post('/:id/complete', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.completed) {
      return res.status(400).json({ message: 'Task already completed' });
    }

    task.completed = true;
    task.completedAt = new Date();
    await task.save();

    // Update user stats
    const user = await User.findById(req.userId);
    user.totalTasksCompleted += 1;
    user.totalPoints += task.experienceReward;
    await user.save();

    // Add experience to all user's trees
    const trees = await Tree.find({ userId: req.userId });
    const experiencePromises = trees.map(tree => tree.addExperience(task.experienceReward));
    await Promise.all(experiencePromises);

    // Update daily challenges and streak
    const DailyChallenge = require('../models/DailyChallenge');
    const Streak = require('../models/Streak');
    
    // Update daily challenge progress
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await DailyChallenge.updateMany(
      { userId: req.userId, challengeDate: { $gte: today }, challengeType: 'complete_3_tasks' },
      { $inc: { progress: 1 } }
    );

    // Update streak
    let streak = await Streak.findOne({ userId: req.userId });
    if (!streak) {
      streak = new Streak({ userId: req.userId });
    }
    streak.updateStreak();
    await streak.save();

    res.json({
      task,
      experienceAdded: task.experienceReward,
      treesUpdated: trees.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

