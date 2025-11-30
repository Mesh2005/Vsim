import React from 'react';
import { motion } from 'framer-motion';
import './StatsPanel.css';

function StatsPanel({ stats }) {
  if (!stats) return null;

  return (
    <motion.div
      className="stats-panel"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="stat-card">
        <div className="stat-icon">🌳</div>
        <div className="stat-info">
          <div className="stat-value">{stats.totalTrees || 0}</div>
          <div className="stat-label">Trees Planted</div>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon">⏱️</div>
        <div className="stat-info">
          <div className="stat-value">{stats.totalPomodoros || 0}</div>
          <div className="stat-label">Pomodoros</div>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon">✅</div>
        <div className="stat-info">
          <div className="stat-value">{stats.totalTasks || 0}</div>
          <div className="stat-label">Tasks Completed</div>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon">⭐</div>
        <div className="stat-info">
          <div className="stat-value">{stats.totalPoints || 0}</div>
          <div className="stat-label">Total Points</div>
        </div>
      </div>
    </motion.div>
  );
}

export default StatsPanel;




