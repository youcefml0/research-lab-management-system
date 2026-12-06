const Publication = require('../models/Publication');
const Team = require('../models/Team');
const Researcher = require('../models/Researcher');

/**
 * Retrieves all publications from the database.
 * Populates author, team, and creator details.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getAllPublications = async (req, res) => {
  try {
    const publications = await Publication.find({ status: 'Approved' })
      .populate('authors', 'fullName role')
      .populate('team', 'teamName')
      .populate('createdBy', 'fullName')
      .sort({ year: -1 });
    res.status(200).json(publications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Searches publications based on query, year, tags, or team parameters.
 * @param {Object} req - Express request object containing search query parameters.
 * @param {Object} res - Express response object.
 */
const searchPublications = async (req, res) => {
  try {
    const { query, year, tags, team } = req.query;

    const filter = { status: 'Approved' };
    if (query) filter.title = { $regex: query, $options: 'i' };
    if (year) filter.year = Number(year);
    if (tags) filter.tags = { $in: tags.split(',').map(t => t.trim()) };
    if (team) filter.team = team;

    const results = await Publication.find(filter)
      .populate('authors', 'fullName role')
      .populate('team', 'teamName')
      .populate('createdBy', 'fullName')
      .sort({ year: -1 });

    res.status(200).json(results);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Retrieves a single publication by its ID with populated references.
 * @param {Object} req - Express request object containing the publication ID.
 * @param {Object} res - Express response object.
 */
const getPublicationById = async (req, res) => {
  try {
    const publication = await Publication.findById(req.params.id)
      .populate('authors', 'fullName role')
      .populate('team', 'teamName')
      .populate('createdBy', 'fullName');
    if (!publication) {
      return res.status(404).json({ message: "Publication not found" });
    }
    res.status(200).json(publication);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Retrieves all publications created by the authenticated researcher.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getMyPublications = async (req, res) => {
  try {
    const userId = String(req.user._id || req.user.id);
    const publications = await Publication.find({ createdBy: userId })
      .populate('authors', 'fullName role')
      .populate('team', 'teamName')
      .populate('createdBy', 'fullName')
      .sort({ createdAt: -1 });

    res.status(200).json(publications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Creates a new publication and sets the authenticated user as the creator.
 * If a team is specified, the publication is automatically added to the team's records.
 * @param {Object} req - Express request object containing publication data.
 * @param {Object} res - Express response object.
 */
const createPublication = async (req, res) => {
  try {
    // Allow Admin users to create publications regardless of team assignment.
    const userId = String(req.user._id || req.user.id);
    const tokenRole = String(req.user.role || '').trim().toLowerCase();
    const researcher = await Researcher.findById(userId);
    const dbRole = String(researcher?.role || '').trim().toLowerCase();
    const isAdmin = tokenRole === 'admin' || dbRole === 'admin';

    if (!researcher) {
      return res.status(404).json({ message: "Researcher not found" });
    }

    // For non-admin researchers, verify team association
    if (!isAdmin) {
      const requestTeamId = req.body.team || req.body.teamId;
      
      // Check if researcher has a team association through multiple ways:
      // 1. Researcher has a default teamId assigned
      // 2. Researcher is specified as part of a team in the request
      let hasTeamAccess = false;

      if (requestTeamId) {
        // If a team is specified, verify researcher is part of that team
        const team = await Team.findById(requestTeamId);
        if (team) {
          hasTeamAccess = 
            team.leader.toString() === userId || // Is team leader
            team.members.some(m => m.toString() === userId); // Is team member
        }
      } else if (researcher.teamId) {
        // If no team specified, check if researcher has default team
        hasTeamAccess = true;
      }

      if (!hasTeamAccess) {
        return res.status(403).json({ 
          message: "Only researchers assigned to a team can create publications. Please select a team you belong to." 
        });
      }
    }

    const publicationData = { ...req.body, createdBy: userId };
    if (!isAdmin) {
      publicationData.status = 'Pending';
    } else {
      publicationData.status = req.body.status || 'Approved';
    }
    const publication = await Publication.create(publicationData);

    if (publication.team) {
      await Team.findByIdAndUpdate(
        publication.team,
        { $push: { publications: publication._id } }
      );
    }

    res.status(201).json(publication);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Updates a publication by its ID.
 * Requires the user to be the original creator or an Admin.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const updatePublication = async (req, res) => {
  try {
    let publication = await Publication.findById(req.params.id);
    if (!publication) {
      return res.status(404).json({ message: "Publication not found" });
    }

    const userId = String(req.user._id || req.user.id);
    const tokenRole = String(req.user.role || '').trim().toLowerCase();
    const researcher = await Researcher.findById(userId);
    const dbRole = String(researcher?.role || '').trim().toLowerCase();
    const isOwner = publication.createdBy.toString() === userId;
    const isAdmin = tokenRole === 'admin' || dbRole === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to modify this publication" });
    }

    publication = await Publication.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json(publication);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Deletes a publication by its ID.
 * Requires the user to be the original creator or an Admin.
 * Also removes the publication reference from the associated team.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const deletePublication = async (req, res) => {
  try {
    const publication = await Publication.findById(req.params.id);
    if (!publication) {
      return res.status(404).json({ message: "Publication not found" });
    }

    const userId = String(req.user._id || req.user.id);
    const tokenRole = String(req.user.role || '').trim().toLowerCase();
    const researcher = await Researcher.findById(userId);
    const dbRole = String(researcher?.role || '').trim().toLowerCase();
    const isOwner = publication.createdBy.toString() === userId;
    const isAdmin = tokenRole === 'admin' || dbRole === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to modify this publication" });
    }

    await Publication.findByIdAndDelete(req.params.id);

    if (publication.team) {
      await Team.findByIdAndUpdate(
        publication.team,
        { $pull: { publications: req.params.id } }
      );
    }

    res.status(204).send();
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Retrieves all pending publications for admin review.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getPendingPublications = async (req, res) => {
  try {
    const publications = await Publication.find({ status: 'Pending' })
      .populate('authors', 'fullName role')
      .populate('team', 'teamName')
      .populate('createdBy', 'fullName')
      .sort({ createdAt: 1 });
    res.status(200).json(publications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Updates the status of a publication (Approve/Reject).
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const reviewPublication = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const publication = await Publication.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!publication) {
      return res.status(404).json({ message: "Publication not found" });
    }

    res.status(200).json(publication);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllPublications,
  searchPublications,
  getPublicationById,
  getMyPublications,
  createPublication,
  updatePublication,
  deletePublication,
  getPendingPublications,
  reviewPublication
};
