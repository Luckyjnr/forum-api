const Thread = require('../models/Thread');
const Comment = require('../models/Comment');
const User = require('../models/User');

// @desc    Get all threads (admin view)
// @route   GET /admin/threads
// @access  Private (Admin)
const getAllThreads = async (req, res) => {
  try {
    const threads = await Thread.find()
      .populate('author', 'name email')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: threads.length,
      data: threads
    });
  } catch (error) {
    console.error('Error fetching threads for admin:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching threads'
    });
  }
};

// @desc    Delete a comment (admin only)
// @route   DELETE /admin/comments/:id
// @access  Private (Admin)
const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Soft delete by setting isActive to false
    comment.isActive = false;
    await comment.save();

    // Also remove from thread's comments array
    await Thread.findByIdAndUpdate(
      comment.thread,
      { $pull: { comments: id } }
    );

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting comment'
    });
  }
};

// @desc    Get all users (admin view)
// @route   GET /admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Error fetching users for admin:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
};

// @desc    Get all comments (admin view)
// @route   GET /admin/comments
// @access  Private (Admin)
const getAllComments = async (req, res) => {
  try {
    const comments = await Comment.find()
      .populate('author', 'name email')
      .populate('thread', 'title')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: comments.length,
      data: comments
    });
  } catch (error) {
    console.error('Error fetching comments for admin:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching comments'
    });
  }
};

module.exports = {
  getAllThreads,
  deleteComment,
  getAllUsers,
  getAllComments
};
