const News = require('../models/News');

/**
 * Retrieves all news items from the database.
 * Results are sorted by date in descending order (newest first).
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getAllNews = async (req, res) => {
  try {
    const newsItems = await News.find().sort({ date: -1 });
    res.status(200).json(newsItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Retrieves a single news item by its ID.
 * @param {Object} req - Express request object containing the news ID in params.
 * @param {Object} res - Express response object.
 */
const getNewsById = async (req, res) => {
  try {
    const newsItem = await News.findById(req.params.id);
    if (!newsItem) {
      return res.status(404).json({ message: "News item not found" });
    }
    res.status(200).json(newsItem);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Creates a new news announcement.
 * @param {Object} req - Express request object containing news details in body.
 * @param {Object} res - Express response object.
 */
const createNews = async (req, res) => {
  try {
    const { headline, date, image, fullStory } = req.body;
    const newsItem = await News.create({ headline, date, image, fullStory });
    res.status(201).json(newsItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Updates an existing news announcement by its ID.
 * @param {Object} req - Express request object containing update data.
 * @param {Object} res - Express response object.
 */
const updateNews = async (req, res) => {
  try {
    const newsItem = await News.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!newsItem) {
      return res.status(404).json({ message: "News item not found" });
    }
    res.status(200).json(newsItem);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

/**
 * Deletes a news announcement by its ID.
 * @param {Object} req - Express request object containing the news ID.
 * @param {Object} res - Express response object.
 */
const deleteNews = async (req, res) => {
  try {
    const newsItem = await News.findByIdAndDelete(req.params.id);
    if (!newsItem) {
      return res.status(404).json({ message: "News item not found" });
    }
    res.status(204).send();
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid ID format" });
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews
};
