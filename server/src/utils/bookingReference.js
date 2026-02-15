const db = require('../models');

async function generateBookingReference() {
  const year = new Date().getFullYear();
  const prefix = `TRV-${year}-`;
  const last = await db.Booking.findOne({
    where: { booking_reference: db.sequelize.where(db.sequelize.fn('LEFT', db.sequelize.col('booking_reference'), prefix.length), prefix) },
    order: [['id', 'DESC']],
    attributes: ['booking_reference'],
  });
  let num = 1;
  if (last && last.booking_reference) {
    const part = last.booking_reference.replace(prefix, '');
    num = parseInt(part, 10) + 1;
  }
  return `${prefix}${String(num).padStart(4, '0')}`;
}

module.exports = { generateBookingReference };
