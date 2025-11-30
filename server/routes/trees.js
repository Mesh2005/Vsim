const express = require('express');
const Tree = require('../models/Tree');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all trees for user
router.get('/', auth, async (req, res) => {
  try {
    const trees = await Tree.find({ userId: req.userId }).sort({ plantedAt: -1 });
    res.json(trees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single tree
router.get('/:id', auth, async (req, res) => {
  try {
    const tree = await Tree.findOne({ _id: req.params.id, userId: req.userId });
    if (!tree) {
      return res.status(404).json({ message: 'Tree not found' });
    }
    res.json(tree);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Plant a new tree
router.post('/', auth, async (req, res) => {
  try {
    const { name, species, color } = req.body;
    
    const tree = new Tree({
      userId: req.userId,
      name: name || 'My Tree',
      species: species || 'oak',
      color: color || '#4CAF50'
    });
    
    await tree.save();
    
    // Check for first tree achievement
    const Achievement = require('../models/Achievement');
    const existingAchievement = await Achievement.findOne({ 
      userId: req.userId, 
      achievementType: 'first_tree' 
    });
    
    if (!existingAchievement) {
      const achievement = new Achievement({
        userId: req.userId,
        achievementType: 'first_tree',
        experienceReward: 50
      });
      await achievement.save();
      
      // Award experience
      const User = require('../models/User');
      const user = await User.findById(req.userId);
      user.totalPoints += 50;
      await user.save();
      
      await tree.addExperience(50);
    }
    
    res.status(201).json(tree);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add experience to tree (called when task/pomodoro completed)
router.post('/:id/experience', auth, async (req, res) => {
  try {
    const { amount } = req.body;
    const tree = await Tree.findOne({ _id: req.params.id, userId: req.userId });
    
    if (!tree) {
      return res.status(404).json({ message: 'Tree not found' });
    }

    const previousStage = tree.growthStage;
    await tree.addExperience(amount || 50);
    
    const leveledUp = tree.growthStage > previousStage;
    
    res.json({
      tree,
      leveledUp,
      message: leveledUp ? 'Tree leveled up!' : 'Experience added'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete tree
router.delete('/:id', auth, async (req, res) => {
  try {
    const tree = await Tree.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!tree) {
      return res.status(404).json({ message: 'Tree not found' });
    }
    res.json({ message: 'Tree deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

