const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const xssClean = require('xss-clean');
const hpp = require('hpp');
const swaggerUi = require('swagger-ui-express');

const env = require('./config/env');
const routes = require('./routes');
const swaggerSpec = require('./config/swagger');
const globalErrorHandler = require('./middlewares/error.middleware');
const { apiLimiter } = require('./middlewares/rateLimiter.middleware');
const AppError = require('./errors/AppError');
const logger = require('./utils/logger');

const app = express();

// Trust proxy (needed when behind a load balancer/reverse proxy, e.g. on Render/Railway/AWS)
app.set('trust proxy', 1);

// ---------- Security middleware ----------
app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(mongoSanitize()); // Prevent NoSQL injection
app.use(xssClean()); // Sanitize user input against XSS
app.use(hpp()); // Prevent HTTP parameter pollution

// ---------- Body parsing ----------
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser(env.COOKIE_SECRET));

// ---------- Performance ----------
app.use(compression());

// ---------- Logging ----------
if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev', {
    stream: { write: (msg) => logger.info(msg.trim()) },
  }));
}

// ---------- Static file serving (uploaded media) ----------
app.use('/uploads', express.static(env.UPLOAD_DIR));

// ---------- Rate limiting (applied to all API routes) ----------
app.use(env.API_PREFIX, apiLimiter);

// ---------- Health check ----------
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is healthy', timestamp: new Date().toISOString() });
});

// ---------- API Documentation ----------
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ---------- API routes ----------
app.use(env.API_PREFIX, routes);

// ---------- 404 handler ----------
app.all('*', (req, res, next) => {
  next(AppError.notFound(`Cannot find ${req.originalUrl} on this server.`));
});

// ---------- Centralized error handler ----------
app.use(globalErrorHandler);

module.exports = app;
