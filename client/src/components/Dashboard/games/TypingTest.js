import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import './TypingTest.css';

const SAMPLE_TEXTS = [
  "The quick brown fox jumps over the lazy dog.",
  "Plant trees to save the planet and grow your virtual garden.",
  "Productivity and environmental awareness go hand in hand.",
  "Complete tasks and pomodoros to earn experience points.",
  "Every small action contributes to a greener future."
];

function TypingTest({ onComplete, onClose }) {
  const [text, setText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [completed, setCompleted] = useState(false);
  const inputRef = useRef(null);

  const calculateStats = useCallback(() => {
    if (!startTime || !text || text.length === 0) return;

    const timeElapsed = (Date.now() - startTime) / 1000 / 60; // minutes
    if (timeElapsed > 0) {
      const wordsTyped = userInput.trim().split(/\s+/).filter(w => w.length > 0).length;
      const calculatedWpm = Math.round(wordsTyped / timeElapsed);
      setWpm(calculatedWpm || 0);
    }

    // Calculate accuracy
    if (text.length > 0) {
      let correctChars = 0;
      const minLength = Math.min(userInput.length, text.length);
      for (let i = 0; i < minLength; i++) {
        if (userInput[i] === text[i]) {
          correctChars++;
        }
      }
      const calculatedAccuracy = Math.round((correctChars / text.length) * 100);
      setAccuracy(Math.max(0, Math.min(100, calculatedAccuracy)));
    }
  }, [startTime, text, userInput]);

  const handleComplete = useCallback(() => {
    if (completed || !startTime || !text) return;
    
    // Calculate final stats before completing
    const timeElapsed = (Date.now() - startTime) / 1000 / 60; // minutes
    const wordsTyped = userInput.trim().split(/\s+/).filter(w => w.length > 0).length;
    const finalWpm = timeElapsed > 0 ? Math.round(wordsTyped / timeElapsed) : 0;
    
    let correctChars = 0;
    if (text.length > 0) {
      for (let i = 0; i < Math.min(userInput.length, text.length); i++) {
        if (userInput[i] === text[i]) {
          correctChars++;
        }
      }
    }
    const finalAccuracy = text.length > 0 ? Math.round((correctChars / text.length) * 100) : 100;
    
    setWpm(finalWpm);
    setAccuracy(finalAccuracy);
    setCompleted(true);
    const duration = (Date.now() - startTime) / 1000;
    
    if (onComplete) {
      onComplete({ wpm: finalWpm, accuracy: finalAccuracy, duration });
    }
  }, [completed, startTime, text, userInput, onComplete]);

  useEffect(() => {
    const randomText = SAMPLE_TEXTS[Math.floor(Math.random() * SAMPLE_TEXTS.length)];
    setText(randomText);
    setUserInput('');
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setCompleted(false);
    
    // Focus input after a short delay
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  }, []);

  useEffect(() => {
    if (userInput && !startTime) {
      setStartTime(Date.now());
    }

    if (text && userInput) {
      if (userInput === text) {
        handleComplete();
      } else {
        calculateStats();
      }
    }
  }, [userInput, text, startTime, handleComplete, calculateStats]);

  const getCharClass = (index) => {
    if (index >= userInput.length) return '';
    if (userInput[index] === text[index]) return 'correct';
    return 'incorrect';
  };

  if (completed) {
    return (
      <motion.div
        className="typing-test"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="test-complete">
          <h2>🎉 Test Complete!</h2>
          <div className="results">
            <div className="result-item">
              <span className="label">Words Per Minute:</span>
              <span className="value">{wpm} WPM</span>
            </div>
            <div className="result-item">
              <span className="label">Accuracy:</span>
              <span className="value">{accuracy}%</span>
            </div>
          </div>
          <button onClick={onClose} className="close-btn">Close</button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="typing-test">
      <div className="test-header">
        <div className="test-stats">
          <div>WPM: {wpm}</div>
          <div>Accuracy: {accuracy}%</div>
        </div>
        <button onClick={onClose} className="close-btn">✕</button>
      </div>

      <div className="text-display">
        {text.split('').map((char, index) => (
          <span
            key={index}
            className={`char ${getCharClass(index)} ${
              index === userInput.length ? 'current' : ''
            }`}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </div>

      <textarea
        ref={inputRef}
        className="typing-input"
        value={userInput}
        onChange={(e) => {
          if (!completed) {
            setUserInput(e.target.value);
          }
        }}
        onKeyDown={(e) => {
          if (completed) {
            e.preventDefault();
          }
        }}
        placeholder="Start typing the text above..."
        rows="3"
        disabled={completed}
      />
      {!text && (
        <div className="loading-text">Loading text...</div>
      )}
    </div>
  );
}

export default TypingTest;

