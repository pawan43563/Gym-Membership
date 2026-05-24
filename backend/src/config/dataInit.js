const { initDataStore } = require('../store');

async function initializeData() {
  await initDataStore();
  console.log('File-based data store ready (backend/data/)');
}

module.exports = initializeData;
