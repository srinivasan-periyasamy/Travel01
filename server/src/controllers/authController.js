const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const db = require('../models');
const { generateOtp, getOtpExpiry, isOtpExpired } = require('../utils/otp');
const { sendOtpEmail, sendWelcomeEmail } = require('../services/emailService');

const SALT_ROUNDS = 10;

exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const { name, email, phone, password } = req.body;
    const emailNorm = email.trim().toLowerCase();
    const existing = await db.User.findOne({ where: { email: emailNorm } });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered.' });
    }
    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    const otp = generateOtp();
    const user = await db.User.create({
      name: name.trim(),
      email: emailNorm,
      phone: phone ? phone.trim() : null,
      password_hash,
      role: 'user',
      is_active: true,
      is_email_verified: false,
      email_otp: otp,
      email_otp_expiry: getOtpExpiry(),
    });
    try {
      await sendOtpEmail({ to: user.email, otp, name: user.name });
      await sendWelcomeEmail({ to: user.email, name: user.name });
    } catch (emailErr) {
      console.error('Registration emails failed:', emailErr);
    }
    res.status(201).json({
      message: 'Registration successful. Please verify your email with the OTP sent to you.',
      needsVerification: true,
      email: user.email,
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyOtp = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const { email, otp } = req.body;
    const emailNorm = email.trim().toLowerCase();
    const user = await db.User.findOne({ where: { email: emailNorm } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or OTP.' });
    }
    if (user.is_email_verified) {
      const token = jwt.sign(
        { userId: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );
      return res.json({
        message: 'Already verified.',
        token,
        user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, is_super_admin: user.is_super_admin === true },
      });
    }
    if (user.email_otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP.' });
    }
    if (isOtpExpired(user.email_otp_expiry)) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }
    user.is_email_verified = true;
    user.email_otp = null;
    user.email_otp_expiry = null;
    await user.save();
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    res.json({
      message: 'Email verified successfully.',
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, is_super_admin: user.is_super_admin === true },
    });
  } catch (err) {
    next(err);
  }
};

exports.resendOtp = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const { email } = req.body;
    const emailNorm = email.trim().toLowerCase();
    const user = await db.User.findOne({ where: { email: emailNorm } });
    if (!user) {
      return res.status(400).json({ message: 'No account found with this email.' });
    }
    if (user.is_email_verified) {
      return res.status(400).json({ message: 'Email is already verified. You can log in.' });
    }
    const otp = generateOtp();
    user.email_otp = otp;
    user.email_otp_expiry = getOtpExpiry();
    await user.save();
    try {
      await sendOtpEmail({ to: user.email, otp, name: user.name });
    } catch (emailErr) {
      console.error('Resend OTP email failed:', emailErr);
      return res.status(500).json({ message: 'Failed to send OTP. Try again later.' });
    }
    res.json({ message: 'A new OTP has been sent to your email.' });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    const { email, password } = req.body;
    const emailNorm = email.trim().toLowerCase();
    const user = await db.User.findOne({ where: { email: emailNorm } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!user.is_active) {
      return res.status(403).json({ message: 'Account is deactivated.' });
    }
    if (user.role !== 'admin' && !user.is_email_verified) {
      return res.status(403).json({ message: 'Please verify your email before logging in. Check your inbox for the OTP.' });
    }
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        is_super_admin: user.is_super_admin === true,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = req.user;
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      is_super_admin: user.is_super_admin === true,
    });
  } catch (err) {
    next(err);
  }
};
