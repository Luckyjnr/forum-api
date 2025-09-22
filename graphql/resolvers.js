const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Thread = require('../models/Thread');
const Comment = require('../models/Comment');

// Helper function to generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Helper function to check if user is admin
const isAdmin = (user) => {
  return user && user.role === 'admin';
};

const resolvers = {
  Query: {
    // Get all threads
    threads: async () => {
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
        return threads;
      } catch (error) {
        throw new Error('Failed to fetch threads');
      }
    },

    // Get single thread
    thread: async ({ id }) => {
      try {
        const thread = await Thread.findById(id)
          .populate('author', 'name email')
          .populate({
            path: 'comments',
            match: { isActive: true },
            populate: {
              path: 'author',
              select: 'name email'
            }
          });
        
        if (!thread || !thread.isActive) {
          throw new Error('Thread not found');
        }
        return thread;
      } catch (error) {
        throw new Error('Failed to fetch thread');
      }
    },

    // Get thread comments
    threadComments: async ({ threadId }) => {
      try {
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
          .sort({ createdAt: -1 });
        return comments;
      } catch (error) {
        throw new Error('Failed to fetch comments');
      }
    },

    // Admin queries
    allThreads: async (_, __, { user }) => {
      if (!isAdmin(user)) {
        throw new Error('Admin access required');
      }
      try {
        const threads = await Thread.find()
          .populate('author', 'name email')
          .populate('comments')
          .sort({ createdAt: -1 });
        return threads;
      } catch (error) {
        throw new Error('Failed to fetch all threads');
      }
    },

    allUsers: async (_, __, { user }) => {
      if (!isAdmin(user)) {
        throw new Error('Admin access required');
      }
      try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        return users;
      } catch (error) {
        throw new Error('Failed to fetch users');
      }
    },

    allComments: async (_, __, { user }) => {
      if (!isAdmin(user)) {
        throw new Error('Admin access required');
      }
      try {
        const comments = await Comment.find()
          .populate('author', 'name email')
          .populate('thread', 'title')
          .sort({ createdAt: -1 });
        return comments;
      } catch (error) {
        throw new Error('Failed to fetch all comments');
      }
    }
  },

  Mutation: {
    // User signup
    signup: async ({ input }) => {
      try {
        const { name, email, password } = input;
        
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
          throw new Error('User already exists');
        }

        // Create new user
        const user = new User({ name, email, password });
        await user.save();

        const token = generateToken(user._id);
        return {
          token,
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString()
          }
        };
      } catch (error) {
        throw new Error(error.message || 'Failed to create user');
      }
    },

    // User login
    login: async ({ input }) => {
      try {
        const { email, password } = input;
        
        // Find user
        const user = await User.findOne({ email });
        if (!user) {
          throw new Error('Invalid credentials');
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
          throw new Error('Invalid credentials');
        }

        const token = generateToken(user._id);
        return {
          token,
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString()
          }
        };
      } catch (error) {
        throw new Error(error.message || 'Failed to login');
      }
    },

    // Create thread
    createThread: async ({ input }, { user }) => {
      if (!user) {
        throw new Error('Authentication required');
      }
      
      try {
        const { title, content } = input;
        const thread = new Thread({
          title,
          content,
          author: user.id
        });
        await thread.save();
        
        return await Thread.findById(thread._id)
          .populate('author', 'name email');
      } catch (error) {
        throw new Error('Failed to create thread');
      }
    },

    // Delete thread (admin only)
    deleteThread: async ({ id }, { user }) => {
      if (!isAdmin(user)) {
        throw new Error('Admin access required');
      }
      
      try {
        const thread = await Thread.findById(id);
        if (!thread) {
          throw new Error('Thread not found');
        }
        
        thread.isActive = false;
        await thread.save();
        return 'Thread deleted successfully';
      } catch (error) {
        throw new Error('Failed to delete thread');
      }
    },

    // Add comment
    addComment: async ({ threadId, input }, { user }) => {
      if (!user) {
        throw new Error('Authentication required');
      }
      
      try {
        const { content } = input;
        const comment = new Comment({
          content,
          author: user.id,
          thread: threadId
        });
        await comment.save();
        
        // Add comment to thread
        await Thread.findByIdAndUpdate(threadId, {
          $push: { comments: comment._id }
        });
        
        return await Comment.findById(comment._id)
          .populate('author', 'name email');
      } catch (error) {
        throw new Error('Failed to add comment');
      }
    },

    // Reply to comment
    replyToComment: async ({ commentId, input }, { user }) => {
      if (!user) {
        throw new Error('Authentication required');
      }
      
      try {
        const { content } = input;
        const parentComment = await Comment.findById(commentId);
        if (!parentComment) {
          throw new Error('Parent comment not found');
        }
        
        const reply = new Comment({
          content,
          author: user.id,
          thread: parentComment.thread,
          parentComment: commentId
        });
        await reply.save();
        
        // Add reply to parent comment
        await Comment.findByIdAndUpdate(commentId, {
          $push: { replies: reply._id }
        });
        
        return await Comment.findById(reply._id)
          .populate('author', 'name email');
      } catch (error) {
        throw new Error('Failed to reply to comment');
      }
    },

    // Delete comment (admin only)
    deleteComment: async ({ id }, { user }) => {
      if (!isAdmin(user)) {
        throw new Error('Admin access required');
      }
      
      try {
        const comment = await Comment.findById(id);
        if (!comment) {
          throw new Error('Comment not found');
        }
        
        comment.isActive = false;
        await comment.save();
        
        // Remove from thread
        await Thread.findByIdAndUpdate(comment.thread, {
          $pull: { comments: id }
        });
        
        return 'Comment deleted successfully';
      } catch (error) {
        throw new Error('Failed to delete comment');
      }
    },

    // Vote on thread
    voteThread: async ({ threadId, input }, { user }) => {
      if (!user) {
        throw new Error('Authentication required');
      }
      
      try {
        const { voteType } = input;
        const thread = await Thread.findById(threadId);
        if (!thread) {
          throw new Error('Thread not found');
        }
        
        // Check if user already voted
        const existingVote = thread.votes.find(vote => vote.user.toString() === user.id);
        
        if (existingVote) {
          if (existingVote.voteType === voteType) {
            // Remove vote
            thread.votes = thread.votes.filter(vote => vote.user.toString() !== user.id);
          } else {
            // Update vote
            existingVote.voteType = voteType;
          }
        } else {
          // Add new vote
          thread.votes.push({ user: user.id, voteType });
        }
        
        // Recalculate vote count
        thread.voteCount = thread.votes.reduce((count, vote) => {
          return count + (vote.voteType === 'upvote' ? 1 : -1);
        }, 0);
        
        await thread.save();
        return await Thread.findById(threadId).populate('author', 'name email');
      } catch (error) {
        throw new Error('Failed to vote on thread');
      }
    },

    // Vote on comment
    voteComment: async ({ commentId, input }, { user }) => {
      if (!user) {
        throw new Error('Authentication required');
      }
      
      try {
        const { voteType } = input;
        const comment = await Comment.findById(commentId);
        if (!comment) {
          throw new Error('Comment not found');
        }
        
        // Check if user already voted
        const existingVote = comment.votes.find(vote => vote.user.toString() === user.id);
        
        if (existingVote) {
          if (existingVote.voteType === voteType) {
            // Remove vote
            comment.votes = comment.votes.filter(vote => vote.user.toString() !== user.id);
          } else {
            // Update vote
            existingVote.voteType = voteType;
          }
        } else {
          // Add new vote
          comment.votes.push({ user: user.id, voteType });
        }
        
        // Recalculate vote count
        comment.voteCount = comment.votes.reduce((count, vote) => {
          return count + (vote.voteType === 'upvote' ? 1 : -1);
        }, 0);
        
        await comment.save();
        return await Comment.findById(commentId).populate('author', 'name email');
      } catch (error) {
        throw new Error('Failed to vote on comment');
      }
    }
  }
};

module.exports = resolvers;
