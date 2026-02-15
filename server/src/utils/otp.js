const OTP_EXPIRY_MINUTES = 10;

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function getOtpExpiry() {
  const d = new Date();
  d.setMinutes(d.getMinutes() + OTP_EXPIRY_MINUTES);
  return d;
}

function isOtpExpired(expiry) {
  if (!expiry) return true;
  return new Date(expiry) < new Date();
}

module.exports = {
  OTP_EXPIRY_MINUTES,
  generateOtp,
  getOtpExpiry,
  isOtpExpired,
};
