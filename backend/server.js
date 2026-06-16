require('dotenv').config();
const app = require('./src/app');
const { connectDB } = require('./src/config/database');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    logger.info(`🚀 DSIMS server running on port ${PORT}`);
    logger.info(`🌐 API Base URL: http://localhost:${PORT}/api/v1`);
    logger.info(`🩺 Health check: http://localhost:${PORT}/api/v1/health`);
  });
};

startServer().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});
