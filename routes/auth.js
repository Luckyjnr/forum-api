const express = require('express');
const { body } = require('express-validator');
const { signup, login, createAdmin, promoteToAdmin } = require('../controllers/authController');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const signupValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
];

const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const adminValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
];

// @route   POST /auth/signup
// @desc    Register user
// @access  Public
router.post('/signup', signupValidation, signup);

// @route   POST /auth/login
// @desc    Login user
// @access  Public
router.post('/login', loginValidation, login);

// @route   POST /auth/create-admin
// @desc    Create admin user (initial setup)
// @access  Public (with admin key)
router.post('/create-admin', adminValidation, createAdmin);

// @route   POST /auth/promote/:userId
// @desc    Promote user to admin
// @access  Private (Admin)
router.post('/promote/:userId', auth, adminAuth, promoteToAdmin);

module.exports = router;
