const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { graphqlHTTP } = require('express-graphql');
const schema = require('./graphql/schema');
const resolvers = require('./graphql/resolvers');
const graphqlAuth = require('./middleware/graphqlAuth');

// Load environment variables
dotenv.config({ path: './config.env' });

// Import routes
const authRoutes = require('./routes/auth');
const threadRoutes = require('./routes/threads');
const commentRoutes = require('./routes/comments');
const voteRoutes = require('./routes/votes');
const adminRoutes = require('./routes/admin');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/auth', authRoutes);
app.use('/threads', threadRoutes);
app.use('/comments', commentRoutes);
app.use('/', voteRoutes);
app.use('/admin', adminRoutes);

// GraphQL endpoint
app.use('/graphql', graphqlHTTP(async (req) => ({
  schema: schema,
  rootValue: resolvers,
  context: await graphqlAuth(req),
  graphiql: true
})));

// Health check route
app.get('/', (req, res) => {
  res.json({
    message: 'Forum API is running!',
    version: '1.0.0',
    endpoints: {
      auth: {
        signup: 'POST /auth/signup',
        login: 'POST /auth/login',
        createAdmin: 'POST /auth/create-admin',
        promoteUser: 'POST /auth/promote/:userId (admin only)'
      },
      threads: {
        create: 'POST /threads',
        getAll: 'GET /threads',
        getById: 'GET /threads/:id',
        delete: 'DELETE /threads/:id (admin only)'
      },
      comments: {
        addToThread: 'POST /threads/:id/comments',
        replyToComment: 'POST /comments/:id/reply',
        getThreadComments: 'GET /threads/:id/comments'
      },
      votes: {
        voteThread: 'POST /threads/:id/vote',
        voteComment: 'POST /comments/:id/vote'
      },
      admin: {
        getAllThreads: 'GET /admin/threads',
        getAllUsers: 'GET /admin/users',
        getAllComments: 'GET /admin/comments',
        deleteComment: 'DELETE /admin/comments/:id'
      },
      graphql: {
        endpoint: 'POST /graphql',
        playground: 'GET /graphql (GraphiQL interface)'
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: 'Route not found',
    availableRoutes: [
      'GET /',
      'POST /auth/signup',
      'POST /auth/login',
      'POST /auth/create-admin',
      'POST /auth/promote/:userId',
      'POST /threads',
      'GET /threads',
      'GET /threads/:id',
      'DELETE /threads/:id',
      'POST /threads/:id/comments',
      'POST /comments/:id/reply',
      'GET /threads/:id/comments',
      'POST /threads/:id/vote',
      'POST /comments/:id/vote',
      'GET /admin/threads',
      'GET /admin/users',
      'GET /admin/comments',
      'DELETE /admin/comments/:id',
      'POST /graphql',
      'GET /graphql'
    ]
  });
});

module.exports = app;
