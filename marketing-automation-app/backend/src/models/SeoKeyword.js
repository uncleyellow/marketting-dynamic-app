const SheetModel = require('./SheetModel');

// Sheet: SeoKeywords
module.exports = new SheetModel('SeoKeywords', [
  'id', 'projectId', 'keyword', 'searchVolume', 'difficulty',
  'currentRank', 'targetRank', 'url', 'createdAt', 'updatedAt',
]);
