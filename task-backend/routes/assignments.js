// routes/assignments.js
const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

router.post('/', auth(['MANAGER']), async (req, res) => {
  const { taskId, memberId } = req.body;
  try {
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ msg: 'Task not found' });
    if (new Date(task.deadline) < new Date()) {
      return res.status(400).json({ msg: 'Cannot assign past deadline task' }); // Extra check
    }

    const assignment = new Assignment({ taskId, memberId });
    await assignment.save();
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get('/all', auth(['MANAGER']), async (req, res) => {
  try {
    const assignments = await Assignment.find().populate('taskId').populate('memberId', 'username');
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get('/my', auth(['MEMBER']), async (req, res) => {
  try {
    const assignments = await Assignment.find({ memberId: req.user.id }).populate('taskId');
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.put('/:id', auth(['MEMBER']), async (req, res) => {
  const { status } = req.body;
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment || assignment.memberId.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Access denied' });
    }
    assignment.status = status;
    await assignment.save();
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;