const Campaign = require('../models/Campaign');
const buildCrudController = require('./genericCrudFactory');
module.exports = buildCrudController(Campaign, 'Campaigns', 'Không tìm thấy chiến dịch');
