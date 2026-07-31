const router = require('express').Router();
const controller = require('../controllers/socialAccountController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/role');
const { ROLES } = require('../utils/constants');

router.use(authenticate);
router.get('/', controller.list);
router.get('/config-status', controller.configStatus);
router.post('/', authorize(ROLES.ADMIN, ROLES.MANAGER), controller.connect);
router.put('/:id', authorize(ROLES.ADMIN, ROLES.MANAGER), controller.update);
router.delete('/:id', authorize(ROLES.ADMIN, ROLES.MANAGER), controller.disconnect);

module.exports = router;
