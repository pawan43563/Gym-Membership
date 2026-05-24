const express = require('express');
const cors = require('cors');
const membershipRoutes = require('./routes/membershipRoutes');
const userRoutes = require('./routes/userRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'FirstClub Membership API is running' });
});

app.use('/api/membership', membershipRoutes);
app.use('/api/users', userRoutes);

app.use(errorHandler);

module.exports = app;
