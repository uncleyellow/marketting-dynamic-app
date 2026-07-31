const Activity = require('../models/Activity');
const logger = require('../config/logger');

/**
 * Helper (not strict middleware) to record an audit-trail entry into the
 * "Activities" sheet. Call from controllers after a successful mutation.
 */
async function logActivity({ userId, action, module: moduleName, targetId = '', description = '', ip = '' }) {
  try {
    await Activity.create({
      userId, action, module: moduleName, targetId, description, ipAddress: ip,
    });
  } catch (err) {
    logger.error(`Failed to log activity: ${err.message}`);
  }
}

module.exports = logActivity;
