const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const db = require('../config/db');

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const tasks = await db.listTasks(req.user.id);
    return res.json(tasks);
  } catch (err) {
    console.error('Get tasks error:', err);
    return res.status(500).json({ message: err.message || 'Failed to get tasks.' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Invalid task ID.' });
    }

    const task = await db.getTaskById(id, req.user.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    return res.json(task);
  } catch (err) {
    console.error('Get task error:', err);
    return res.status(500).json({ message: err.message || 'Failed to get task.' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, dueDate } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Task title is required.' });
    }

    const task = await db.createTask({ title: title.trim(), description, dueDate, userId: req.user.id });
    return res.status(201).json(task);
  } catch (err) {
    console.error('Create task error:', err);
    return res.status(500).json({ message: err.message || 'Failed to create task.' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Invalid task ID.' });
    }

    const task = await db.updateTask({
      id,
      userId: req.user.id,
      title: req.body.title,
      description: req.body.description,
      dueDate: req.body.dueDate,
      completed: req.body.completed
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    return res.json(task);
  } catch (err) {
    console.error('Update task error:', err);
    return res.status(500).json({ message: err.message || 'Failed to update task.' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Invalid task ID.' });
    }

    const deleted = await db.deleteTask(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    return res.json({ message: 'Task deleted successfully.' });
  } catch (err) {
    console.error('Delete task error:', err);
    return res.status(500).json({ message: err.message || 'Failed to delete task.' });
  }
});

module.exports = router;
