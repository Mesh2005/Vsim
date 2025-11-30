import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import TreeGarden from './TreeGarden';
import PomodoroTimer from './PomodoroTimer';
import TaskManager from './TaskManager';
import GamesHub from './GamesHub';
import ActivityHistory from './ActivityHistory';
import WelcomeMessage from './WelcomeMessage';
import StatsPanel from './StatsPanel';
import axios from 'axios';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function Dashboard() {
  const { user, logout } = useAuth();
  const [trees, setTrees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('garden');
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Load complete user state from database
      const stateRes = await axios.get(`${API_URL}/user/state`);
      
      setTrees(stateRes.data.trees || []);
      setTasks(stateRes.data.tasks || []);
      setStats(stateRes.data.stats || null);
      
      // Show welcome message
      setShowWelcome(true);
    } catch (error) {
      console.error('Error fetching user state:', error);
      // Fallback to individual endpoints if state endpoint fails
      try {
        const [treesRes, tasksRes, statsRes] = await Promise.all([
          axios.get(`${API_URL}/trees`),
          axios.get(`${API_URL}/tasks`),
          axios.get(`${API_URL}/pomodoro/stats`)
        ]);
        
        setTrees(treesRes.data);
        setTasks(tasksRes.data);
        setStats(statsRes.data);
      } catch (fallbackError) {
        console.error('Error fetching fallback data:', fallbackError);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePomodoroComplete = async (duration) => {
    try {
      const response = await axios.post(`${API_URL}/pomodoro/complete`, { duration });
      await fetchData();
      return response.data;
    } catch (error) {
      console.error('Error completing pomodoro:', error);
      return null;
    }
  };

  const handleTaskComplete = async (taskId) => {
    try {
      await axios.post(`${API_URL}/tasks/${taskId}/complete`);
      await fetchData();
    } catch (error) {
      console.error('Error completing task:', error);
    }
  };

  const handlePlantTree = async (treeData) => {
    try {
      await axios.post(`${API_URL}/trees`, treeData);
      await fetchData();
    } catch (error) {
      console.error('Error planting tree:', error);
    }
  };

  const handleAddTask = async (taskData) => {
    try {
      await axios.post(`${API_URL}/tasks`, taskData);
      await fetchData();
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          🌱
        </motion.div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>🌱 EcoSim</h1>
          <div className="header-right">
            <span className="username">Welcome, {user?.username}!</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </div>
      </header>

      {showWelcome && (
        <WelcomeMessage onClose={() => setShowWelcome(false)} />
      )}

      <StatsPanel stats={stats} />

      <div className="dashboard-tabs">
        <button
          className={activeTab === 'garden' ? 'active' : ''}
          onClick={() => setActiveTab('garden')}
        >
          🌳 Garden
        </button>
        <button
          className={activeTab === 'pomodoro' ? 'active' : ''}
          onClick={() => setActiveTab('pomodoro')}
        >
          ⏱️ Pomodoro
        </button>
        <button
          className={activeTab === 'tasks' ? 'active' : ''}
          onClick={() => setActiveTab('tasks')}
        >
          ✅ Tasks
        </button>
        <button
          className={activeTab === 'games' ? 'active' : ''}
          onClick={() => setActiveTab('games')}
        >
          🎮 Games
        </button>
        <button
          className={activeTab === 'history' ? 'active' : ''}
          onClick={() => setActiveTab('history')}
        >
          📜 History
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'garden' && (
          <TreeGarden
            trees={trees}
            onPlantTree={handlePlantTree}
          />
        )}
        {activeTab === 'pomodoro' && (
          <PomodoroTimer onComplete={handlePomodoroComplete} />
        )}
        {activeTab === 'tasks' && (
          <TaskManager
            tasks={tasks}
            onComplete={handleTaskComplete}
            onAddTask={handleAddTask}
          />
        )}
        {activeTab === 'games' && (
          <GamesHub />
        )}
        {activeTab === 'history' && (
          <ActivityHistory />
        )}
      </div>
    </div>
  );
}

export default Dashboard;

