const { buildSchema } = require('graphql');

const schema = buildSchema(`
  type User {
    _id: ID!
    name: String!
    email: String!
    role: String!
    createdAt: String!
    updatedAt: String!
  }

  type Vote {
    user: ID!
    voteType: String!
  }

  type Comment {
    _id: ID!
    content: String!
    author: User!
    thread: ID!
    parentComment: ID
    replies: [Comment!]!
    votes: [Vote!]!
    voteCount: Int!
    isActive: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  type Thread {
    _id: ID!
    title: String!
    content: String!
    author: User!
    comments: [Comment!]!
    votes: [Vote!]!
    voteCount: Int!
    isActive: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  input UserInput {
    name: String!
    email: String!
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input ThreadInput {
    title: String!
    content: String!
  }

  input CommentInput {
    content: String!
  }

  input VoteInput {
    voteType: String!
  }

  type Query {
    # Public queries
    threads: [Thread!]!
    thread(id: ID!): Thread
    threadComments(threadId: ID!): [Comment!]!
    
    # Admin queries
    allThreads: [Thread!]!
    allUsers: [User!]!
    allComments: [Comment!]!
  }

  type Mutation {
    # Authentication
    signup(input: UserInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    
    # Threads
    createThread(input: ThreadInput!): Thread!
    deleteThread(id: ID!): String!
    
    # Comments
    addComment(threadId: ID!, input: CommentInput!): Comment!
    replyToComment(commentId: ID!, input: CommentInput!): Comment!
    deleteComment(id: ID!): String!
    
    # Voting
    voteThread(threadId: ID!, input: VoteInput!): Thread!
    voteComment(commentId: ID!, input: VoteInput!): Comment!
  }
`);

module.exports = schema;
