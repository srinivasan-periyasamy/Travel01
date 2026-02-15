require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcrypt');
const db = require('../src/models');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || process.env.SEED_ADMIN_EMAIL || 'admin@travel.com';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
const ADMIN_NAME = process.env.SEED_ADMIN_NAME || 'Admin';

async function seed() {
  try {
    await db.sequelize.sync({ alter: true });
    const existing = await db.User.findOne({ where: { email: ADMIN_EMAIL } });
    const password_hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const superAdminCount = await db.User.count({ where: { is_super_admin: true } });
    if (existing) {
      if (existing.role === 'admin') {
        if (superAdminCount === 0) {
          existing.is_super_admin = true;
          await existing.save();
          console.log('First admin set as super admin:', ADMIN_EMAIL);
        } else {
          console.log('Admin already exists:', ADMIN_EMAIL);
        }
        process.exit(0);
        return;
      }
      existing.role = 'admin';
      existing.password_hash = password_hash;
      existing.name = ADMIN_NAME;
      existing.is_email_verified = true;
      existing.is_super_admin = superAdminCount === 0;
      await existing.save();
      console.log('Updated user to admin:', ADMIN_EMAIL);
    } else {
      await db.User.create({
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        phone: null,
        password_hash,
        role: 'admin',
        is_active: true,
        is_email_verified: true,
        is_super_admin: true,
      });
      console.log('Admin (super admin) created:', ADMIN_EMAIL);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
