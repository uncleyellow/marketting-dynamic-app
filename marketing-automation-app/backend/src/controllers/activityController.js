const Activity = require('../models/Activity');
const { success } = require('../utils/response');

// GET /api/activities - full audit log (Admin/Manager)
exports.list = async (req, res, next) => {
  try {
    const { userId, module: moduleName, limit } = req.query;
    let items = await Activity.findAll();
    if (userId) items = items.filter((a) => a.userId === userId);
    if (moduleName) items = items.filter((a) => a.module === moduleName);
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (limit) items = items.slice(0, parseInt(limit, 10));
    return success(res, items);
  } catch (err) { next(err); }
};
