const router = require('express').Router();

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/posts', require('./postRoutes'));
router.use('/campaigns', require('./campaignRoutes'));
router.use('/seo', require('./seoRoutes'));
router.use('/social-accounts', require('./socialAccountRoutes'));
router.use('/notifications', require('./notificationRoutes'));
router.use('/activities', require('./activityRoutes'));
router.use('/dashboard', require('./dashboardRoutes'));

module.exports = router;
