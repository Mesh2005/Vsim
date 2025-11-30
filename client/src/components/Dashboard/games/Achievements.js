import React from 'react';
import { motion } from 'framer-motion';
import './Achievements.css';

const ACHIEVEMENT_INFO = {
  'first_tree': { name: 'First Tree', icon: '🌱', description: 'Plant your first tree' },
  'tree_master': { name: 'Tree Master', icon: '🌳', description: 'Grow 10 trees to stage 10' },
  'pomodoro_warrior': { name: 'Pomodoro Warrior', icon: '⏱️', description: 'Complete 100 Pomodoros' },
  'task_completer': { name: 'Task Completer', icon: '✅', description: 'Complete 50 tasks' },
  'streak_king': { name: 'Streak King', icon: '🔥', description: 'Reach a 30-day streak' },
  'xp_collector': { name: 'XP Collector', icon: '⭐', description: 'Earn 10,000 XP' },
  'garden_owner': { name: 'Garden Owner', icon: '🌿', description: 'Own 5 trees' },
  'daily_champion': { name: 'Daily Champion', icon: '🎯', description: 'Complete 7 daily challenges' },
  'memory_master': { name: 'Memory Master', icon: '🧠', description: 'Score 1000+ in memory game' },
  'typing_pro': { name: 'Typing Pro', icon: '⌨️', description: 'Type 60+ WPM' }
};

function Achievements({ achievements, onClose }) {
  return (
    <div className="achievements">
      <div className="achievements-header">
        <h2>🏆 Achievements</h2>
        <button onClick={onClose} className="close-btn">✕</button>
      </div>

      {achievements.length === 0 ? (
        <div className="no-achievements">
          <p>No achievements unlocked yet. Keep playing to earn them!</p>
        </div>
      ) : (
        <div className="achievements-grid">
          {achievements.map((achievement, index) => {
            const info = ACHIEVEMENT_INFO[achievement.achievementType] || {
              name: achievement.achievementType,
              icon: '🏆',
              description: 'Achievement unlocked!'
            };

            return (
              <motion.div
                key={achievement._id}
                className="achievement-card"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="achievement-icon">{info.icon}</div>
                <h3>{info.name}</h3>
                <p>{info.description}</p>
                <div className="achievement-date">
                  Unlocked: {new Date(achievement.unlockedAt).toLocaleDateString()}
                </div>
                <div className="achievement-reward">
                  +{achievement.experienceReward} XP
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Achievements;




