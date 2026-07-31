const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { success, failure } = require('../utils/response');
const logActivity = require('../middleware/activityLogger');

function sanitize(u) {
  const { passwordHash, refreshToken, resetPasswordToken, resetPasswordExpires, _rowIndex, ...safe } = u;
  return safe;
}

// GET /api/users  (Admin, Manager)
exports.listUsers = async (req, res, next) => {
  try {
    const users = await User.findAll();
    return success(res, users.map(sanitize));
  } catch (err) { next(err); }
};

// GET /api/users/:id
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return failure(res, 'Không tìm thấy user', 404);
    return success(res, sanitize(user));
  } catch (err) { next(err); }
};

// PUT /api/users/:id  (Admin only - change role/status)
exports.updateUser = async (req, res, next) => {
  try {
    const { name, role, status, avatarUrl } = req.body;
    const updated = await User.update(req.params.id, { name, role, status, avatarUrl });
    if (!updated) return failure(res, 'Không tìm thấy user', 404);
    await logActivity({ userId: req.user.id, action: 'UPDATE', module: 'Users', targetId: req.params.id, description: 'Cập nhật user', ip: req.ip });
    return success(res, sanitize(updated), 'Cập nhật user thành công');
  } catch (err) { next(err); }
};

// DELETE /api/users/:id (Admin only)
exports.deleteUser = async (req, res, next) => {
  try {
    const ok = await User.delete(req.params.id);
    if (!ok) return failure(res, 'Không tìm thấy user', 404);
    await logActivity({ userId: req.user.id, action: 'DELETE', module: 'Users', targetId: req.params.id, description: 'Xóa user', ip: req.ip });
    return success(res, null, 'Xóa user thành công');
  } catch (err) { next(err); }
};

// POST /api/users/:id/reset-password (Admin - force reset)
exports.adminResetPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    const passwordHash = await bcrypt.hash(newPassword, 10);
    const updated = await User.update(req.params.id, { passwordHash });
    if (!updated) return failure(res, 'Không tìm thấy user', 404);
    return success(res, null, 'Đặt lại mật khẩu cho user thành công');
  } catch (err) { next(err); }
};
