const Team = require('../models/Team');
const Publication = require('../models/Publication');
const Researcher = require('../models/Researcher');

/**
 * Retrieves all research teams.
 * Populates details about the team leader, members, and associated publications.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find()
      .populate('leader', 'fullName email')
      .populate('members', 'fullName role')
      .populate('publications', 'title year');
    res.status(200).json(teams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Retrieves a specific research team by its ID.
 * Fully populates leader, members, and publications data.
 * @param {Object} req - Express request object containing team ID.
 * @param {Object} res - Express response object.
 */
const getTeamById = async (req, res) => {
  try {
    let team = await Team.findById(req.params.id)
      .populate('leader', 'fullName email')
      .populate('members', 'fullName role')
      .populate('publications', 'title year');
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    if (!team.publications || team.publications.length === 0) {
      const publications = await Publication.find({ team: req.params.id })
        .select('title year status')
        .lean();
      team = team.toObject();
      team.publications = publications;
    }

    res.status(200).json(team);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Retrieves only the members of a specific team.
 * Helpful for endpoints that specifically need team roster details.
 * @param {Object} req - Express request object containing team ID.
 * @param {Object} res - Express response object.
 */
const getTeamMembers = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate('members', 'fullName role email affiliation');
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }
    res.status(200).json(team.members);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Creates a new research team.
 * Validates against duplicate team names.
 * @param {Object} req - Express request object containing team data.
 * @param {Object} res - Express response object.
 */
const createTeam = async (req, res) => {
  try {
    const { teamName, researchFocus, leader, members, themes, activeProjects } = req.body;
    const team = await Team.create({ teamName, researchFocus, leader, members, themes, activeProjects });
    res.status(201).json(team);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Duplicate value: teamName already exists" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Updates an existing team's information.
 * Allows modifying the team's focus, leader, or member roster.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const updateTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }
    res.status(200).json(team);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Duplicate value: teamName already exists" });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Deletes a research team.
 * Cascades the deletion by clearing the teamId reference from all member researchers.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    await Researcher.updateMany(
      { teamId: req.params.id },
      { $set: { teamId: null } }
    );

    res.status(204).send();
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Retrieves all teams that the authenticated researcher belongs to.
 * Returns teams where the researcher is either a member or the leader.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getMyTeams = async (req, res) => {
  try {
    const userId = String(req.user._id || req.user.id);
    
    // Find all teams where the user is either a leader or a member
    const teams = await Team.find({
      $or: [
        { leader: userId },
        { members: userId }
      ]
    })
      .populate('leader', 'fullName email')
      .populate('members', 'fullName role')
      .populate('publications', 'title year');
    
    res.status(200).json(teams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllTeams,
  getTeamById,
  getTeamMembers,
  createTeam,
  updateTeam,
  deleteTeam,
  getMyTeams
};
