const SocialAccount = require('../models/SocialAccount');
const { success, failure } = require('../utils/response');
const logActivity = require('../middleware/activityLogger');
const env = require('../config/env');

// GET /api/social-accounts
exports.list = async (req, res, next) => {
  try {
    const accounts = await SocialAccount.findAll();
    // Never leak raw tokens to frontend
    const safe = accounts.map(({ accessToken, refreshToken, ...rest }) => ({ ...rest, connected: !!accessToken }));
    return success(res, safe);
  } catch (err) { next(err); }
};

// POST /api/social-accounts  (connect / save credentials for a platform)
exports.connect = async (req, res, next) => {
  try {
    const { platform, accountName, accountId, accessToken, refreshToken, tokenExpiresAt, pageId } = req.body;
    const account = await SocialAccount.create({
      platform, accountName, accountId, accessToken, refreshToken, tokenExpiresAt, pageId,
      connectedById: req.user.id, status: 'connected',
    });
    await logActivity({ userId: req.user.id, action: 'CREATE', module: 'SocialAccounts', targetId: account.id, description: `Kết nối tài khoản ${platform}`, ip: req.ip });
    const { accessToken: _, refreshToken: __, ...safe } = account;
    return success(res, safe, 'Kết nối tài khoản thành công', 201);
  } catch (err) { next(err); }
};

// PUT /api/social-accounts/:id
exports.update = async (req, res, next) => {
  try {
    const account = await SocialAccount.update(req.params.id, req.body);
    if (!account) return failure(res, 'Không tìm thấy tài khoản', 404);
    const { accessToken, refreshToken, ...safe } = account;
    return success(res, safe, 'Cập nhật tài khoản thành công');
  } catch (err) { next(err); }
};

// DELETE /api/social-accounts/:id (disconnect)
exports.disconnect = async (req, res, next) => {
  try {
    const ok = await SocialAccount.delete(req.params.id);
    if (!ok) return failure(res, 'Không tìm thấy tài khoản', 404);
    await logActivity({ userId: req.user.id, action: 'DELETE', module: 'SocialAccounts', targetId: req.params.id, description: 'Ngắt kết nối tài khoản', ip: req.ip });
    return success(res, null, 'Ngắt kết nối thành công');
  } catch (err) { next(err); }
};

// GET /api/social-accounts/config-status - shows which platform ENV credentials are configured
exports.configStatus = async (req, res, next) => {
  try {
    const status = {
      facebook: !!(env.FACEBOOK_APP_ID && env.FACEBOOK_APP_SECRET),
      tiktok: !!(env.TIKTOK_CLIENT_ID && env.TIKTOK_CLIENT_SECRET),
      zalo: !!(env.ZALO_APP_ID && env.ZALO_SECRET_KEY),
      instagram: !!(env.INSTAGRAM_APP_ID && env.INSTAGRAM_APP_SECRET),
      messenger: !!(env.MESSENGER_PAGE_ID && env.MESSENGER_ACCESS_TOKEN),
    };
    return success(res, status);
  } catch (err) { next(err); }
};
