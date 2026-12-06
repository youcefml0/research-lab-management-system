const express = require('express');
const router = express.Router();
const { globalSearch } = require('../controllers/searchController');

// The route is public by default. Anyone can search the platform.
router.get('/', globalSearch);

module.exports = router;
