const { success, failure } = require('../utils/response');
const logActivity = require('../middleware/activityLogger');

/**
 * Builds standard list/get/create/update/delete handlers for a SheetModel.
 * Use this for straightforward resources; write a custom controller when
 * special business logic (uploads, external API calls) is required.
 */
function buildCrudController(model, moduleName, notFoundMsg = 'Không tìm thấy dữ liệu') {
  return {
    list: async (req, res, next) => {
      try {
        const items = await model.findAll();
        return success(res, items);
      } catch (err) { next(err); }
    },
    get: async (req, res, next) => {
      try {
        const item = await model.findById(req.params.id);
        if (!item) return failure(res, notFoundMsg, 404);
        return success(res, item);
      } catch (err) { next(err); }
    },
    create: async (req, res, next) => {
      try {
        const item = await model.create({ ...req.body, ownerId: req.body.ownerId || req.user?.id });
        await logActivity({ userId: req.user?.id, action: 'CREATE', module: moduleName, targetId: item.id, description: `Tạo mới ${moduleName}`, ip: req.ip });
        return success(res, item, 'Tạo thành công', 201);
      } catch (err) { next(err); }
    },
    update: async (req, res, next) => {
      try {
        const item = await model.update(req.params.id, req.body);
        if (!item) return failure(res, notFoundMsg, 404);
        await logActivity({ userId: req.user?.id, action: 'UPDATE', module: moduleName, targetId: req.params.id, description: `Cập nhật ${moduleName}`, ip: req.ip });
        return success(res, item, 'Cập nhật thành công');
      } catch (err) { next(err); }
    },
    remove: async (req, res, next) => {
      try {
        const ok = await model.delete(req.params.id);
        if (!ok) return failure(res, notFoundMsg, 404);
        await logActivity({ userId: req.user?.id, action: 'DELETE', module: moduleName, targetId: req.params.id, description: `Xóa ${moduleName}`, ip: req.ip });
        return success(res, null, 'Xóa thành công');
      } catch (err) { next(err); }
    },
  };
}

module.exports = buildCrudController;
