const Researcher = require('../models/Researcher');
const Team = require('../models/Team');

/**
 * Retrieves a list of all researchers in the system.
 * Populates their team names but excludes their passwords.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getAllResearchers = async (req, res) => {
  try {
    const researchers = await Researcher.find().select('-password').populate('teamId', 'teamName');
    res.status(200).json(researchers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Retrieves a single researcher profile by their ID.
 * Excludes the password hash from the response.
 * @param {Object} req - Express request object containing the researcher ID.
 * @param {Object} res - Express response object.
 */
const getResearcherById = async (req, res) => {
  try {
    const researcher = await Researcher.findById(req.params.id).select('-password').populate('teamId');
    if (!researcher) {
      return res.status(404).json({ message: "Researcher not found" });
    }
    res.status(200).json(researcher);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Updates a researcher's profile details.
 * Prevents direct password updates through this endpoint.
 * @param {Object} req - Express request object containing update fields.
 * @param {Object} res - Express response object.
 */
const updateResearcher = async (req, res) => {
  try {
    const updateData = { ...req.body };
    delete updateData.password; // Do not update password here

    const researcher = await Researcher.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!researcher) {
      return res.status(404).json({ message: "Researcher not found" });
    }

    res.status(200).json(researcher);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Duplicate value: email already exists" });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Deletes a researcher account from the system.
 * Also automatically removes the researcher from any team's member list.
 * @param {Object} req - Express request object containing the researcher ID.
 * @param {Object} res - Express response object.
 */
const deleteResearcher = async (req, res) => {
  try {
    const researcher = await Researcher.findByIdAndDelete(req.params.id);
    if (!researcher) {
      return res.status(404).json({ message: "Researcher not found" });
    }

    // Also remove their _id from any Team's members array
    await Team.updateMany(
      { members: req.params.id },
      { $pull: { members: req.params.id } }
    );

    res.status(204).send();
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllResearchers,
  getResearcherById,
  updateResearcher,
  deleteResearcher
};
