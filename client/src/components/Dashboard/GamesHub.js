import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import MemoryGame from './games/MemoryGame';
import TypingTest from './games/TypingTest';
import DailyChallenges from './games/DailyChallenges';
import StreakTracker from './games/StreakTracker';
import Achievements from './games/Achievements';
import axios from 'axios';
import './GamesHub.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function GamesHub() {
  const [activeGame, setActiveGame] = useState(null);
  const [dailyChallenges, setDailyChallenges] = useState([]);
  const [streak, setStreak] = useState(null);
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [challengesRes, streakRes, achievementsRes] = await Promise.all([
        axios.get(`${API_URL}/games/daily-challenges`),
        axios.get(`${API_URL}/games/streak`),
        axios.get(`${API_URL}/games/achievements`)
      ]);
      
      setDailyChallenges(challengesRes.data);
      setStreak(streakRes.data);
      setAchievements(achievementsRes.data);
    } catch (error) {
      console.error('Error fetching games data:', error);
    }
  };

  const games = [
    { id: 'memory', name: 'Memory Game', icon: '🧠', component: MemoryGame },
    { id: 'typing', name: 'Typing Test', icon: '⌨️', component: TypingTest },
    { id: 'challenges', name: 'Daily Challenges', icon: '🎯', component: DailyChallenges },
    { id: 'streak', name: 'Streak Tracker', icon: '🔥', component: StreakTracker },
    { id: 'achievements', name: 'Achievements', icon: '🏆', component: Achievements }
  ];

  const handleGameComplete = async (gameType, data) => {
    try {
      let endpoint = '';
      let payload = {};

      switch (gameType) {
        case 'memory':
          endpoint = '/games/memory-game/complete';
          payload = { score: data.score, time: data.time, level: data.level };
          break;
        case 'typing':
          endpoint = '/games/typing-test/complete';
          payload = { wpm: data.wpm, accuracy: data.accuracy, duration: data.duration };
          break;
        case 'meditation':
          endpoint = '/games/meditation/complete';
          payload = { duration: data.duration };
          break;
        case 'exercise':
          endpoint = '/games/exercise/complete';
          payload = { duration: data.duration, exerciseType: data.exerciseType };
          break;
        case 'reading':
          endpoint = '/games/reading/complete';
          payload = { pages: data.pages, minutes: data.minutes };
          break;
        default:
          return;
      }

      const response = await axios.post(`${API_URL}${endpoint}`, payload);
      
      // Update streak
      await axios.post(`${API_URL}/games/streak/update`);
      
      // Refresh data
      await fetchData();
      
      return response.data;
    } catch (error) {
      console.error('Error completing game:', error);
      return null;
    }
  };

  const selectedGame = games.find(g => g.id === activeGame);
  const GameComponent = selectedGame?.component;

  if (activeGame && GameComponent) {
    return (
      <div className="games-hub">
        <button className="back-btn" onClick={() => setActiveGame(null)}>
          ← Back to Games
        </button>
        <GameComponent
          onComplete={(data) => handleGameComplete(activeGame, data)}
          onClose={() => setActiveGame(null)}
          dailyChallenges={dailyChallenges}
          streak={streak}
          achievements={achievements}
        />
      </div>
    );
  }

  return (
    <div className="games-hub">
      <div className="games-header">
        <h2>🎮 Games & Activities</h2>
        <p>Complete activities to grow your trees!</p>
      </div>

      <div className="quick-stats">
        {streak && (
          <div className="stat-card streak">
            <div className="stat-icon">🔥</div>
            <div className="stat-info">
              <div className="stat-value">{streak.currentStreak}</div>
              <div className="stat-label">Day Streak</div>
            </div>
          </div>
        )}
        <div className="stat-card achievements">
          <div className="stat-icon">🏆</div>
          <div className="stat-info">
            <div className="stat-value">{achievements.length}</div>
            <div className="stat-label">Achievements</div>
          </div>
        </div>
      </div>

      <div className="games-grid">
        {games.map((game) => (
          <motion.div
            key={game.id}
            className="game-card"
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveGame(game.id)}
          >
            <div className="game-icon">{game.icon}</div>
            <h3>{game.name}</h3>
            <p>Earn XP and grow your trees!</p>
          </motion.div>
        ))}
      </div>

      <div className="other-activities">
        <h3>Other Activities</h3>
        <div className="activities-grid">
          <ActivityCard
            icon="🧘"
            name="Meditation"
            description="Complete meditation sessions"
            onComplete={(data) => handleGameComplete('meditation', data)}
          />
          <ActivityCard
            icon="💪"
            name="Exercise"
            description="Log your workouts"
            onComplete={(data) => handleGameComplete('exercise', data)}
          />
          <ActivityCard
            icon="📚"
            name="Reading"
            description="Track your reading progress"
            onComplete={(data) => handleGameComplete('reading', data)}
          />
        </div>
      </div>
    </div>
  );
}

function ActivityCard({ icon, name, description, onComplete }) {
  const [showModal, setShowModal] = useState(false);
  const [duration, setDuration] = useState(10);

  const handleSubmit = () => {
    onComplete({ duration });
    setShowModal(false);
    setDuration(10);
  };

  return (
    <>
      <motion.div
        className="activity-card"
        whileHover={{ scale: 1.05 }}
        onClick={() => setShowModal(true)}
      >
        <div className="activity-icon">{icon}</div>
        <h4>{name}</h4>
        <p>{description}</p>
      </motion.div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <motion.div
            className="activity-modal"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3>{icon} {name}</h3>
            <div className="modal-form">
              <label>Duration (minutes)</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                min="1"
              />
              <button onClick={handleSubmit}>Complete</button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}

export default GamesHub;




