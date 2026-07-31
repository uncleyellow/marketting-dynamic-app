const router = require('express').Router();
const controller = require('../controllers/dashboardController');
const authenticate = require('../middleware/auth');

router.use(authenticate);
router.get('/summary', controller.summary);
router.get('/charts', controller.charts);
router.get('/top-posts', controller.topPosts);
router.get('/top-campaigns', controller.topCampaigns);
router.get('/recent-activities', controller.recentActivities);
router.get('/realtime', controller.realtime);

module.exports = router;
