const express = require('express');
const router = express.Router();
const {
  getAllResearchers,
  getResearcherById,
  updateResearcher,
  deleteResearcher
} = require('../controllers/researcherController');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.get('/', getAllResearchers);
router.get('/:id', getResearcherById);
router.put('/:id', authMiddleware, requireRole('Admin'), updateResearcher);
router.delete('/:id', authMiddleware, requireRole('Admin'), deleteResearcher);

module.exports = router;
