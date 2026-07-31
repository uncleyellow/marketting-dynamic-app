const SheetModel = require('./SheetModel');

// Sheet: Activities (audit log)
module.exports = new SheetModel('Activities', [
  'id', 'userId', 'action', 'module', 'targetId',
  'description', 'ipAddress', 'createdAt',
]);
