const express = require('express');
const { auth, adminAuth } = require('../middleware/auth');
const {
  getAllThreads,
  deleteComment,
  getAllUsers,
  getAllComments
} = require('../controllers/adminController');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(auth);
router.use(adminAuth);

// @route   GET /admin/threads
// @desc    Get all threads (admin view)
// @access  Private (Admin)
router.get('/threads', getAllThreads);

// @route   GET /admin/users
// @desc    Get all users (admin view)
// @access  Private (Admin)
router.get('/users', getAllUsers);

// @route   GET /admin/comments
// @desc    Get all comments (admin view)
// @access  Private (Admin)
router.get('/comments', getAllComments);

// @route   DELETE /admin/comments/:id
// @desc    Delete a comment (admin only)
// @access  Private (Admin)
router.delete('/comments/:id', deleteComment);

module.exports = router;
