import React from 'react';
import { motion } from 'framer-motion';
import './StreakTracker.css';

function StreakTracker({ streak, onClose }) {
  if (!streak) {
    return (
      <div className="streak-tracker">
        <div className="streak-header">
          <h2>🔥 Streak Tracker</h2>
          <button onClick={onClose} className="close-btn">✕</button>
        </div>
        <p>No streak data available</p>
      </div>
    );
  }

  return (
    <div className="streak-tracker">
      <div className="streak-header">
        <h2>🔥 Streak Tracker</h2>
        <button onClick={onClose} className="close-btn">✕</button>
      </div>

      <div className="streak-display">
        <motion.div
          className="current-streak"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          <div className="streak-number">{streak.currentStreak}</div>
          <div className="streak-label">Day Streak</div>
        </motion.div>

        <div className="streak-info">
          <div className="info-item">
            <span className="label">Longest Streak:</span>
            <span className="value">{streak.longestStreak} days</span>
          </div>
          {streak.lastActivityDate && (
            <div className="info-item">
              <span className="label">Last Activity:</span>
              <span className="value">
                {new Date(streak.lastActivityDate).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>

        <div className="streak-tips">
          <h3>💡 Keep Your Streak Alive!</h3>
          <ul>
            <li>Complete at least one task or Pomodoro each day</li>
            <li>Weekly streaks (7 days) earn bonus XP!</li>
            <li>Monthly streaks (30 days) earn massive rewards!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default StreakTracker;




