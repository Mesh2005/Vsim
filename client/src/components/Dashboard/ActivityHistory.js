import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import './ActivityHistory.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const ACTIVITY_ICONS = {
  pomodoro: '⏱️',
  task: '✅',
  daily_challenge: '🎯',
  streak: '🔥',
  memory_game: '🧠',
  typing_test: '⌨️',
  meditation: '🧘',
  exercise: '💪',
  reading: '📚',
  achievement: '🏆'
};

const ACTIVITY_NAMES = {
  pomodoro: 'Pomodoro',
  task: 'Task',
  daily_challenge: 'Daily Challenge',
  streak: 'Streak',
  memory_game: 'Memory Game',
  typing_test: 'Typing Test',
  meditation: 'Meditation',
  exercise: 'Exercise',
  reading: 'Reading',
  achievement: 'Achievement'
};

function ActivityHistory() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchActivities();
  }, [page]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/user/activities`, {
        params: { page, limit: 20 }
      });
      
      if (page === 1) {
        setActivities(response.data.activities);
      } else {
        setActivities(prev => [...prev, ...response.data.activities]);
      }
      
      setTotalPages(response.data.pagination.pages);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minute(s) ago`;
    if (hours < 24) return `${hours} hour(s) ago`;
    if (days < 7) return `${days} day(s) ago`;
    return date.toLocaleDateString();
  };

  const getActivityDetails = (activity) => {
    const metadata = activity.metadata || {};
    let details = '';

    switch (activity.activityType) {
      case 'memory_game':
        details = `Score: ${metadata.score || 0}, Level: ${metadata.level || 1}`;
        break;
      case 'typing_test':
        details = `WPM: ${metadata.wpm || 0}, Accuracy: ${metadata.accuracy || 0}%`;
        break;
      case 'meditation':
      case 'exercise':
        details = `Duration: ${metadata.duration || 0} minutes`;
        break;
      case 'reading':
        details = `Pages: ${metadata.pages || 0}, Time: ${metadata.minutes || 0} min`;
        break;
      case 'streak':
        details = `${metadata.streakDays || 0} day streak!`;
        break;
      default:
        details = '';
    }

    return details;
  };

  return (
    <div className="activity-history">
      <div className="history-header">
        <h2>📜 Activity History</h2>
        <p>Your past activities and achievements</p>
      </div>

      {loading && activities.length === 0 ? (
        <div className="loading-activities">
          <div className="spinner">🌱</div>
          <p>Loading your activities...</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="no-activities">
          <div className="empty-icon">📝</div>
          <p>No activities yet. Start completing tasks and games to see your history!</p>
        </div>
      ) : (
        <>
          <div className="activities-list">
            {activities.map((activity, index) => (
              <motion.div
                key={activity._id}
                className="activity-item"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="activity-icon">
                  {ACTIVITY_ICONS[activity.activityType] || '📌'}
                </div>
                <div className="activity-content">
                  <div className="activity-header">
                    <h3>{ACTIVITY_NAMES[activity.activityType] || activity.activityType}</h3>
                    <span className="activity-time">{formatDate(activity.completedAt)}</span>
                  </div>
                  {getActivityDetails(activity) && (
                    <p className="activity-details">{getActivityDetails(activity)}</p>
                  )}
                </div>
                <div className="activity-xp">
                  +{activity.experienceEarned} XP
                </div>
              </motion.div>
            ))}
          </div>

          {page < totalPages && (
            <div className="load-more">
              <button
                onClick={() => setPage(page + 1)}
                disabled={loading}
                className="load-more-btn"
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ActivityHistory;




