const mongoose = require('mongoose');
const env = require('./env');
const logger = require('../utils/logger');

mongoose.set('strictQuery', true);

/**
 * Connect to MongoDB using Mongoose.
 * Uses lean connection options suited for production workloads.
 */
const connectDB = async () => {
  const uri = env.NODE_ENV === 'test' ? env.MONGO_URI_TEST : env.MONGO_URI;

  mongoose.connection.on('connected', () => {
    logger.info(`MongoDB connected: ${mongoose.connection.host}`);
  });

  mongoose.connection.on('error', (err) => {
    logger.error(`MongoDB connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  try {
    await mongoose.connect(uri, {
      maxPoolSize: 20,
      serverSelectionTimeoutMS: 10000,
    });
  } catch (err) {
    logger.error(`Initial MongoDB connect failed: ${err.message}`);
    // Fallback to in-memory MongoDB for non-production environments
    if (env.NODE_ENV !== 'production') {
      try {
        // Dynamically require to avoid loading in prod if not installed
        // eslint-disable-next-line global-require
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongod = await MongoMemoryServer.create();
        const memUri = mongod.getUri();
        logger.info(`Falling back to in-memory MongoDB at ${memUri}`);
        // override uri for this process
        // eslint-disable-next-line no-param-reassign
        env.MONGO_URI = memUri;
        await mongoose.connect(memUri, {
          maxPoolSize: 20,
          serverSelectionTimeoutMS: 10000,
        });
      } catch (memErr) {
        logger.error(`In-memory MongoDB start failed: ${memErr.message}`);
        throw memErr;
      }
    } else {
      throw err;
    }
  }

  return mongoose.connection;
};

const disconnectDB = async () => {
  await mongoose.connection.close();
};

module.exports = { connectDB, disconnectDB };
