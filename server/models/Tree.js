const mongoose = require('mongoose');

const treeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    default: 'My Tree'
  },
  species: {
    type: String,
    enum: ['oak', 'pine', 'maple', 'cherry', 'bamboo', 'palm'],
    default: 'oak'
  },
  growthStage: {
    type: Number,
    default: 0,
    min: 0,
    max: 10
  },
  experience: {
    type: Number,
    default: 0
  },
  experienceToNextStage: {
    type: Number,
    default: 100
  },
  plantedAt: {
    type: Date,
    default: Date.now
  },
  lastWatered: {
    type: Date,
    default: Date.now
  },
  isAlive: {
    type: Boolean,
    default: true
  },
  color: {
    type: String,
    default: '#4CAF50'
  }
});

// Calculate growth stage based on experience
treeSchema.methods.addExperience = function(amount) {
  this.experience += amount;
  
  // Check if tree can advance to next stage
  while (this.experience >= this.experienceToNextStage && this.growthStage < 10) {
    this.experience -= this.experienceToNextStage;
    this.growthStage += 1;
    this.experienceToNextStage = Math.floor(this.experienceToNextStage * 1.5);
  }
  
  this.lastWatered = new Date();
  return this.save();
};

module.exports = mongoose.model('Tree', treeSchema);




