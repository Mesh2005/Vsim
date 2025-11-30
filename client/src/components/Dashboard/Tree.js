import React from 'react';
import { motion } from 'framer-motion';
import './Tree.css';

function Tree({ tree }) {
  const growthPercentage = (tree.growthStage / 10) * 100;
  const experiencePercentage = (tree.experience / tree.experienceToNextStage) * 100;

  const getTreeEmoji = (stage, species) => {
    const emojis = {
      oak: ['🌱', '🌿', '🌿', '🌳', '🌳', '🌳', '🌳', '🌳', '🌳', '🌳', '🌳'],
      pine: ['🌱', '🌿', '🌿', '🌲', '🌲', '🌲', '🌲', '🌲', '🌲', '🌲', '🌲'],
      maple: ['🌱', '🌿', '🌿', '🍁', '🍁', '🍁', '🍁', '🍁', '🍁', '🍁', '🍁'],
      cherry: ['🌱', '🌿', '🌿', '🌸', '🌸', '🌸', '🌸', '🌸', '🌸', '🌸', '🌸'],
      bamboo: ['🌱', '🌿', '🌿', '🎋', '🎋', '🎋', '🎋', '🎋', '🎋', '🎋', '🎋'],
      palm: ['🌱', '🌿', '🌿', '🌴', '🌴', '🌴', '🌴', '🌴', '🌴', '🌴', '🌴'],
    };
    return emojis[species]?.[Math.min(stage, 10)] || '🌱';
  };

  const getSize = (stage) => {
    return 40 + (stage * 8);
  };

  return (
    <motion.div
      className="tree-card"
      whileHover={{ scale: 1.05, y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className="tree-visual">
        <motion.div
          className="tree-emoji"
          style={{
            fontSize: `${getSize(tree.growthStage)}px`,
            color: tree.color
          }}
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          {getTreeEmoji(tree.growthStage, tree.species)}
        </motion.div>
      </div>
      
      <div className="tree-info">
        <h3>{tree.name}</h3>
        <p className="tree-species">{tree.species.charAt(0).toUpperCase() + tree.species.slice(1)}</p>
        
        <div className="tree-stats">
          <div className="stat-row">
            <span>Stage:</span>
            <span className="stat-value">{tree.growthStage}/10</span>
          </div>
          
          <div className="progress-bar-container">
            <div className="progress-label">Growth</div>
            <div className="progress-bar">
              <motion.div
                className="progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${growthPercentage}%` }}
                transition={{ duration: 0.5 }}
                style={{ backgroundColor: tree.color }}
              />
            </div>
          </div>
          
          <div className="progress-bar-container">
            <div className="progress-label">Experience: {tree.experience}/{tree.experienceToNextStage}</div>
            <div className="progress-bar">
              <motion.div
                className="progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${experiencePercentage}%` }}
                transition={{ duration: 0.5 }}
                style={{ backgroundColor: '#667eea' }}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default Tree;

