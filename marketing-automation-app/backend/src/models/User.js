const SheetModel = require('./SheetModel');

// Sheet: Users
// Roles: Admin | Manager | Editor
module.exports = new SheetModel('Users', [
  'id', 'name', 'email', 'passwordHash', 'role',
  'avatarUrl', 'status', 'refreshToken',
  'resetPasswordToken', 'resetPasswordExpires',
  'createdAt', 'updatedAt',
]);
