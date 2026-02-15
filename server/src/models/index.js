const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    pool: dbConfig.pool,
  }
);

const db = {
  sequelize,
  Sequelize,
  User: require('./User')(sequelize, Sequelize.DataTypes),
  Package: require('./Package')(sequelize, Sequelize.DataTypes),
  Booking: require('./Booking')(sequelize, Sequelize.DataTypes),
};

// Associations
db.User.hasMany(db.Booking, { foreignKey: 'user_id' });
db.Booking.belongsTo(db.User, { foreignKey: 'user_id' });

db.Package.hasMany(db.Booking, { foreignKey: 'package_id' });
db.Booking.belongsTo(db.Package, { foreignKey: 'package_id' });

module.exports = db;
