const SheetModel = require('./SheetModel');

// Sheet: Campaigns
module.exports = new SheetModel('Campaigns', [
  'id', 'name', 'description', 'objective', 'budget',
  'startDate', 'endDate', 'status', 'platforms',
  'ownerId', 'reach', 'conversions', 'spend',
  'createdAt', 'updatedAt',
]);
