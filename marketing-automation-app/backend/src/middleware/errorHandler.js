const logger = require('../config/logger');
const { failure } = require('../utils/response');

function notFound(req, res, next) {
  return failure(res, `Không tìm thấy route: ${req.originalUrl}`, 404);
}

function errorHandler(err, req, res, next) {
  logger.error(err.stack || err.message);
  const statusCode = err.statusCode || 500;
  return failure(res, err.message || 'Lỗi máy chủ nội bộ', statusCode);
}

module.exports = { notFound, errorHandler };
