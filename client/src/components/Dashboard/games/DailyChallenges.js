import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import './DailyChallenges.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function DailyChallenges({ dailyChallenges: initialChallenges, onClose }) {
  const [challenges, setChallenges] = useState(initialChallenges || []);

  useEffect(() => {
    if (!initialChallenges || initialChallenges.length === 0) {
      fetchChallenges();
    }
  }, []);

  const fetchChallenges = async () => {
    try {
      const response = await axios.get(`${API_URL}/games/daily-challenges`);
      setChallenges(response.data);
    } catch (error) {
      console.error('Error fetching challenges:', error);
    }
  };

  const getChallengeIcon = (type) => {
    const icons = {
      'complete_3_tasks': '✅',
      'complete_2_pomodoros': '⏱️',
      'plant_a_tree': '🌱',
      'reach_streak_3': '🔥',
      'earn_100_xp': '⭐',
      'complete_memory_game': '🧠',
      'complete_typing_test': '⌨️'
    };
    return icons[type] || '🎯';
  };

  const getChallengeName = (type) => {
    const names = {
      'complete_3_tasks': 'Complete 3 Tasks',
      'complete_2_pomodoros': 'Complete 2 Pomodoros',
      'plant_a_tree': 'Plant a Tree',
      'reach_streak_3': 'Reach 3 Day Streak',
      'earn_100_xp': 'Earn 100 XP',
      'complete_memory_game': 'Complete Memory Game',
      'complete_typing_test': 'Complete Typing Test'
    };
    return names[type] || type;
  };

  const getProgressPercentage = (challenge) => {
    return Math.min((challenge.progress / challenge.target) * 100, 100);
  };

  return (
    <div className="daily-challenges">
      <div className="challenges-header">
        <h2>🎯 Daily Challenges</h2>
        <button onClick={onClose} className="close-btn">✕</button>
      </div>

      <div className="challenges-list">
        {challenges.map((challenge) => {
          const progress = getProgressPercentage(challenge);
          return (
            <motion.div
              key={challenge._id}
              className={`challenge-card ${challenge.completed ? 'completed' : ''}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="challenge-icon">{getChallengeIcon(challenge.challengeType)}</div>
              <div className="challenge-content">
                <h3>{getChallengeName(challenge.challengeType)}</h3>
                <div className="progress-bar">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <div className="progress-text">
                  {challenge.progress} / {challenge.target}
                </div>
                <div className="reward">
                  🌟 +{challenge.experienceReward} XP
                </div>
              </div>
              {challenge.completed && (
                <div className="completed-badge">✓</div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default DailyChallenges;




