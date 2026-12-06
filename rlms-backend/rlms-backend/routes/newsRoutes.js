const express = require('express');
const router = express.Router();
const {
  getAllNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews
} = require('../controllers/newsController');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.get('/', getAllNews);
router.get('/:id', getNewsById);
router.post('/', authMiddleware, requireRole('Admin'), createNews);
router.put('/:id', authMiddleware, requireRole('Admin'), updateNews);
router.delete('/:id', authMiddleware, requireRole('Admin'), deleteNews);

module.exports = router;
