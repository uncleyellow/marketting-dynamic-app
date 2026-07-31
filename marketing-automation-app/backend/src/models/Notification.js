const SheetModel = require('./SheetModel');

// Sheet: Notifications
module.exports = new SheetModel('Notifications', [
  'id', 'userId', 'title', 'message', 'type',
  'isRead', 'link', 'createdAt',
]);
