const express = require('express');
const { body } = require('express-validator');
const { auth } = require('../middleware/auth');
const {
  addComment,
  replyToComment,
  getThreadComments
} = require('../controllers/commentController');

const router = express.Router();

// Validation rules
const commentValidation = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Content is required')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Content must be between 1 and 2000 characters')
];

// @route   POST /:id/reply
// @desc    Reply to a comment (nested comment)
// @access  Private
router.post('/:id/reply', auth, commentValidation, replyToComment);

module.exports = router;

