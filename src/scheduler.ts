// src/scheduler.ts
import cron from "node-cron";
import { reconcileFeesJob } from "./jobs/reconcileFees.job";

export function startScheduler() {
  cron.schedule("* * * * *", reconcileFeesJob);
}
