const router = require('express').Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/role');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimit');
const { ROLES } = require('../utils/constants');

router.post('/login',
  authLimiter,
  [body('email').isEmail(), body('password').notEmpty()],
  validate,
  authController.login
);

router.post('/register',
  authenticate, authorize(ROLES.ADMIN),
  [body('name').notEmpty(), body('email').isEmail(), body('password').isLength({ min: 6 })],
  validate,
  authController.register
);

router.post('/refresh', authController.refresh);
router.post('/logout', authenticate, authController.logout);

router.post('/forgot-password', authLimiter, [body('email').isEmail()], validate, authController.forgotPassword);
router.post('/reset-password',
  [body('email').isEmail(), body('token').notEmpty(), body('newPassword').isLength({ min: 6 })],
  validate,
  authController.resetPassword
);
router.post('/change-password',
  authenticate,
  [body('currentPassword').notEmpty(), body('newPassword').isLength({ min: 6 })],
  validate,
  authController.changePassword
);

router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, authController.updateProfile);

module.exports = router;
