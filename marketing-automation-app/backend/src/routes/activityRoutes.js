const router = require('express').Router();
const controller = require('../controllers/activityController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/role');
const { ROLES } = require('../utils/constants');

router.use(authenticate);
router.get('/', authorize(ROLES.ADMIN, ROLES.MANAGER), controller.list);

module.exports = router;
