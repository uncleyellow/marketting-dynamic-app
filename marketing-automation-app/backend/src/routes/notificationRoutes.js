const router = require('express').Router();
const controller = require('../controllers/notificationController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/role');
const { ROLES } = require('../utils/constants');

router.use(authenticate);
router.get('/', controller.list);
router.post('/', authorize(ROLES.ADMIN, ROLES.MANAGER), controller.create);
router.put('/:id/read', controller.markRead);
router.delete('/:id', controller.remove);

module.exports = router;
