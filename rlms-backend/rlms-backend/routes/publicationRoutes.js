const express = require('express');
const router = express.Router();
const {
  getAllPublications,
  searchPublications,
  getPublicationById,
  getMyPublications,
  createPublication,
  updatePublication,
  deletePublication,
  getPendingPublications,
  reviewPublication
} = require('../controllers/publicationController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.get('/', getAllPublications);
router.get('/search', searchPublications); // MUST be before /:id
router.get('/pending', authMiddleware, roleMiddleware('Admin'), getPendingPublications); // MUST be before /:id
router.get('/my', authMiddleware, getMyPublications);
router.get('/:id', getPublicationById);
router.post('/', authMiddleware, createPublication);
router.patch('/:id/review', authMiddleware, roleMiddleware('Admin'), reviewPublication);
router.put('/:id', authMiddleware, updatePublication);
router.delete('/:id', authMiddleware, deletePublication);

module.exports = router;
