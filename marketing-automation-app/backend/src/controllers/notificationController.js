const Notification = require('../models/Notification');
const { success, failure } = require('../utils/response');

exports.list = async (req, res, next) => {
  try {
    const all = await Notification.findAll((n) => n.userId === req.user.id || n.userId === 'all');
    all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return success(res, all);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { userId, title, message, type, link } = req.body;
    const notif = await Notification.create({ userId: userId || 'all', title, message, type: type || 'info', isRead: 'false', link: link || '' });
    return success(res, notif, 'Tạo thông báo thành công', 201);
  } catch (err) { next(err); }
};

exports.markRead = async (req, res, next) => {
  try {
    const notif = await Notification.update(req.params.id, { isRead: 'true' });
    if (!notif) return failure(res, 'Không tìm thấy thông báo', 404);
    return success(res, notif, 'Đã đánh dấu đọc');
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const ok = await Notification.delete(req.params.id);
    if (!ok) return failure(res, 'Không tìm thấy thông báo', 404);
    return success(res, null, 'Xóa thông báo thành công');
  } catch (err) { next(err); }
};
