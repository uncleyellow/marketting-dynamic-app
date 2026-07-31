const router = require('express').Router();
const userController = require('../controllers/userController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/role');
const { ROLES } = require('../utils/constants');

router.use(authenticate);
router.get('/', authorize(ROLES.ADMIN, ROLES.MANAGER), userController.listUsers);
router.get('/:id', authorize(ROLES.ADMIN, ROLES.MANAGER), userController.getUser);
router.put('/:id', authorize(ROLES.ADMIN), userController.updateUser);
router.delete('/:id', authorize(ROLES.ADMIN), userController.deleteUser);
router.post('/:id/reset-password', authorize(ROLES.ADMIN), userController.adminResetPassword);

module.exports = router;
