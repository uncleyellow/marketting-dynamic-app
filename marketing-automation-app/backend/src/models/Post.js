const SheetModel = require('./SheetModel');

// Sheet: Posts
// type: text | text_images | text_videos | text_media | link | hashtag
module.exports = new SheetModel('Posts', [
  'id', 'authorId', 'title', 'content', 'type',
  'imageUrls', 'videoUrls', 'linkUrl', 'hashtags',
  'platforms', 'status', 'scheduledAt', 'publishedAt',
  'campaignId', 'views', 'likes', 'comments', 'shares',
  'createdAt', 'updatedAt',
]);
