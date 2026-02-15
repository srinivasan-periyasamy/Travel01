const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');
const db = require('../models');
const { UPLOAD_DIR } = require('../middleware/upload');

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Public: list active packages
exports.list = async (req, res, next) => {
  try {
    const where = { is_active: true };
    const packages = await db.Package.findAll({
      where,
      order: [['created_at', 'DESC']],
      attributes: { exclude: [] },
    });
    res.json(packages);
  } catch (err) {
    next(err);
  }
};

// Public: get one package by id or slug
exports.getOne = async (req, res, next) => {
  try {
    const { id } = req.params;
    const where = isNaN(Number(id)) ? { slug: id, is_active: true } : { id: Number(id), is_active: true };
    const pkg = await db.Package.findOne({ where });
    if (!pkg) return res.status(404).json({ message: 'Package not found.' });
    res.json(pkg);
  } catch (err) {
    next(err);
  }
};

// Admin: list all packages
exports.adminList = async (req, res, next) => {
  try {
    const packages = await db.Package.findAll({
      order: [['created_at', 'DESC']],
    });
    res.json(packages);
  } catch (err) {
    next(err);
  }
};

// Admin: create package (with optional image)
exports.adminCreate = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const {
      title,
      location_from,
      location_to,
      description,
      itinerary,
      travel_mode,
      hotel_info,
      base_price,
      discount_percentage,
      max_seats,
      is_active,
    } = req.body;
    const slug = slugify(title) + '-' + Date.now();
    const itineraryArr = Array.isArray(itinerary) ? itinerary : (typeof itinerary === 'string' ? JSON.parse(itinerary || '[]') : []);
    const image_filename = req.file ? req.file.filename : null;
    const pkg = await db.Package.create({
      title: title.trim(),
      slug,
      location_from: location_from.trim(),
      location_to: location_to.trim(),
      description: description ? description.trim() : null,
      itinerary: itineraryArr,
      travel_mode: travel_mode ? travel_mode.trim() : null,
      hotel_info: hotel_info ? hotel_info.trim() : null,
      base_price: parseFloat(base_price) || 0,
      discount_percentage: parseFloat(discount_percentage) || 0,
      image_filename,
      max_seats: parseInt(max_seats, 10) || 0,
      available_seats: parseInt(max_seats, 10) || 0,
      is_active: is_active !== false && is_active !== 'false',
    });
    res.status(201).json(pkg);
  } catch (err) {
    next(err);
  }
};

// Admin: update package (optional new image; delete old if replaced)
exports.adminUpdate = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const { id } = req.params;
    const pkg = await db.Package.findByPk(id);
    if (!pkg) return res.status(404).json({ message: 'Package not found.' });
    const {
      title,
      location_from,
      location_to,
      description,
      itinerary,
      travel_mode,
      hotel_info,
      base_price,
      discount_percentage,
      max_seats,
      is_active,
    } = req.body;
    if (req.file) {
      if (pkg.image_filename) {
        const oldPath = path.join(UPLOAD_DIR, pkg.image_filename);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      pkg.image_filename = req.file.filename;
    }
    if (title != null) pkg.title = title.trim();
    if (location_from != null) pkg.location_from = location_from.trim();
    if (location_to != null) pkg.location_to = location_to.trim();
    if (description != null) pkg.description = description ? description.trim() : null;
    if (itinerary != null) {
      const itineraryArr = Array.isArray(itinerary) ? itinerary : (typeof itinerary === 'string' ? JSON.parse(itinerary || '[]') : []);
      pkg.itinerary = itineraryArr;
    }
    if (travel_mode != null) pkg.travel_mode = travel_mode ? travel_mode.trim() : null;
    if (hotel_info != null) pkg.hotel_info = hotel_info ? hotel_info.trim() : null;
    if (base_price != null) pkg.base_price = parseFloat(base_price) || 0;
    if (discount_percentage != null) pkg.discount_percentage = parseFloat(discount_percentage) || 0;
    if (max_seats != null) {
      const max = parseInt(max_seats, 10) || 0;
      const diff = max - pkg.max_seats;
      pkg.max_seats = max;
      pkg.available_seats = Math.max(0, pkg.available_seats + diff);
    }
    if (typeof is_active !== 'undefined') pkg.is_active = is_active !== false && is_active !== 'false';
    await pkg.save();
    res.json(pkg);
  } catch (err) {
    next(err);
  }
};

// Admin: delete package (remove image file)
exports.adminDelete = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pkg = await db.Package.findByPk(id);
    if (!pkg) return res.status(404).json({ message: 'Package not found.' });
    if (pkg.image_filename) {
      const oldPath = path.join(UPLOAD_DIR, pkg.image_filename);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    await pkg.destroy();
    res.json({ message: 'Package deleted.' });
  } catch (err) {
    next(err);
  }
};
