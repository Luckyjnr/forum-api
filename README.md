# Forum API

A comprehensive RESTful API and GraphQL endpoint for a forum application with user authentication, threads, nested comments, voting system, and admin moderation features.

## Features

- **User Authentication**: JWT-based authentication with signup and login
- **Threads Management**: Create, read, and delete threads (admin only)
- **Nested Comments**: Add comments to threads and reply to comments
- **Voting System**: Upvote/downvote threads and comments with double-vote prevention
- **Admin Moderation**: Admin-only routes for content management
- **Role-based Access**: User and admin roles with different permissions
- **GraphQL Support**: Complete GraphQL API with GraphiQL interface
- **Data Validation**: Input validation using express-validator
- **MongoDB Integration**: Mongoose ODM for database operations

## API Endpoints

### Authentication
- `POST /auth/signup` - Register a new user
- `POST /auth/login` - Login user and get JWT token
- `POST /auth/create-admin` - Create admin user (with admin key)
- `POST /auth/promote/:userId` - Promote user to admin (admin only)

### Threads
- `POST /threads` - Create a new thread (requires authentication)
- `GET /threads` - Get all threads
- `GET /threads/:id` - Get single thread with nested comments
- `DELETE /threads/:id` - Delete thread (admin only)

### Comments
- `POST /threads/:id/comments` - Add comment to thread (requires authentication)
- `POST /comments/:id/reply` - Reply to a comment (requires authentication)
- `GET /threads/:id/comments` - Get all comments for a thread

### Voting System
- `POST /threads/:id/vote` - Vote on a thread (upvote/downvote)
- `POST /comments/:id/vote` - Vote on a comment (upvote/downvote)

### Admin Moderation
- `GET /admin/threads` - Get all threads (admin only)
- `GET /admin/users` - Get all users (admin only)
- `GET /admin/comments` - Get all comments (admin only)
- `DELETE /admin/comments/:id` - Delete a comment (admin only)

### GraphQL
- `POST /graphql` - GraphQL endpoint
- `GET /graphql` - GraphiQL playground interface

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   - Copy `config.env` and update the values
   - Set your MongoDB connection string
   - Set a secure JWT secret

4. Start the server:
   ```bash
   npm start
   ```

5. **Create your first admin user** (IMPORTANT):
   ```bash
   POST http://localhost:3000/auth/create-admin
   Content-Type: application/json
   
   {
     "name": "Admin User",
     "email": "admin@example.com",
     "password": "admin123"
   }
   ```

## Environment Variables

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/forum-api
JWT_SECRET=your-super-secret-jwt-key
```

## Usage Examples

### 1. Register a new user
```bash
POST http://localhost:3000/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### 2. Login
```bash
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### 3. Create a thread (requires authentication)
```bash
POST http://localhost:3000/threads
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "title": "My First Thread",
  "content": "This is the content of my thread"
}
```

### 4. Add a comment to a thread
```bash
POST http://localhost:3000/threads/THREAD_ID/comments
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "content": "This is a comment on the thread"
}
```

### 5. Reply to a comment
```bash
POST http://localhost:3000/comments/COMMENT_ID/reply
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "content": "This is a reply to the comment"
}
```

### 6. Vote on a thread
```bash
POST http://localhost:3000/threads/THREAD_ID/vote
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "voteType": "upvote"
}
```

### 7. Vote on a comment
```bash
POST http://localhost:3000/comments/COMMENT_ID/vote
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "voteType": "downvote"
}
```

### 8. Admin - Get all threads
```bash
GET http://localhost:3000/admin/threads
Authorization: Bearer ADMIN_JWT_TOKEN
```

### 9. Admin - Delete a comment
```bash
DELETE http://localhost:3000/admin/comments/COMMENT_ID
Authorization: Bearer ADMIN_JWT_TOKEN
```

## GraphQL Usage

### Access GraphiQL Interface
Visit `http://localhost:3000/graphql` in your browser to access the GraphiQL playground.

### Example GraphQL Queries

#### Get all threads
```graphql
query {
  threads {
    _id
    title
    content
    author {
      name
      email
    }
    voteCount
    createdAt
  }
}
```

#### Get single thread with comments
```graphql
query {
  thread(id: "THREAD_ID") {
    _id
    title
    content
    author {
      name
      email
    }
    comments {
      _id
      content
      author {
        name
      }
      voteCount
      replies {
        _id
        content
        author {
          name
        }
      }
    }
    voteCount
  }
}
```

#### Create a thread (requires authentication)
```graphql
mutation {
  createThread(input: {
    title: "My GraphQL Thread"
    content: "This thread was created via GraphQL"
  }) {
    _id
    title
    content
    author {
      name
    }
  }
}
```

#### Vote on a thread (requires authentication)
```graphql
mutation {
  voteThread(threadId: "THREAD_ID", input: {
    voteType: "upvote"
  }) {
    _id
    voteCount
  }
}
```

#### Login and get token
```graphql
mutation {
  login(input: {
    email: "john@example.com"
    password: "password123"
  }) {
    token
    user {
      _id
      name
      email
      role
    }
  }
}
```

## Database Schema

### User
- `name`: String (required)
- `email`: String (required, unique)
- `password`: String (required, hashed)
- `role`: String (enum: 'user', 'admin', default: 'user')

### Thread
- `title`: String (required)
- `content`: String (required)
- `author`: ObjectId (ref: User)
- `comments`: Array of ObjectIds (ref: Comment)
- `votes`: Array of vote objects with user and voteType
- `voteCount`: Number (calculated from votes)
- `isActive`: Boolean (default: true)

### Comment
- `content`: String (required)
- `author`: ObjectId (ref: User)
- `thread`: ObjectId (ref: Thread)
- `parentComment`: ObjectId (ref: Comment, optional)
- `replies`: Array of ObjectIds (ref: Comment)
- `votes`: Array of vote objects with user and voteType
- `voteCount`: Number (calculated from votes)
- `isActive`: Boolean (default: true)

### Vote Object
- `user`: ObjectId (ref: User)
- `voteType`: String (enum: 'upvote', 'downvote')

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- express-validator
- CORS
- GraphQL
- express-graphql

## AUTHOR
NOAH LUCKY