const express = require('express');
const router = express.Router();
const {
  getAllTeams,
  getTeamById,
  getTeamMembers,
  createTeam,
  updateTeam,
  deleteTeam,
  getMyTeams
} = require('../controllers/teamController');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.get('/my', authMiddleware, getMyTeams);
router.get('/', getAllTeams);
router.get('/:id', getTeamById);
router.get('/:id/members', getTeamMembers);
router.post('/', authMiddleware, requireRole('Admin'), createTeam);
router.put('/:id', authMiddleware, requireRole('Admin'), updateTeam);
router.delete('/:id', authMiddleware, requireRole('Admin'), deleteTeam);

module.exports = router;
