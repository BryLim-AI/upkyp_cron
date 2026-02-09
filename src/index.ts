import "dotenv/config";
import { startScheduler } from "./scheduler";

async function bootstrap() {
  console.log("🚀 Cron service starting...");
  startScheduler();
}

bootstrap();
