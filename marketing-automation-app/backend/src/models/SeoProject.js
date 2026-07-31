const SheetModel = require('./SheetModel');

// Sheet: SeoProjects
module.exports = new SheetModel('SeoProjects', [
  'id', 'name', 'websiteUrl', 'targetCountry', 'targetLanguage',
  'ownerId', 'status', 'createdAt', 'updatedAt',
]);
