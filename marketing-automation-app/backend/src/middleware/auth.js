const { verifyAccessToken } = require('../utils/token');
const { failure } = require('../utils/response');

/** Verifies JWT access token from Authorization: Bearer <token> header */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
  if (!token) return failure(res, 'Không có token xác thực', 401);

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded; // { id, email, role }
    next();
  } catch (err) {
    return failure(res, 'Token không hợp lệ hoặc đã hết hạn', 401);
  }
}

module.exports = authenticate;
