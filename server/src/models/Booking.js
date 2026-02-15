module.exports = (sequelize, DataTypes) => {
  const Booking = sequelize.define(
    'Booking',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      booking_reference: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
      },
      package_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'packages', key: 'id' },
      },
      adults: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      children: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      total_people: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      travel_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      special_request: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      booking_status: {
        type: DataTypes.ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'),
        defaultValue: 'PENDING',
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'created_at',
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'updated_at',
      },
    },
    {
      tableName: 'bookings',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );
  return Booking;
};
