const router = require('express').Router();
const campaignController = require('../controllers/campaignController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/role');
const { ROLES } = require('../utils/constants');

router.use(authenticate);
router.get('/', campaignController.list);
router.get('/:id', campaignController.get);
router.post('/', authorize(ROLES.ADMIN, ROLES.MANAGER), campaignController.create);
router.put('/:id', authorize(ROLES.ADMIN, ROLES.MANAGER), campaignController.update);
router.delete('/:id', authorize(ROLES.ADMIN), campaignController.remove);

module.exports = router;
