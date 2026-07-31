const SheetModel = require('./SheetModel');

// Sheet: SeoReports
module.exports = new SheetModel('SeoReports', [
  'id', 'projectId', 'reportDate', 'organicTraffic', 'backlinks',
  'avgPosition', 'indexedPages', 'notes', 'createdAt',
]);
