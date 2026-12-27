const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/database');
const logger = require('./config/logger');

const server = app.listen(env.port, () => {
  logger.info(`${env.appName} listening on port ${env.port} (${env.nodeEnv})`);
  logger.info(`API Documentation available at http://localhost:${env.port}/api-docs`);
});

const shutdown = async (signal) => {
  logger.info(`${signal} received. Closing server gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    logger.info('Database connection closed. Exiting.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
