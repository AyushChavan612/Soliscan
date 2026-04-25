import app from "./app";
import { config } from "./config";
import { logger } from "./utils/logger";

const startServer = () => {
  try {
    app.listen(config.port, () => {
      logger.info(`\n🛡️  SoliScan Backend running on http://localhost:${config.port}`);
      logger.info(`   POST /api/analyze — Submit Solidity code for analysis`);
      logger.info(`   GET  /api/health  — Health check\n`);
    });
  } catch (error: any) {
    logger.error(`Error starting server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
