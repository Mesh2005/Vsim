const express = require('express');
const Tree = require('../models/Tree');
const User = require('../models/User');
const Activity = require('../models/Activity');
const DailyChallenge = require('../models/DailyChallenge');
const Streak = require('../models/Streak');
const Achievement = require('../models/Achievement');
const auth = require('../middleware/auth');
const router = express.Router();

// Helper function to add experience to trees
async function addExperienceToTrees(userId, amount, activityType, metadata = {}) {
  const trees = await Tree.find({ userId });
  const experiencePromises = trees.map(tree => tree.addExperience(amount));
  await Promise.all(experiencePromises);

  // Log activity
  await Activity.create({
    userId,
    activityType,
    experienceEarned: amount,
    metadata
  });

  return trees.length;
}

// Complete Memory Game
router.post('/memory-game/complete', auth, async (req, res) => {
  try {
    const { score, time, level } = req.body;
    const experienceReward = Math.floor((score || 0) * 2 + (level || 1) * 10);

    // Update user stats
    const user = await User.findById(req.userId);
    user.totalPoints += experienceReward;
    await user.save();

    const treesUpdated = await addExperienceToTrees(
      req.userId,
      experienceReward,
      'memory_game',
      { score, time, level }
    );

    // Check for achievements
    await checkAchievements(req.userId, 'memory_master', score);

    res.json({
      message: 'Memory game completed!',
      experienceAdded: experienceReward,
      treesUpdated,
      score
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Complete Typing Test
router.post('/typing-test/complete', auth, async (req, res) => {
  try {
    const { wpm, accuracy, duration } = req.body;
    const experienceReward = Math.floor((wpm || 0) * 1.5 + (accuracy || 0) * 0.5);

    const user = await User.findById(req.userId);
    user.totalPoints += experienceReward;
    await user.save();

    const treesUpdated = await addExperienceToTrees(
      req.userId,
      experienceReward,
      'typing_test',
      { wpm, accuracy, duration }
    );

    await checkAchievements(req.userId, 'typing_pro', wpm);

    res.json({
      message: 'Typing test completed!',
      experienceAdded: experienceReward,
      treesUpdated,
      wpm,
      accuracy
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Complete Meditation Session
router.post('/meditation/complete', auth, async (req, res) => {
  try {
    const { duration } = req.body; // duration in minutes
    const experienceReward = Math.floor((duration || 5) * 10);

    const user = await User.findById(req.userId);
    user.totalPoints += experienceReward;
    await user.save();

    const treesUpdated = await addExperienceToTrees(
      req.userId,
      experienceReward,
      'meditation',
      { duration }
    );

    res.json({
      message: 'Meditation session completed!',
      experienceAdded: experienceReward,
      treesUpdated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Complete Exercise Session
router.post('/exercise/complete', auth, async (req, res) => {
  try {
    const { duration, exerciseType } = req.body;
    const experienceReward = Math.floor((duration || 15) * 5);

    const user = await User.findById(req.userId);
    user.totalPoints += experienceReward;
    await user.save();

    const treesUpdated = await addExperienceToTrees(
      req.userId,
      experienceReward,
      'exercise',
      { duration, exerciseType }
    );

    res.json({
      message: 'Exercise session completed!',
      experienceAdded: experienceReward,
      treesUpdated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Complete Reading Session
router.post('/reading/complete', auth, async (req, res) => {
  try {
    const { pages, minutes } = req.body;
    const experienceReward = Math.floor((pages || 0) * 3 + (minutes || 0) * 2);

    const user = await User.findById(req.userId);
    user.totalPoints += experienceReward;
    await user.save();

    const treesUpdated = await addExperienceToTrees(
      req.userId,
      experienceReward,
      'reading',
      { pages, minutes }
    );

    res.json({
      message: 'Reading session completed!',
      experienceAdded: experienceReward,
      treesUpdated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Daily Challenges
router.get('/daily-challenges', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let challenges = await DailyChallenge.find({
      userId: req.userId,
      challengeDate: { $gte: today }
    });

    // If no challenges exist for today, create some
    if (challenges.length === 0) {
      const challengeTypes = [
        { type: 'complete_3_tasks', target: 3, reward: 100 },
        { type: 'complete_2_pomodoros', target: 2, reward: 150 },
        { type: 'earn_100_xp', target: 100, reward: 200 },
        { type: 'complete_memory_game', target: 1, reward: 120 }
      ];

      const newChallenges = challengeTypes.map(({ type, target, reward }) => ({
        userId: req.userId,
        challengeDate: today,
        challengeType: type,
        target,
        experienceReward: reward
      }));

      challenges = await DailyChallenge.insertMany(newChallenges);
    }

    res.json(challenges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Daily Challenge Progress
router.post('/daily-challenges/:id/progress', auth, async (req, res) => {
  try {
    const { progress } = req.body;
    const challenge = await DailyChallenge.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    challenge.progress = Math.min(progress, challenge.target);

    if (challenge.progress >= challenge.target && !challenge.completed) {
      challenge.completed = true;
      challenge.completedAt = new Date();

      // Award experience
      const user = await User.findById(req.userId);
      user.totalPoints += challenge.experienceReward;
      await user.save();

      await addExperienceToTrees(
        req.userId,
        challenge.experienceReward,
        'daily_challenge',
        { challengeType: challenge.challengeType }
      );
    }

    await challenge.save();
    res.json(challenge);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get User Streak
router.get('/streak', auth, async (req, res) => {
  try {
    let streak = await Streak.findOne({ userId: req.userId });
    
    if (!streak) {
      streak = new Streak({ userId: req.userId });
      await streak.save();
    }

    res.json({
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastActivityDate: streak.lastActivityDate
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Streak (called after any activity)
router.post('/streak/update', auth, async (req, res) => {
  try {
    let streak = await Streak.findOne({ userId: req.userId });
    
    if (!streak) {
      streak = new Streak({ userId: req.userId });
    }

    const previousStreak = streak.currentStreak;
    const newStreak = streak.updateStreak();
    await streak.save();

    // Award bonus experience for streaks
    let bonusXP = 0;
    if (newStreak > previousStreak) {
      if (newStreak % 7 === 0) {
        bonusXP = 100; // Weekly bonus
      } else if (newStreak % 30 === 0) {
        bonusXP = 500; // Monthly bonus
      } else {
        bonusXP = newStreak * 5; // Daily bonus
      }

      if (bonusXP > 0) {
        const user = await User.findById(req.userId);
        user.totalPoints += bonusXP;
        await user.save();

        await addExperienceToTrees(
          req.userId,
          bonusXP,
          'streak',
          { streakDays: newStreak }
        );
      }
    }

    res.json({
      currentStreak: newStreak,
      longestStreak: streak.longestStreak,
      bonusXP,
      message: bonusXP > 0 ? `Streak bonus: +${bonusXP} XP!` : 'Streak updated'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Achievements
router.get('/achievements', auth, async (req, res) => {
  try {
    const achievements = await Achievement.find({ userId: req.userId })
      .sort({ unlockedAt: -1 });
    res.json(achievements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Helper function to check and unlock achievements
async function checkAchievements(userId, achievementType, value) {
  const existing = await Achievement.findOne({ userId, achievementType });
  if (existing) return;

  let shouldUnlock = false;

  switch (achievementType) {
    case 'memory_master':
      shouldUnlock = value >= 1000;
      break;
    case 'typing_pro':
      shouldUnlock = value >= 60;
      break;
    // Add more achievement checks
  }

  if (shouldUnlock) {
    const achievement = new Achievement({
      userId,
      achievementType,
      experienceReward: 100
    });
    await achievement.save();

    const user = await User.findById(userId);
    user.totalPoints += 100;
    await user.save();

    await addExperienceToTrees(userId, 100, 'achievement', { achievementType });
  }
}

// Get all activities history
router.get('/activities', auth, async (req, res) => {
  try {
    const activities = await Activity.find({ userId: req.userId })
      .sort({ completedAt: -1 })
      .limit(50);
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;




