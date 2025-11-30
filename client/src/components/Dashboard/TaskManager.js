import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './TaskManager.css';

function TaskManager({ tasks, onComplete, onAddTask }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskReward, setNewTaskReward] = useState(50);

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      onAddTask({
        title: newTaskTitle,
        description: newTaskDescription,
        experienceReward: newTaskReward
      });
      setNewTaskTitle('');
      setNewTaskDescription('');
      setNewTaskReward(50);
      setShowAddModal(false);
    }
  };

  const completedTasks = tasks.filter(t => t.completed);
  const activeTasks = tasks.filter(t => !t.completed);

  return (
    <div className="task-manager">
      <div className="task-header">
        <h2>Task Manager</h2>
        <motion.button
          className="add-task-btn"
          onClick={() => setShowAddModal(true)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          ➕ Add Task
        </motion.button>
      </div>

      <div className="tasks-container">
        <div className="tasks-section">
          <h3>Active Tasks ({activeTasks.length})</h3>
          {activeTasks.length === 0 ? (
            <div className="empty-tasks">
              <p>No active tasks. Add one to get started! 🌱</p>
            </div>
          ) : (
            <div className="tasks-list">
              <AnimatePresence>
                {activeTasks.map((task) => (
                  <motion.div
                    key={task._id}
                    className="task-item"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="task-content">
                      <h4>{task.title}</h4>
                      {task.description && <p>{task.description}</p>}
                      <div className="task-reward">
                        🌟 +{task.experienceReward} XP
                      </div>
                    </div>
                    <motion.button
                      className="complete-btn"
                      onClick={() => onComplete(task._id)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      ✓ Complete
                    </motion.button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        <div className="tasks-section">
          <h3>Completed Tasks ({completedTasks.length})</h3>
          {completedTasks.length === 0 ? (
            <div className="empty-tasks">
              <p>Complete tasks to see them here! ✅</p>
            </div>
          ) : (
            <div className="tasks-list completed">
              {completedTasks.map((task) => (
                <motion.div
                  key={task._id}
                  className="task-item completed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="task-content">
                    <h4>
                      <span className="checkmark">✓</span> {task.title}
                    </h4>
                    {task.description && <p>{task.description}</p>}
                    <div className="task-date">
                      Completed: {new Date(task.completedAt).toLocaleDateString()}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setShowAddModal(false)}
        >
          <motion.div
            className="task-modal"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Add New Task</h3>
            <div className="modal-form">
              <div className="form-group">
                <label>Task Title *</label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Enter task title"
                  maxLength={100}
                />
              </div>
              
              <div className="form-group">
                <label>Description (optional)</label>
                <textarea
                  value={newTaskDescription}
                  onChange={(e) => setNewTaskDescription(e.target.value)}
                  placeholder="Enter task description"
                  rows="3"
                  maxLength={500}
                />
              </div>
              
              <div className="form-group">
                <label>Experience Reward</label>
                <input
                  type="number"
                  value={newTaskReward}
                  onChange={(e) => setNewTaskReward(parseInt(e.target.value) || 50)}
                  min="10"
                  max="500"
                />
                <small>XP that will be added to your trees when completed</small>
              </div>
              
              <div className="modal-actions">
                <button onClick={() => setShowAddModal(false)}>Cancel</button>
                <button onClick={handleAddTask} disabled={!newTaskTitle.trim()}>
                  Add Task
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

export default TaskManager;




