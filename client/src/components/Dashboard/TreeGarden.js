import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Tree from './Tree';
import './TreeGarden.css';

const TREE_SPECIES = [
  { name: 'Oak', value: 'oak', emoji: '🌳', color: '#8B4513' },
  { name: 'Pine', value: 'pine', emoji: '🌲', color: '#228B22' },
  { name: 'Maple', value: 'maple', emoji: '🍁', color: '#FF4500' },
  { name: 'Cherry', value: 'cherry', emoji: '🌸', color: '#FFB6C1' },
  { name: 'Bamboo', value: 'bamboo', emoji: '🎋', color: '#9ACD32' },
  { name: 'Palm', value: 'palm', emoji: '🌴', color: '#228B22' },
];

function TreeGarden({ trees, onPlantTree }) {
  const [showPlantModal, setShowPlantModal] = useState(false);
  const [treeName, setTreeName] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState('oak');

  const handlePlant = () => {
    if (treeName.trim()) {
      const speciesData = TREE_SPECIES.find(s => s.value === selectedSpecies);
      onPlantTree({
        name: treeName,
        species: selectedSpecies,
        color: speciesData.color
      });
      setTreeName('');
      setShowPlantModal(false);
    }
  };

  return (
    <div className="tree-garden">
      <div className="garden-header">
        <h2>Your Garden</h2>
        <motion.button
          className="plant-btn"
          onClick={() => setShowPlantModal(true)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          🌱 Plant New Tree
        </motion.button>
      </div>

      {trees.length === 0 ? (
        <motion.div
          className="empty-garden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="empty-icon">🌱</div>
          <p>Your garden is empty! Plant your first tree to get started.</p>
        </motion.div>
      ) : (
        <div className="garden-grid">
          {trees.map((tree, index) => (
            <motion.div
              key={tree._id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <Tree tree={tree} />
            </motion.div>
          ))}
        </div>
      )}

      {showPlantModal && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setShowPlantModal(false)}
        >
          <motion.div
            className="plant-modal"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Plant a New Tree</h3>
            <div className="modal-form">
              <input
                type="text"
                placeholder="Tree name"
                value={treeName}
                onChange={(e) => setTreeName(e.target.value)}
                maxLength={20}
              />
              <div className="species-selector">
                {TREE_SPECIES.map((species) => (
                  <button
                    key={species.value}
                    className={selectedSpecies === species.value ? 'selected' : ''}
                    onClick={() => setSelectedSpecies(species.value)}
                  >
                    <span className="species-emoji">{species.emoji}</span>
                    <span>{species.name}</span>
                  </button>
                ))}
              </div>
              <div className="modal-actions">
                <button onClick={() => setShowPlantModal(false)}>Cancel</button>
                <button onClick={handlePlant} disabled={!treeName.trim()}>
                  Plant
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

export default TreeGarden;




