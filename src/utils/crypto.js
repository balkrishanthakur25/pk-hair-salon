const crypto = require('crypto');

const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

const generateSecureToken = (bytes = 32) => {
  return crypto.randomBytes(bytes).toString('hex');
};

const generateBookingCode = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `PK-${y}${m}${d}-${rand}`;
};

const verifyHmacSha256 = (payloadBufferOrString, signature, secret, prefix = '') => {
  if (!signature || !secret) return false;
  const expected = prefix + crypto.createHmac('sha256', secret).update(payloadBufferOrString).digest('hex');
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
};

module.exports = {
  hashToken,
  generateSecureToken,
  generateBookingCode,
  verifyHmacSha256,
};
