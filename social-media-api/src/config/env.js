require('dotenv').config();

/**
 * Centralized, validated environment configuration.
 * Fail fast on boot if required secrets are missing in production.
 */
const required = (name, fallback = undefined) => {
  const value = process.env[name] ?? fallback;
  if (value === undefined && process.env.NODE_ENV === 'production') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 5000,
  API_PREFIX: process.env.API_PREFIX || '/api/v1',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',

  MONGO_URI: required('MONGO_URI', 'mongodb://127.0.0.1:27017/social_media_db'),
  MONGO_URI_TEST: process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/social_media_db_test',

  JWT_ACCESS_SECRET: required('JWT_ACCESS_SECRET', 'dev_access_secret_change_me'),
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_SECRET: required('JWT_REFRESH_SECRET', 'dev_refresh_secret_change_me'),
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  JWT_RESET_SECRET: required('JWT_RESET_SECRET', 'dev_reset_secret_change_me'),
  JWT_RESET_EXPIRES_IN: process.env.JWT_RESET_EXPIRES_IN || '15m',

  COOKIE_SECRET: required('COOKIE_SECRET', 'dev_cookie_secret_change_me'),

  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX, 10) || 300,
  AUTH_RATE_LIMIT_MAX: parseInt(process.env.AUTH_RATE_LIMIT_MAX, 10) || 20,

  MAX_FILE_UPLOAD_MB: parseInt(process.env.MAX_FILE_UPLOAD_MB, 10) || 5,
  UPLOAD_DIR: process.env.UPLOAD_DIR || 'uploads',
};

module.exports = env;
