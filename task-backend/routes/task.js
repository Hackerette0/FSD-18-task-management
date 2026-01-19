// routes/tasks.js
const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const auth = require('../middleware/auth');

router.post('/', auth(['MANAGER']), async (req, res) => {
  const { title, description, startDate, deadline } = req.body;
  if (new Date(deadline) < new Date(startDate)) {
    return res.status(400).json({ msg: 'Deadline cannot be earlier than start date' });
  }
  try {
    const task = new Task({ title, description, startDate, deadline, createdBy: req.user.id });
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get('/', auth(['MANAGER']), async (req, res) => {
  try {
    const tasks = await Task.find({ createdBy: req.user.id });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;