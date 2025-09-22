const express = require('express');
const { body } = require('express-validator');
const { auth, adminAuth } = require('../middleware/auth');
const {
  createThread,
  getAllThreads,
  getThreadById,
  deleteThread
} = require('../controllers/threadController');
const {
  addComment,
  getThreadComments
} = require('../controllers/commentController');

const router = express.Router();

// Validation rules
const threadValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Content is required')
    .isLength({ min: 10, max: 5000 })
    .withMessage('Content must be between 10 and 5000 characters')
];

// @route   POST /threads
// @desc    Create a new thread
// @access  Private
router.post('/', auth, threadValidation, createThread);

// @route   GET /threads
// @desc    Get all threads
// @access  Public
router.get('/', getAllThreads);

// @route   GET /threads/:id
// @desc    Get single thread with nested comments
// @access  Public
router.get('/:id', getThreadById);

// @route   DELETE /threads/:id
// @desc    Delete thread (admin only)
// @access  Private (Admin)
router.delete('/:id', auth, adminAuth, deleteThread);

// Comment routes for threads
const commentValidation = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Content is required')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Content must be between 1 and 2000 characters')
];

// @route   POST /threads/:id/comments
// @desc    Add comment to thread
// @access  Private
router.post('/:id/comments', auth, commentValidation, addComment);

// @route   GET /threads/:id/comments
// @desc    Get all comments for a thread
// @access  Public
router.get('/:id/comments', getThreadComments);

module.exports = router;

