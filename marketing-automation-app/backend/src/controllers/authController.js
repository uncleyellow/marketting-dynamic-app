const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const { success, failure } = require('../utils/response');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/token');
const logActivity = require('../middleware/activityLogger');
const logger = require('../config/logger');

function sanitizeUser(user) {
  const { passwordHash, refreshToken, resetPasswordToken, resetPasswordExpires, _rowIndex, ...safe } = user;
  return safe;
}

// POST /api/auth/register  (Admin only, see routes)
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const existing = await User.findOne((u) => u.email === email);
    if (existing) return failure(res, 'Email đã được sử dụng', 409);

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name, email, passwordHash, role: role || 'Editor', status: 'active', avatarUrl: '',
    });
    await logActivity({ userId: req.user?.id || user.id, action: 'CREATE', module: 'Users', targetId: user.id, description: `Tạo user ${email}`, ip: req.ip });
    return success(res, sanitizeUser(user), 'Tạo tài khoản thành công', 201);
  } catch (err) { next(err); }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne((u) => u.email === email);
    if (!user) return failure(res, 'Email hoặc mật khẩu không đúng', 401);
    if (user.status === 'inactive') return failure(res, 'Tài khoản đã bị vô hiệu hóa', 403);

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return failure(res, 'Email hoặc mật khẩu không đúng', 401);

    const payload = { id: user.id, email: user.email, role: user.role, name: user.name };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await User.update(user.id, { refreshToken });
    await logActivity({ userId: user.id, action: 'LOGIN', module: 'Auth', description: 'Đăng nhập', ip: req.ip });

    return success(res, { user: sanitizeUser(user), accessToken, refreshToken }, 'Đăng nhập thành công');
  } catch (err) { next(err); }
};

// POST /api/auth/refresh
exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return failure(res, 'Thiếu refresh token', 400);

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      return failure(res, 'Refresh token không hợp lệ hoặc đã hết hạn', 401);
    }

    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
      return failure(res, 'Refresh token không khớp, vui lòng đăng nhập lại', 401);
    }

    const payload = { id: user.id, email: user.email, role: user.role, name: user.name };
    const newAccessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);
    await User.update(user.id, { refreshToken: newRefreshToken });

    return success(res, { accessToken: newAccessToken, refreshToken: newRefreshToken }, 'Làm mới token thành công');
  } catch (err) { next(err); }
};

// POST /api/auth/logout
exports.logout = async (req, res, next) => {
  try {
    await User.update(req.user.id, { refreshToken: '' });
    await logActivity({ userId: req.user.id, action: 'LOGOUT', module: 'Auth', description: 'Đăng xuất', ip: req.ip });
    return success(res, null, 'Đăng xuất thành công');
  } catch (err) { next(err); }
};

// POST /api/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne((u) => u.email === email);
    // Always respond success (avoid leaking which emails exist)
    if (!user) return success(res, null, 'Nếu email tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi');

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30 min
    await User.update(user.id, { resetPasswordToken: resetToken, resetPasswordExpires });

    // TODO: integrate real email provider (SMTP/SendGrid). For now, log it.
    logger.info(`Password reset token for ${email}: ${resetToken}`);

    return success(res, { resetToken }, 'Nếu email tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi (dev mode: token trả về trực tiếp)');
  } catch (err) { next(err); }
};

// POST /api/auth/reset-password
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, token, newPassword } = req.body;
    const user = await User.findOne((u) => u.email === email);
    if (!user || user.resetPasswordToken !== token) return failure(res, 'Token không hợp lệ', 400);
    if (new Date(user.resetPasswordExpires) < new Date()) return failure(res, 'Token đã hết hạn', 400);

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.update(user.id, { passwordHash, resetPasswordToken: '', resetPasswordExpires: '' });
    return success(res, null, 'Đặt lại mật khẩu thành công');
  } catch (err) { next(err); }
};

// POST /api/auth/change-password  (logged in)
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    const match = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!match) return failure(res, 'Mật khẩu hiện tại không đúng', 400);

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.update(user.id, { passwordHash });
    await logActivity({ userId: user.id, action: 'UPDATE', module: 'Auth', description: 'Đổi mật khẩu', ip: req.ip });
    return success(res, null, 'Đổi mật khẩu thành công');
  } catch (err) { next(err); }
};

// GET /api/auth/profile
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return failure(res, 'Không tìm thấy user', 404);
    return success(res, sanitizeUser(user));
  } catch (err) { next(err); }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, avatarUrl } = req.body;
    const updated = await User.update(req.user.id, { name, avatarUrl });
    return success(res, sanitizeUser(updated), 'Cập nhật hồ sơ thành công');
  } catch (err) { next(err); }
};
