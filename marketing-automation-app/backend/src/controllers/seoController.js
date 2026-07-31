const SeoProject = require('../models/SeoProject');
const SeoKeyword = require('../models/SeoKeyword');
const SeoReport = require('../models/SeoReport');
const { success, failure } = require('../utils/response');
const logActivity = require('../middleware/activityLogger');

// ---- SEO Projects ----
exports.listProjects = async (req, res, next) => {
  try { return success(res, await SeoProject.findAll()); } catch (err) { next(err); }
};
exports.createProject = async (req, res, next) => {
  try {
    const project = await SeoProject.create({ ...req.body, ownerId: req.user.id, status: 'active' });
    await logActivity({ userId: req.user.id, action: 'CREATE', module: 'SeoProjects', targetId: project.id, description: 'Tạo dự án SEO', ip: req.ip });
    return success(res, project, 'Tạo dự án SEO thành công', 201);
  } catch (err) { next(err); }
};
exports.updateProject = async (req, res, next) => {
  try {
    const project = await SeoProject.update(req.params.id, req.body);
    if (!project) return failure(res, 'Không tìm thấy dự án SEO', 404);
    return success(res, project, 'Cập nhật dự án SEO thành công');
  } catch (err) { next(err); }
};
exports.deleteProject = async (req, res, next) => {
  try {
    const ok = await SeoProject.delete(req.params.id);
    if (!ok) return failure(res, 'Không tìm thấy dự án SEO', 404);
    return success(res, null, 'Xóa dự án SEO thành công');
  } catch (err) { next(err); }
};

// ---- SEO Keywords ----
exports.listKeywords = async (req, res, next) => {
  try {
    const { projectId } = req.query;
    let keywords = await SeoKeyword.findAll();
    if (projectId) keywords = keywords.filter((k) => k.projectId === projectId);
    return success(res, keywords);
  } catch (err) { next(err); }
};
exports.createKeyword = async (req, res, next) => {
  try {
    const keyword = await SeoKeyword.create(req.body);
    return success(res, keyword, 'Thêm từ khóa thành công', 201);
  } catch (err) { next(err); }
};
exports.updateKeyword = async (req, res, next) => {
  try {
    const keyword = await SeoKeyword.update(req.params.id, req.body);
    if (!keyword) return failure(res, 'Không tìm thấy từ khóa', 404);
    return success(res, keyword, 'Cập nhật từ khóa thành công');
  } catch (err) { next(err); }
};
exports.deleteKeyword = async (req, res, next) => {
  try {
    const ok = await SeoKeyword.delete(req.params.id);
    if (!ok) return failure(res, 'Không tìm thấy từ khóa', 404);
    return success(res, null, 'Xóa từ khóa thành công');
  } catch (err) { next(err); }
};

// ---- SEO Reports ----
exports.listReports = async (req, res, next) => {
  try {
    const { projectId } = req.query;
    let reports = await SeoReport.findAll();
    if (projectId) reports = reports.filter((r) => r.projectId === projectId);
    reports.sort((a, b) => new Date(a.reportDate) - new Date(b.reportDate));
    return success(res, reports);
  } catch (err) { next(err); }
};
exports.createReport = async (req, res, next) => {
  try {
    const report = await SeoReport.create(req.body);
    return success(res, report, 'Thêm báo cáo SEO thành công', 201);
  } catch (err) { next(err); }
};
