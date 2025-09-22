const { validationResult } = require('express-validator');
const Thread = require('../models/Thread');
const Comment = require('../models/Comment');

// @desc    Create a new thread
// @route   POST /threads
// @access  Private
const createThread = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, content } = req.body;

    const thread = await Thread.create({
      title,
      content,
      author: req.user._id
    });

    await thread.populate('author', 'name email');

    res.status(201).json({
      message: 'Thread created successfully',
      thread
    });
  } catch (error) {
    console.error('Create thread error:', error);
    res.status(500).json({ message: 'Server error while creating thread' });
  }
};

// @desc    Get all threads
// @route   GET /threads
// @access  Public
const getAllThreads = async (req, res) => {
  try {
    const threads = await Thread.find({ isActive: true })
      .populate('author', 'name email')
      .populate({
        path: 'comments',
        match: { isActive: true },
        populate: {
          path: 'author',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 });

    res.json({
      message: 'Threads retrieved successfully',
      count: threads.length,
      threads
    });
  } catch (error) {
    console.error('Get threads error:', error);
    res.status(500).json({ message: 'Server error while fetching threads' });
  }
};

// @desc    Get single thread with nested comments
// @route   GET /threads/:id
// @access  Public
const getThreadById = async (req, res) => {
  try {
    const thread = await Thread.findOne({ 
      _id: req.params.id, 
      isActive: true 
    })
      .populate('author', 'name email')
      .populate({
        path: 'comments',
        match: { isActive: true, parentComment: null },
        populate: [
          {
            path: 'author',
            select: 'name email'
          },
          {
            path: 'replies',
            match: { isActive: true },
            populate: {
              path: 'author',
              select: 'name email'
            }
          }
        ]
      });

    if (!thread) {
      return res.status(404).json({ message: 'Thread not found' });
    }

    res.json({
      message: 'Thread retrieved successfully',
      thread
    });
  } catch (error) {
    console.error('Get thread error:', error);
    res.status(500).json({ message: 'Server error while fetching thread' });
  }
};

// @desc    Delete thread (admin only)
// @route   DELETE /threads/:id
// @access  Private (Admin)
const deleteThread = async (req, res) => {
  try {
    const thread = await Thread.findById(req.params.id);

    if (!thread) {
      return res.status(404).json({ message: 'Thread not found' });
    }

    // Soft delete the thread
    thread.isActive = false;
    await thread.save();

    // Also soft delete all comments in this thread
    await Comment.updateMany(
      { thread: req.params.id },
      { isActive: false }
    );

    res.json({
      message: 'Thread deleted successfully'
    });
  } catch (error) {
    console.error('Delete thread error:', error);
    res.status(500).json({ message: 'Server error while deleting thread' });
  }
};

module.exports = {
  createThread,
  getAllThreads,
  getThreadById,
  deleteThread
};

