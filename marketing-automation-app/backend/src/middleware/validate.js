const { validationResult } = require('express-validator');
const { failure } = require('../utils/response');

/** Runs after express-validator check(...) chains; returns 422 on failure */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return failure(res, 'Dữ liệu không hợp lệ', 422, errors.array());
  }
  next();
}

module.exports = validate;
