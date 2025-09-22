const express = require('express');
const { body } = require('express-validator');
const { auth } = require('../middleware/auth');
const { voteThread, voteComment } = require('../controllers/voteController');

const router = express.Router();

// Validation rules
const voteValidation = [
  body('voteType')
    .isIn(['upvote', 'downvote'])
    .withMessage('Vote type must be either upvote or downvote')
];

// @route   POST /threads/:id/vote
// @desc    Vote on a thread
// @access  Private
router.post('/threads/:id/vote', auth, voteValidation, voteThread);

// @route   POST /comments/:id/vote
// @desc    Vote on a comment
// @access  Private
router.post('/comments/:id/vote', auth, voteValidation, voteComment);

module.exports = router;
