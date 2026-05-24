require('dotenv').config();
const app = require('./app');
const initializeData = require('./config/dataInit');

const PORT = process.env.PORT || 5001;

const start = async () => {
  await initializeData();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

start();
