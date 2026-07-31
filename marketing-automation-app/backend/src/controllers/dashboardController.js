const Post = require('../models/Post');
const Campaign = require('../models/Campaign');
const SeoReport = require('../models/SeoReport');
const Activity = require('../models/Activity');
const { success } = require('../utils/response');

function num(v) { return parseFloat(v) || 0; }

// GET /api/dashboard/summary
exports.summary = async (req, res, next) => {
  try {
    const [posts, campaigns] = await Promise.all([Post.findAll(), Campaign.findAll()]);

    const totalPosts = posts.length;
    const totalViews = posts.reduce((sum, p) => sum + num(p.views), 0);
    const totalEngagement = posts.reduce((sum, p) => sum + num(p.likes) + num(p.comments) + num(p.shares), 0);
    const totalCampaigns = campaigns.length;

    return success(res, { totalPosts, totalViews, totalEngagement, totalCampaigns });
  } catch (err) { next(err); }
};

// GET /api/dashboard/charts - views-by-day, seo traffic, social reach, conversion
exports.charts = async (req, res, next) => {
  try {
    const [posts, seoReports, campaigns] = await Promise.all([Post.findAll(), SeoReport.findAll(), Campaign.findAll()]);

    // Views by day (last 14 days) based on publishedAt
    const days = [...Array(14)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - i));
      return d.toISOString().slice(0, 10);
    });
    const viewsByDay = days.map((day) => ({
      date: day,
      views: posts.filter((p) => (p.publishedAt || '').slice(0, 10) === day).reduce((s, p) => s + num(p.views), 0),
    }));

    // SEO Traffic timeline
    const seoTraffic = seoReports
      .sort((a, b) => new Date(a.reportDate) - new Date(b.reportDate))
      .map((r) => ({ date: r.reportDate, traffic: num(r.organicTraffic), avgPosition: num(r.avgPosition) }));

    // Social reach by platform
    const platforms = ['facebook', 'tiktok', 'zalo', 'instagram', 'messenger'];
    const socialReach = platforms.map((platform) => ({
      platform,
      reach: posts.filter((p) => (p.platforms || '').includes(platform)).reduce((s, p) => s + num(p.views), 0),
    }));

    // Conversion by campaign
    const conversion = campaigns.map((c) => ({ name: c.name, conversions: num(c.conversions), spend: num(c.spend) }));

    return success(res, { viewsByDay, seoTraffic, socialReach, conversion });
  } catch (err) { next(err); }
};

// GET /api/dashboard/top-posts
exports.topPosts = async (req, res, next) => {
  try {
    const posts = await Post.findAll();
    const top = posts
      .map((p) => ({ ...p, engagement: num(p.views) + num(p.likes) + num(p.comments) + num(p.shares) }))
      .sort((a, b) => b.engagement - a.engagement)
      .slice(0, 5);
    return success(res, top);
  } catch (err) { next(err); }
};

// GET /api/dashboard/top-campaigns
exports.topCampaigns = async (req, res, next) => {
  try {
    const campaigns = await Campaign.findAll();
    const top = campaigns.sort((a, b) => num(b.conversions) - num(a.conversions)).slice(0, 5);
    return success(res, top);
  } catch (err) { next(err); }
};

// GET /api/dashboard/recent-activities
exports.recentActivities = async (req, res, next) => {
  try {
    const activities = await Activity.findAll();
    activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return success(res, activities.slice(0, 10));
  } catch (err) { next(err); }
};

// GET /api/dashboard/realtime - simulated realtime widget per platform
// In production: replace with actual platform Insights/Analytics API polling.
exports.realtime = async (req, res, next) => {
  try {
    const posts = await Post.findAll();
    const platforms = ['facebook', 'tiktok', 'zalo', 'instagram'];
    const data = platforms.map((platform) => {
      const platformPosts = posts.filter((p) => (p.platforms || '').includes(platform));
      return {
        platform,
        activeNow: Math.floor(Math.random() * 50), // placeholder live indicator
        totalPosts: platformPosts.length,
        totalViews: platformPosts.reduce((s, p) => s + num(p.views), 0),
      };
    });
    return success(res, data);
  } catch (err) { next(err); }
};
