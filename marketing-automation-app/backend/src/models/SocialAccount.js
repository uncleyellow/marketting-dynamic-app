const SheetModel = require('./SheetModel');

// Sheet: SocialAccounts
// platform: facebook | tiktok | zalo | instagram | messenger
module.exports = new SheetModel('SocialAccounts', [
  'id', 'platform', 'accountName', 'accountId', 'accessToken',
  'refreshToken', 'tokenExpiresAt', 'pageId', 'connectedById',
  'status', 'createdAt', 'updatedAt',
]);
