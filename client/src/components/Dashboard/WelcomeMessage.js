import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import './WelcomeMessage.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function WelcomeMessage({ onClose }) {
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/user/profile`);
      setUserProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !userProfile) return null;

  const { user, summary } = userProfile;
  const lastLogin = user.lastLogin ? new Date(user.lastLogin) : null;
  const now = new Date();
  
  let welcomeText = `Welcome back, ${user.username}!`;
  let timeSince = '';

  if (lastLogin) {
    const diff = now - lastLogin;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) {
      timeSince = `Your last visit was ${days} day(s) ago.`;
    } else if (hours > 0) {
      timeSince = `Your last visit was ${hours} hour(s) ago.`;
    } else {
      timeSince = 'Welcome back!';
    }
  } else {
    timeSince = 'This is your first visit!';
  }

  return (
    <AnimatePresence>
      <motion.div
        className="welcome-message"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
      >
        <div className="welcome-content">
          <div className="welcome-header">
            <h2>🌱 {welcomeText}</h2>
            <button onClick={onClose} className="close-welcome">✕</button>
          </div>
          <p className="welcome-time">{timeSince}</p>
          
          <div className="welcome-stats">
            <div className="welcome-stat">
              <span className="stat-icon">🌳</span>
              <span className="stat-text">{summary.totalTrees} Trees</span>
            </div>
            <div className="welcome-stat">
              <span className="stat-icon">🔥</span>
              <span className="stat-text">{summary.currentStreak} Day Streak</span>
            </div>
            <div className="welcome-stat">
              <span className="stat-icon">⭐</span>
              <span className="stat-text">{user.totalPoints} Points</span>
            </div>
            <div className="welcome-stat">
              <span className="stat-icon">📊</span>
              <span className="stat-text">{summary.totalActivities} Activities</span>
            </div>
          </div>

          {summary.todayActivities > 0 && (
            <div className="today-activity">
              <p>✨ You've completed {summary.todayActivities} activity(ies) today!</p>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default WelcomeMessage;




