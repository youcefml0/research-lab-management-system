const Researcher = require('../models/Researcher');
const Team = require('../models/Team');
const Publication = require('../models/Publication');
const News = require('../models/News');

/**
 * Global search across multiple collections in the system.
 * It searches Researchers, Teams, Publications (Approved only), and News.
 * @param {Object} req - Express request object containing 'q' query string.
 * @param {Object} res - Express response object.
 */
const globalSearch = async (req, res) => {
  try {
    const query = req.query.q;

    if (!query) {
      return res.status(400).json({ message: "Search query 'q' is required" });
    }

    // Create a case-insensitive regex for the search term
    const regex = new RegExp(query, 'i');

    // Run all database queries concurrently for better performance
    const [researchers, teams, publications, news] = await Promise.all([
      // Search Researchers by name, email, or affiliation
      Researcher.find({
        $or: [
          { fullName: regex },
          { email: regex },
          { affiliation: regex }
        ]
      }).select('-password').limit(10),

      // Search Teams by name or focus
      Team.find({
        $or: [
          { teamName: regex },
          { researchFocus: regex }
        ]
      }).limit(10),

      // Search Approved Publications by title, tags, or publisher
      Publication.find({
        status: 'Approved',
        $or: [
          { title: regex },
          { tags: regex },
          { publisher: regex }
        ]
      }).populate('authors', 'fullName').limit(10),

      // Search News by headline or story content
      News.find({
        $or: [
          { headline: regex },
          { fullStory: regex }
        ]
      }).limit(10)
    ]);

    // Return aggregated results
    res.status(200).json({
      query,
      results: {
        researchers,
        teams,
        publications,
        news
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  globalSearch
};
