const router = require('express').Router();
const postController = require('../controllers/postController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/role');
const upload = require('../middleware/upload');
const { ROLES } = require('../utils/constants');

router.use(authenticate);
// All authenticated roles (Admin, Manager, Editor) can view & create posts
router.get('/', postController.listPosts);
router.get('/:id', postController.getPost);
router.post('/', upload.array('media', 10), postController.createPost);
router.put('/:id', upload.array('media', 10), postController.updatePost);
router.post('/:id/publish', authorize(ROLES.ADMIN, ROLES.MANAGER), postController.publishPost);
// Only Admin/Manager can delete published content
router.delete('/:id', authorize(ROLES.ADMIN, ROLES.MANAGER), postController.deletePost);

module.exports = router;
