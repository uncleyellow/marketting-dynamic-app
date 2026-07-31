const Post = require('../models/Post');
const { success, failure } = require('../utils/response');
const { uploadManyToCloudinary } = require('../utils/cloudinaryUpload');
const logActivity = require('../middleware/activityLogger');

/**
 * Supported post "type" values (see utils/constants.js -> POST_TYPES):
 *  - text            : chỉ nội dung text
 *  - text_images     : text + nhiều ảnh
 *  - text_videos     : text + nhiều video
 *  - text_media      : text + ảnh + video
 *  - link            : link bài viết (kèm mô tả)
 *  - hashtag         : bài đăng tập trung hashtag
 *
 * "platforms" is a comma-separated string of one or more:
 *  facebook, tiktok, zalo, instagram, messenger
 */

// GET /api/posts
exports.listPosts = async (req, res, next) => {
  try {
    const { status, platform, campaignId } = req.query;
    let posts = await Post.findAll();
    if (status) posts = posts.filter((p) => p.status === status);
    if (platform) posts = posts.filter((p) => (p.platforms || '').includes(platform));
    if (campaignId) posts = posts.filter((p) => p.campaignId === campaignId);
    posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return success(res, posts);
  } catch (err) { next(err); }
};

// GET /api/posts/:id
exports.getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return failure(res, 'Không tìm thấy bài đăng', 404);
    return success(res, post);
  } catch (err) { next(err); }
};

// POST /api/posts  (multipart/form-data: images[], videos[])
exports.createPost = async (req, res, next) => {
  try {
    const { title, content, type, linkUrl, hashtags, platforms, status, scheduledAt, campaignId } = req.body;

    let imageUrls = [];
    let videoUrls = [];

    if (req.files && req.files.length) {
      const images = req.files.filter((f) => f.mimetype.startsWith('image'));
      const videos = req.files.filter((f) => f.mimetype.startsWith('video'));
      if (images.length) imageUrls = await uploadManyToCloudinary(images, { folder: 'marketing-app/posts/images' });
      if (videos.length) videoUrls = await uploadManyToCloudinary(videos, { folder: 'marketing-app/posts/videos' });
    }

    const post = await Post.create({
      authorId: req.user.id,
      title: title || '',
      content: content || '',
      type,
      imageUrls: imageUrls.join(','),
      videoUrls: videoUrls.join(','),
      linkUrl: linkUrl || '',
      hashtags: hashtags || '',
      platforms: platforms || '',
      status: status || 'draft',
      scheduledAt: scheduledAt || '',
      publishedAt: status === 'published' ? new Date().toISOString() : '',
      campaignId: campaignId || '',
      views: 0, likes: 0, comments: 0, shares: 0,
    });

    await logActivity({ userId: req.user.id, action: 'CREATE', module: 'Posts', targetId: post.id, description: `Tạo bài đăng: ${title || type}`, ip: req.ip });
    return success(res, post, 'Tạo bài đăng thành công', 201);
  } catch (err) { next(err); }
};

// PUT /api/posts/:id
exports.updatePost = async (req, res, next) => {
  try {
    const { title, content, type, linkUrl, hashtags, platforms, status, scheduledAt, campaignId } = req.body;
    const existing = await Post.findById(req.params.id);
    if (!existing) return failure(res, 'Không tìm thấy bài đăng', 404);

    let imageUrls = existing.imageUrls;
    let videoUrls = existing.videoUrls;
    if (req.files && req.files.length) {
      const images = req.files.filter((f) => f.mimetype.startsWith('image'));
      const videos = req.files.filter((f) => f.mimetype.startsWith('video'));
      if (images.length) imageUrls = (await uploadManyToCloudinary(images, { folder: 'marketing-app/posts/images' })).join(',');
      if (videos.length) videoUrls = (await uploadManyToCloudinary(videos, { folder: 'marketing-app/posts/videos' })).join(',');
    }

    const updated = await Post.update(req.params.id, {
      title, content, type, linkUrl, hashtags, platforms, status, scheduledAt, campaignId, imageUrls, videoUrls,
      publishedAt: status === 'published' ? (existing.publishedAt || new Date().toISOString()) : existing.publishedAt,
    });

    await logActivity({ userId: req.user.id, action: 'UPDATE', module: 'Posts', targetId: req.params.id, description: 'Cập nhật bài đăng', ip: req.ip });
    return success(res, updated, 'Cập nhật bài đăng thành công');
  } catch (err) { next(err); }
};

// DELETE /api/posts/:id
exports.deletePost = async (req, res, next) => {
  try {
    const ok = await Post.delete(req.params.id);
    if (!ok) return failure(res, 'Không tìm thấy bài đăng', 404);
    await logActivity({ userId: req.user.id, action: 'DELETE', module: 'Posts', targetId: req.params.id, description: 'Xóa bài đăng', ip: req.ip });
    return success(res, null, 'Xóa bài đăng thành công');
  } catch (err) { next(err); }
};

// POST /api/posts/:id/publish - simulate multi-platform publishing
exports.publishPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return failure(res, 'Không tìm thấy bài đăng', 404);

    // NOTE: Real integration would call Facebook Graph API, TikTok Content API,
    // Zalo OA API, Instagram Graph API, Messenger Send API here, using the
    // tokens stored in the SocialAccounts sheet, matched by platform.
    const updated = await Post.update(post.id, { status: 'published', publishedAt: new Date().toISOString() });

    await logActivity({ userId: req.user.id, action: 'PUBLISH', module: 'Posts', targetId: post.id, description: `Đăng bài lên: ${post.platforms}`, ip: req.ip });
    return success(res, updated, 'Đăng bài thành công (giả lập kết nối API mạng xã hội)');
  } catch (err) { next(err); }
};
