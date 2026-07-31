const router = require('express').Router();
const seoController = require('../controllers/seoController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/role');
const { ROLES } = require('../utils/constants');

router.use(authenticate);
router.get('/projects', seoController.listProjects);
router.post('/projects', authorize(ROLES.ADMIN, ROLES.MANAGER), seoController.createProject);
router.put('/projects/:id', authorize(ROLES.ADMIN, ROLES.MANAGER), seoController.updateProject);
router.delete('/projects/:id', authorize(ROLES.ADMIN), seoController.deleteProject);

router.get('/keywords', seoController.listKeywords);
router.post('/keywords', authorize(ROLES.ADMIN, ROLES.MANAGER, ROLES.EDITOR), seoController.createKeyword);
router.put('/keywords/:id', authorize(ROLES.ADMIN, ROLES.MANAGER, ROLES.EDITOR), seoController.updateKeyword);
router.delete('/keywords/:id', authorize(ROLES.ADMIN, ROLES.MANAGER), seoController.deleteKeyword);

router.get('/reports', seoController.listReports);
router.post('/reports', authorize(ROLES.ADMIN, ROLES.MANAGER), seoController.createReport);

module.exports = router;
