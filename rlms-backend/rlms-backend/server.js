require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const researcherRoutes = require('./routes/researcherRoutes');
const teamRoutes = require('./routes/teamRoutes');
const publicationRoutes = require('./routes/publicationRoutes');
const newsRoutes = require('./routes/newsRoutes');
const searchRoutes = require('./routes/searchRoutes');

const app = express();

if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET, 'utf8') < 32) {
  console.error('JWT_SECRET must be set to a random value of at least 32 bytes.');
  process.exit(1);
}

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/researchers', researcherRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/publications', publicationRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/search', searchRoutes);

// Catch-all error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
