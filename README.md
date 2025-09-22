# Forum API

A RESTful API for a forum application with user authentication, threads, and nested comments functionality.

## Features

- **User Authentication**: JWT-based authentication with signup and login
- **Threads Management**: Create, read, and delete threads (admin only)
- **Nested Comments**: Add comments to threads and reply to comments
- **Role-based Access**: User and admin roles with different permissions
- **Data Validation**: Input validation using express-validator
- **MongoDB Integration**: Mongoose ODM for database operations

## API Endpoints

### Authentication
- `POST /auth/signup` - Register a new user
- `POST /auth/login` - Login user and get JWT token

### Threads
- `POST /threads` - Create a new thread (requires authentication)
- `GET /threads` - Get all threads
- `GET /threads/:id` - Get single thread with nested comments
- `DELETE /threads/:id` - Delete thread (admin only)

### Comments
- `POST /threads/:id/comments` - Add comment to thread (requires authentication)
- `POST /comments/:id/reply` - Reply to a comment (requires authentication)
- `GET /threads/:id/comments` - Get all comments for a thread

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
- `isActive`: Boolean (default: true)

### Comment
- `content`: String (required)
- `author`: ObjectId (ref: User)
- `thread`: ObjectId (ref: Thread)
- `parentComment`: ObjectId (ref: Comment, optional)
- `replies`: Array of ObjectIds (ref: Comment)
- `isActive`: Boolean (default: true)

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- express-validator
- CORS

## License

ISC