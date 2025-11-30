import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './PomodoroTimer.css';

const POMODORO_DURATION = 25 * 60; // 25 minutes in seconds
const SHORT_BREAK = 5 * 60; // 5 minutes
const LONG_BREAK = 15 * 60; // 15 minutes

function PomodoroTimer({ onComplete }) {
  const [timeLeft, setTimeLeft] = useState(POMODORO_DURATION);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('work'); // 'work', 'shortBreak', 'longBreak'
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft]);

  const handleComplete = async () => {
    setIsRunning(false);
    clearInterval(intervalRef.current);
    
    if (mode === 'work') {
      const newCount = completedPomodoros + 1;
      setCompletedPomodoros(newCount);
      
      // Notify backend
      if (onComplete) {
        const result = await onComplete(25);
        if (result) {
          // Show success message
        }
      }
      
      // Auto-start short break after 4 pomodoros, otherwise long break
      if (newCount % 4 === 0) {
        setMode('longBreak');
        setTimeLeft(LONG_BREAK);
      } else {
        setMode('shortBreak');
        setTimeLeft(SHORT_BREAK);
      }
    } else {
      // Break completed, return to work
      setMode('work');
      setTimeLeft(POMODORO_DURATION);
    }
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    if (mode === 'work') {
      setTimeLeft(POMODORO_DURATION);
    } else if (mode === 'shortBreak') {
      setTimeLeft(SHORT_BREAK);
    } else {
      setTimeLeft(LONG_BREAK);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = mode === 'work' 
    ? ((POMODORO_DURATION - timeLeft) / POMODORO_DURATION) * 100
    : mode === 'shortBreak'
    ? ((SHORT_BREAK - timeLeft) / SHORT_BREAK) * 100
    : ((LONG_BREAK - timeLeft) / LONG_BREAK) * 100;

  return (
    <div className="pomodoro-container">
      <div className="pomodoro-card">
        <div className="pomodoro-header">
          <h2>Pomodoro Timer</h2>
          <div className="mode-selector">
            <button
              className={mode === 'work' ? 'active' : ''}
              onClick={() => {
                setMode('work');
                setTimeLeft(POMODORO_DURATION);
                setIsRunning(false);
              }}
            >
              Work
            </button>
            <button
              className={mode === 'shortBreak' ? 'active' : ''}
              onClick={() => {
                setMode('shortBreak');
                setTimeLeft(SHORT_BREAK);
                setIsRunning(false);
              }}
            >
              Short Break
            </button>
            <button
              className={mode === 'longBreak' ? 'active' : ''}
              onClick={() => {
                setMode('longBreak');
                setTimeLeft(LONG_BREAK);
                setIsRunning(false);
              }}
            >
              Long Break
            </button>
          </div>
        </div>

        <div className="timer-display">
          <motion.div
            className="timer-circle"
            animate={{ scale: isRunning ? [1, 1.05, 1] : 1 }}
            transition={{ duration: 2, repeat: isRunning ? Infinity : 0 }}
          >
            <svg className="progress-ring" width="300" height="300">
              <circle
                className="progress-ring-background"
                cx="150"
                cy="150"
                r="140"
                fill="none"
                stroke="#e0e0e0"
                strokeWidth="10"
              />
              <motion.circle
                className="progress-ring-progress"
                cx="150"
                cy="150"
                r="140"
                fill="none"
                stroke={mode === 'work' ? '#f44336' : '#4CAF50'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 140}
                initial={{ strokeDashoffset: 2 * Math.PI * 140 }}
                animate={{
                  strokeDashoffset: 2 * Math.PI * 140 * (1 - progress / 100)
                }}
                transition={{ duration: 1 }}
              />
            </svg>
            <div className="timer-text">
              <AnimatePresence mode="wait">
                <motion.div
                  key={timeLeft}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.2, opacity: 0 }}
                  className="time-display"
                >
                  {formatTime(timeLeft)}
                </motion.div>
              </AnimatePresence>
              <div className="timer-mode">
                {mode === 'work' ? '⏱️ Focus Time' : mode === 'shortBreak' ? '☕ Short Break' : '🌴 Long Break'}
              </div>
            </div>
          </motion.div>
        </div>

        <div className="timer-controls">
          <motion.button
            className="control-btn primary"
            onClick={toggleTimer}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isRunning ? '⏸️ Pause' : '▶️ Start'}
          </motion.button>
          <motion.button
            className="control-btn secondary"
            onClick={resetTimer}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            🔄 Reset
          </motion.button>
        </div>

        <div className="pomodoro-stats">
          <div className="stat-item">
            <span className="stat-icon">🍅</span>
            <span className="stat-text">Completed: {completedPomodoros}</span>
          </div>
          <div className="stat-info">
            {mode === 'work' && (
              <p>Complete a Pomodoro to grow your trees! 🌱</p>
            )}
            {mode === 'shortBreak' && (
              <p>Take a short break, you've earned it! ☕</p>
            )}
            {mode === 'longBreak' && (
              <p>Time for a longer break! 🌴</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PomodoroTimer;




