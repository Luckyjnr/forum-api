const Thread = require('../models/Thread');
const Comment = require('../models/Comment');

// @desc    Vote on a thread
// @route   POST /threads/:id/vote
// @access  Private
const voteThread = async (req, res) => {
  try {
    const { id } = req.params;
    const { voteType } = req.body;
    const userId = req.user.id;

    // Validate vote type
    if (!['upvote', 'downvote'].includes(voteType)) {
      return res.status(400).json({
        success: false,
        message: 'Vote type must be either upvote or downvote'
      });
    }

    const thread = await Thread.findById(id);
    if (!thread) {
      return res.status(404).json({
        success: false,
        message: 'Thread not found'
      });
    }

    // Check if user already voted
    const existingVote = thread.votes.find(vote => vote.user.toString() === userId);
    
    if (existingVote) {
      // If same vote type, remove vote
      if (existingVote.voteType === voteType) {
        thread.votes = thread.votes.filter(vote => vote.user.toString() !== userId);
        thread.voteCount = thread.votes.reduce((count, vote) => {
          return count + (vote.voteType === 'upvote' ? 1 : -1);
        }, 0);
      } else {
        // If different vote type, update vote
        existingVote.voteType = voteType;
        thread.voteCount = thread.votes.reduce((count, vote) => {
          return count + (vote.voteType === 'upvote' ? 1 : -1);
        }, 0);
      }
    } else {
      // Add new vote
      thread.votes.push({ user: userId, voteType });
      thread.voteCount = thread.votes.reduce((count, vote) => {
        return count + (vote.voteType === 'upvote' ? 1 : -1);
      }, 0);
    }

    await thread.save();

    res.json({
      success: true,
      message: 'Vote updated successfully',
      data: {
        threadId: thread._id,
        voteCount: thread.voteCount,
        userVote: thread.votes.find(vote => vote.user.toString() === userId)?.voteType || null
      }
    });
  } catch (error) {
    console.error('Error voting on thread:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while voting on thread'
    });
  }
};

// @desc    Vote on a comment
// @route   POST /comments/:id/vote
// @access  Private
const voteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { voteType } = req.body;
    const userId = req.user.id;

    // Validate vote type
    if (!['upvote', 'downvote'].includes(voteType)) {
      return res.status(400).json({
        success: false,
        message: 'Vote type must be either upvote or downvote'
      });
    }

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if user already voted
    const existingVote = comment.votes.find(vote => vote.user.toString() === userId);
    
    if (existingVote) {
      // If same vote type, remove vote
      if (existingVote.voteType === voteType) {
        comment.votes = comment.votes.filter(vote => vote.user.toString() !== userId);
        comment.voteCount = comment.votes.reduce((count, vote) => {
          return count + (vote.voteType === 'upvote' ? 1 : -1);
        }, 0);
      } else {
        // If different vote type, update vote
        existingVote.voteType = voteType;
        comment.voteCount = comment.votes.reduce((count, vote) => {
          return count + (vote.voteType === 'upvote' ? 1 : -1);
        }, 0);
      }
    } else {
      // Add new vote
      comment.votes.push({ user: userId, voteType });
      comment.voteCount = comment.votes.reduce((count, vote) => {
        return count + (vote.voteType === 'upvote' ? 1 : -1);
      }, 0);
    }

    await comment.save();

    res.json({
      success: true,
      message: 'Vote updated successfully',
      data: {
        commentId: comment._id,
        voteCount: comment.voteCount,
        userVote: comment.votes.find(vote => vote.user.toString() === userId)?.voteType || null
      }
    });
  } catch (error) {
    console.error('Error voting on comment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while voting on comment'
    });
  }
};

module.exports = {
  voteThread,
  voteComment
};
