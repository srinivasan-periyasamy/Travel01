const { validationResult } = require('express-validator');
const db = require('../models');
const { generateBookingReference } = require('../utils/bookingReference');
const { sendBookingConfirmationToCustomer, sendNewBookingAlertToAdmin } = require('../services/emailService');

exports.create = async (req, res, next) => {
  const t = await db.sequelize.transaction();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await t.rollback();
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const { package_id, adults, children, travel_date, special_request } = req.body;
    const userId = req.user.id;
    const total_people = (parseInt(adults, 10) || 1) + (parseInt(children, 10) || 0);
    if (total_people < 1) {
      await t.rollback();
      return res.status(400).json({ message: 'At least one person required.' });
    }
    const pkg = await db.Package.findByPk(package_id, { transaction: t, lock: t.LOCK.UPDATE });
    if (!pkg) {
      await t.rollback();
      return res.status(404).json({ message: 'Package not found.' });
    }
    if (!pkg.is_active) {
      await t.rollback();
      return res.status(400).json({ message: 'Package is not available for booking.' });
    }
    if (pkg.available_seats < total_people) {
      await t.rollback();
      return res.status(400).json({ message: 'Not enough seats available.' });
    }
    const booking_reference = await generateBookingReference();
    const booking = await db.Booking.create(
      {
        booking_reference,
        user_id: userId,
        package_id: pkg.id,
        adults: parseInt(adults, 10) || 1,
        children: parseInt(children, 10) || 0,
        total_people,
        travel_date,
        special_request: special_request ? special_request.trim() : null,
        booking_status: 'PENDING',
      },
      { transaction: t }
    );
    pkg.available_seats -= total_people;
    await pkg.save({ transaction: t });
    await t.commit();

    const user = await db.User.findByPk(userId);
    const supportContact = process.env.ADMIN_EMAIL;
    try {
      await sendBookingConfirmationToCustomer({
        to: user.email,
        packageName: pkg.title,
        bookingReference,
        travelDate: travel_date,
        totalPeople: total_people,
        supportContact,
      });
    } catch (emailErr) {
      console.error('Customer email failed:', emailErr);
    }
    try {
      await sendNewBookingAlertToAdmin({
        customerName: user.name,
        phone: user.phone,
        packageName: pkg.title,
        travelDate: travel_date,
        totalPeople: total_people,
        bookingReference,
      });
    } catch (emailErr) {
      console.error('Admin email failed:', emailErr);
    }

    const created = await db.Booking.findByPk(booking.id, {
      include: [
        { model: db.Package, attributes: ['id', 'title', 'location_from', 'location_to', 'base_price', 'discount_percentage'] },
      ],
    });
    res.status(201).json(created);
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

exports.myBookings = async (req, res, next) => {
  try {
    const bookings = await db.Booking.findAll({
      where: { user_id: req.user.id },
      include: [{ model: db.Package, attributes: ['id', 'title', 'slug', 'location_from', 'location_to', 'image_filename', 'base_price', 'discount_percentage'] }],
      order: [['created_at', 'DESC']],
    });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await db.Booking.findOne({
      where: { id, user_id: req.user.id },
      include: [{ model: db.Package }, { model: db.User, attributes: ['id', 'name', 'email', 'phone'] }],
    });
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    res.json(booking);
  } catch (err) {
    next(err);
  }
};
