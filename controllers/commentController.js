const { validationResult } = require('express-validator');
const Thread = require('../models/Thread');
const Comment = require('../models/Comment');

// @desc    Add comment to thread
// @route   POST /threads/:id/comments
// @access  Private
const addComment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { content } = req.body;
    const threadId = req.params.id;

    // Check if thread exists and is active
    const thread = await Thread.findOne({ _id: threadId, isActive: true });
    if (!thread) {
      return res.status(404).json({ message: 'Thread not found' });
    }

    // Create comment
    const comment = await Comment.create({
      content,
      author: req.user._id,
      thread: threadId
    });

    // Add comment to thread's comments array
    thread.comments.push(comment._id);
    await thread.save();

    await comment.populate('author', 'name email');

    res.status(201).json({
      message: 'Comment added successfully',
      comment
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Server error while adding comment' });
  }
};

// @desc    Reply to a comment (nested comment)
// @route   POST /comments/:id/reply
// @access  Private
const replyToComment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { content } = req.body;
    const parentCommentId = req.params.id;

    // Check if parent comment exists and is active
    const parentComment = await Comment.findOne({ 
      _id: parentCommentId, 
      isActive: true 
    });
    
    if (!parentComment) {
      return res.status(404).json({ message: 'Parent comment not found' });
    }

    // Create reply comment
    const reply = await Comment.create({
      content,
      author: req.user._id,
      thread: parentComment.thread,
      parentComment: parentCommentId
    });

    // Add reply to parent comment's replies array
    parentComment.replies.push(reply._id);
    await parentComment.save();

    await reply.populate('author', 'name email');

    res.status(201).json({
      message: 'Reply added successfully',
      reply
    });
  } catch (error) {
    console.error('Reply to comment error:', error);
    res.status(500).json({ message: 'Server error while adding reply' });
  }
};

// @desc    Get all comments for a thread
// @route   GET /threads/:id/comments
// @access  Public
const getThreadComments = async (req, res) => {
  try {
    const threadId = req.params.id;

    // Check if thread exists
    const thread = await Thread.findOne({ _id: threadId, isActive: true });
    if (!thread) {
      return res.status(404).json({ message: 'Thread not found' });
    }

    // Get all top-level comments (no parent) with their replies
    const comments = await Comment.find({
      thread: threadId,
      isActive: true,
      parentComment: null
    })
      .populate('author', 'name email')
      .populate({
        path: 'replies',
        match: { isActive: true },
        populate: {
          path: 'author',
          select: 'name email'
        }
      })
      .sort({ createdAt: 1 });

    res.json({
      message: 'Comments retrieved successfully',
      count: comments.length,
      comments
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ message: 'Server error while fetching comments' });
  }
};

module.exports = {
  addComment,
  replyToComment,
  getThreadComments
};

