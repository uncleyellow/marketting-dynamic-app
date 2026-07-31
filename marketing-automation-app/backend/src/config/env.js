require('dotenv').config();

function required(name, fallback = undefined) {
  const value = process.env[name] ?? fallback;
  return value;
}

module.exports = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || '*',

  JWT_SECRET: required('JWT_SECRET'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '15m',
  JWT_REFRESH_SECRET: required('JWT_REFRESH_SECRET'),
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  GOOGLE_CLIENT_EMAIL: required('GOOGLE_CLIENT_EMAIL'),
  GOOGLE_PRIVATE_KEY: (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  GOOGLE_SHEET_ID: required('GOOGLE_SHEET_ID'),

  CLOUDINARY_CLOUD_NAME: required('CLOUDINARY_CLOUD_NAME'),
  CLOUDINARY_API_KEY: required('CLOUDINARY_API_KEY'),
  CLOUDINARY_API_SECRET: required('CLOUDINARY_API_SECRET'),

  FACEBOOK_APP_ID: required('FACEBOOK_APP_ID'),
  FACEBOOK_APP_SECRET: required('FACEBOOK_APP_SECRET'),
  TIKTOK_CLIENT_ID: required('TIKTOK_CLIENT_ID'),
  TIKTOK_CLIENT_SECRET: required('TIKTOK_CLIENT_SECRET'),
  ZALO_APP_ID: required('ZALO_APP_ID'),
  ZALO_SECRET_KEY: required('ZALO_SECRET_KEY'),
  INSTAGRAM_APP_ID: required('INSTAGRAM_APP_ID'),
  INSTAGRAM_APP_SECRET: required('INSTAGRAM_APP_SECRET'),
  MESSENGER_PAGE_ID: required('MESSENGER_PAGE_ID'),
  MESSENGER_ACCESS_TOKEN: required('MESSENGER_ACCESS_TOKEN'),

  SEO_WEB_URL: required('SEO_WEB_URL'),

  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '200', 10),
};
