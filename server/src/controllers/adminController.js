const { Op } = require('sequelize');
const db = require('../models');
const { sendBookingConfirmationToCustomer, sendTripCompletedEmail } = require('../services/emailService');

// Dashboard stats (totalRevenue from base_price * total_people for CONFIRMED + COMPLETED)
exports.dashboard = async (req, res, next) => {
  try {
    const [totalBookings, totalPackages, totalUsers, revenueResult, upcomingBookings, statusSummary] = await Promise.all([
      db.Booking.count(),
      db.Package.count({ where: { is_active: true } }),
      db.User.count({ where: { is_active: true } }),
      db.Booking.findAll({
        where: { booking_status: { [Op.in]: ['CONFIRMED', 'COMPLETED'] } },
        include: [{ model: db.Package, attributes: ['base_price'] }],
      }).then((rows) => rows.reduce((sum, b) => sum + (Number(b.Package?.base_price) || 0) * (b.total_people || 0), 0)),
      db.Booking.findAll({
        where: {
          travel_date: { [Op.gte]: new Date().toISOString().split('T')[0] },
          booking_status: { [Op.notIn]: ['CANCELLED'] },
        },
        include: [
          { model: db.Package, attributes: ['title', 'slug'] },
          { model: db.User, attributes: ['name', 'email'] },
        ],
        order: [['travel_date', 'ASC']],
        limit: 10,
      }),
      db.Booking.findAll({
        attributes: ['booking_status', [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count']],
        group: ['booking_status'],
        raw: true,
      }),
    ]);
    res.json({
      totalBookings,
      totalPackages,
      totalUsers,
      totalRevenue: revenueResult,
      upcomingBookings,
      statusSummary: statusSummary.reduce((acc, row) => {
        acc[row.booking_status] = parseInt(row.count, 10);
        return acc;
      }, {}),
    });
  } catch (err) {
    next(err);
  }
};

// All bookings with filters
exports.bookings = async (req, res, next) => {
  try {
    const { date, status } = req.query;
    const where = {};
    if (date) where.travel_date = date;
    if (status) where.booking_status = status;
    const bookings = await db.Booking.findAll({
      where,
      include: [
        { model: db.Package, attributes: ['id', 'title', 'slug', 'location_from', 'location_to'] },
        { model: db.User, attributes: ['id', 'name', 'email', 'phone'] },
      ],
      order: [['created_at', 'DESC']],
    });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

exports.confirmBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await db.Booking.findByPk(id, { include: [db.Package, db.User] });
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (booking.booking_status !== 'PENDING') {
      return res.status(400).json({ message: 'Only PENDING bookings can be confirmed.' });
    }
    booking.booking_status = 'CONFIRMED';
    await booking.save();
    try {
      await sendBookingConfirmationToCustomer({
        to: booking.User.email,
        packageName: booking.Package.title,
        bookingReference: booking.booking_reference,
        travelDate: booking.travel_date,
        totalPeople: booking.total_people,
        supportContact: process.env.ADMIN_EMAIL,
      });
    } catch (e) {
      console.error('Confirmation email failed:', e);
    }
    res.json(booking);
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await db.Booking.findByPk(id, { include: [db.Package] });
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (booking.booking_status === 'CANCELLED') {
      return res.status(400).json({ message: 'Booking is already cancelled.' });
    }
    booking.booking_status = 'CANCELLED';
    await booking.save();
    const pkg = await db.Package.findByPk(booking.package_id);
    if (pkg) {
      pkg.available_seats += booking.total_people;
      await pkg.save();
    }
    res.json(booking);
  } catch (err) {
    next(err);
  }
};

exports.completeBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await db.Booking.findByPk(id, { include: [db.Package, db.User] });
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (booking.booking_status !== 'CONFIRMED') {
      return res.status(400).json({ message: 'Only CONFIRMED bookings can be marked completed.' });
    }
    booking.booking_status = 'COMPLETED';
    await booking.save();
    try {
      await sendTripCompletedEmail({
        to: booking.User.email,
        name: booking.User.name,
        packageName: booking.Package.title,
        bookingReference: booking.booking_reference,
      });
    } catch (e) {
      console.error('Trip completed email failed:', e);
    }
    res.json(booking);
  } catch (err) {
    next(err);
  }
};

exports.exportBookingsCsv = async (req, res, next) => {
  try {
    const { date, status } = req.query;
    const where = {};
    if (date) where.travel_date = date;
    if (status) where.booking_status = status;
    const bookings = await db.Booking.findAll({
      where,
      include: [
        { model: db.Package, attributes: ['title', 'location_from', 'location_to'] },
        { model: db.User, attributes: ['name', 'email', 'phone'] },
      ],
      order: [['created_at', 'DESC']],
    });
    const headers = ['Booking Ref', 'Customer', 'Email', 'Phone', 'Package', 'From', 'To', 'Travel Date', 'Adults', 'Children', 'Total', 'Status'];
    const rows = bookings.map((b) => [
      b.booking_reference,
      b.User?.name ?? '',
      b.User?.email ?? '',
      b.User?.phone ?? '',
      b.Package?.title ?? '',
      b.Package?.location_from ?? '',
      b.Package?.location_to ?? '',
      b.travel_date,
      b.adults,
      b.children,
      b.total_people,
      b.booking_status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=bookings.csv');
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

// Users list
exports.users = async (req, res, next) => {
  try {
    const users = await db.User.findAll({
      attributes: { exclude: ['password_hash'] },
      order: [['created_at', 'DESC']],
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
};

exports.setUserActive = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;
    const user = await db.User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.role === 'admin' && !req.user.is_super_admin) {
      return res.status(400).json({ message: 'Only super admin can modify admin users.' });
    }
    if (user.is_super_admin) {
      return res.status(400).json({ message: 'Cannot deactivate super admin.' });
    }
    user.is_active = is_active !== false && is_active !== 'false';
    await user.save();
    const { password_hash, ...rest } = user.toJSON();
    res.json(rest);
  } catch (err) {
    next(err);
  }
};

exports.setUserRole = async (req, res, next) => {
  try {
    if (!req.user.is_super_admin) {
      return res.status(403).json({ message: 'Only super admin can change user roles.' });
    }
    const { id } = req.params;
    const { role } = req.body;
    if (!role || !['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Valid role (user or admin) is required.' });
    }
    const user = await db.User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.is_super_admin && role !== 'admin') {
      return res.status(400).json({ message: 'Cannot demote super admin.' });
    }
    user.role = role;
    await user.save();
    const { password_hash, ...rest } = user.toJSON();
    res.json(rest);
  } catch (err) {
    next(err);
  }
};
