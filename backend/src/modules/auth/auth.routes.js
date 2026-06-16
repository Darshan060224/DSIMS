const express = require('express');
const router = express.Router();
const validate = require('../../middleware/validate');
const { registerSchema, loginSchema } = require('./auth.schema');
const { register, login } = require('./auth.controller');

/**
 * @route  POST /api/v1/auth/register
 * @desc   Register a new user
 * @access Public
 */
router.post('/register', validate(registerSchema), register);

/**
 * @route  POST /api/v1/auth/login
 * @desc   Login and receive a JWT token
 * @access Public
 */
router.post('/login', validate(loginSchema), login);

module.exports = router;
