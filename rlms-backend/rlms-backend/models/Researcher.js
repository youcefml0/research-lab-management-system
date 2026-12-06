const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const researcherSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['Professor', 'Doctor', 'PhD Student', 'Admin'],
    required: true
  },
  title: { type: String },
  specialization: { type: String },
  bio: { type: String },
  profilePicture: { type: String },
  affiliation: {
    type: String
  },
  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }
}, { timestamps: true });

/**
 * Pre-save middleware hook.
 * Automatically hashes the researcher's password before saving to the database
 * if the password field has been modified.
 */
researcherSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * Instance method to compare an entered plaintext password with the hashed password in the database.
 * @param {string} enteredPassword - The plain text password provided during login.
 * @returns {Promise<boolean>} True if passwords match, false otherwise.
 */
researcherSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Researcher', researcherSchema);
