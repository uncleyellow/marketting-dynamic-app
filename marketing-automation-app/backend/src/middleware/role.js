const { failure } = require('../utils/response');

/**
 * Restricts route access to a set of allowed roles.
 * Usage: router.get('/', authenticate, authorize('Admin','Manager'), handler)
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return failure(res, 'Chưa xác thực', 401);
    if (!allowedRoles.includes(req.user.role)) {
      return failure(res, 'Bạn không có quyền thực hiện hành động này', 403);
    }
    next();
  };
}

module.exports = authorize;
