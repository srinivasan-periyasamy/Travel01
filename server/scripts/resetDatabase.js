require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const db = require('../src/models');

async function reset() {
  try {
    await db.sequelize.sync({ force: true });
    console.log('Database reset (all tables recreated).');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

reset();
