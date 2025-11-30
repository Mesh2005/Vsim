import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import './MemoryGame.css';

const CARD_SYMBOLS = ['🌱', '🌳', '🌲', '🍁', '🌸', '🎋', '🌴', '🌿', '🌵', '🍄'];

function MemoryGame({ onComplete, onClose }) {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [time, setTime] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    initializeGame();
  }, [level]);

  useEffect(() => {
    let interval = null;
    if (gameStarted && !gameOver) {
      interval = setInterval(() => {
        setTime(time => time + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameStarted, gameOver]);

  const initializeGame = () => {
    const cardCount = 4 + level * 2;
    const symbols = CARD_SYMBOLS.slice(0, cardCount / 2);
    const cardPairs = [...symbols, ...symbols];
    
    // Shuffle
    for (let i = cardPairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
    }

    setCards(cardPairs.map((symbol, index) => ({ id: index, symbol, flipped: false })));
    setFlipped([]);
    setMatched([]);
    setTime(0);
    setGameOver(false);
  };

  const handleCardClick = (index) => {
    if (!gameStarted) {
      setGameStarted(true);
    }

    if (flipped.length === 2 || matched.includes(index) || flipped.includes(index)) {
      return;
    }

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      const [first, second] = newFlipped;
      if (cards[first].symbol === cards[second].symbol) {
        setMatched([...matched, first, second]);
        setScore(score + 10);
        setFlipped([]);

        if (matched.length + 2 === cards.length) {
          // Level complete
          setTimeout(() => {
            if (level < 5) {
              setLevel(level + 1);
              setGameStarted(false);
            } else {
              setGameOver(true);
              if (onComplete) {
                onComplete({ score: score + 10, time, level });
              }
            }
          }, 500);
        }
      } else {
        setTimeout(() => {
          setFlipped([]);
        }, 1000);
      }
    }
  };

  if (gameOver) {
    return (
      <motion.div
        className="memory-game"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="game-complete">
          <h2>🎉 Game Complete!</h2>
          <div className="final-stats">
            <div className="stat">
              <span className="label">Final Score:</span>
              <span className="value">{score}</span>
            </div>
            <div className="stat">
              <span className="label">Time:</span>
              <span className="value">{time}s</span>
            </div>
            <div className="stat">
              <span className="label">Level Reached:</span>
              <span className="value">{level}</span>
            </div>
          </div>
          <button onClick={onClose} className="close-btn">Close</button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="memory-game">
      <div className="game-header">
        <div className="game-stats">
          <div>Score: {score}</div>
          <div>Time: {time}s</div>
          <div>Level: {level}</div>
        </div>
        <button onClick={onClose} className="close-btn">✕</button>
      </div>

      <div className="cards-grid" style={{ gridTemplateColumns: `repeat(${Math.ceil(Math.sqrt(cards.length))}, 1fr)` }}>
        {cards.map((card, index) => {
          const isFlipped = flipped.includes(index) || matched.includes(index);
          return (
            <motion.div
              key={card.id}
              className={`card ${isFlipped ? 'flipped' : ''}`}
              onClick={() => handleCardClick(index)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="card-front">?</div>
              <div className="card-back">{card.symbol}</div>
            </motion.div>
          );
        })}
      </div>

      {!gameStarted && (
        <div className="game-start">
          <p>Click any card to start!</p>
        </div>
      )}
    </div>
  );
}

export default MemoryGame;




