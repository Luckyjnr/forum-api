const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Content is required'],
    trim: true,
    maxlength: [2000, 'Content cannot be more than 2000 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  thread: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Thread',
    required: true
  },
  parentComment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null
  },
  replies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  votes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    voteType: {
      type: String,
      enum: ['upvote', 'downvote'],
      required: true
    }
  }],
  voteCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Populate author when fetching comments
commentSchema.pre('find', function() {
  this.populate('author', 'name email');
});

commentSchema.pre('findOne', function() {
  this.populate('author', 'name email');
});

// Populate replies recursively
commentSchema.pre('find', function() {
  this.populate({
    path: 'replies',
    populate: {
      path: 'author',
      select: 'name email'
    }
  });
});

commentSchema.pre('findOne', function() {
  this.populate({
    path: 'replies',
    populate: {
      path: 'author',
      select: 'name email'
    }
  });
});

module.exports = mongoose.model('Comment', commentSchema);
