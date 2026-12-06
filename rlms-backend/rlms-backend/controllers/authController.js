const Researcher = require('../models/Researcher');
const jwt = require('jsonwebtoken');

/**
 * Generates a JWT token for authentication.
 * @param {string} _id - The user's ID.
 * @param {string} role - The user's role.
 * @returns {string} Signed JWT token valid for 7 days.
 */
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, fullName: user.fullName },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

/**
 * Registers a new researcher in the system.
 * Checks for existing email and saves the researcher.
 * @param {Object} req - Express request object containing researcher details in body.
 * @param {Object} res - Express response object.
 */
const register = async (req, res) => {
  try {
    const { fullName, email, password, affiliation } = req.body;

    const userExists = await Researcher.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Email is already in use" });
    }

    const user = await Researcher.create({
      fullName,
      email,
      password,
      role: 'PhD Student',
      affiliation
    });

    const token = generateToken(user);

    res.status(201).json({
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Authenticates a user and returns a JWT token.
 * Validates credentials against the database.
 * @param {Object} req - Express request object containing email and password.
 * @param {Object} res - Express response object.
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await Researcher.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user);

    res.status(200).json({
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Retrieves the profile of the currently authenticated user.
 * Excludes the password hash from the response.
 * @param {Object} req - Express request object containing authenticated user payload.
 * @param {Object} res - Express response object.
 */
const getMe = async (req, res) => {
  try {
    const user = await Researcher.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe
};
