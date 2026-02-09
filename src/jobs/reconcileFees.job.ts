// src/jobs/reconcileFees.job.ts
import { reconcileGatewayFees } from "../services/feeReconciliation.service";

export async function reconcileFeesJob() {
  console.log("🕒 Running fee reconciliation job...");
  await reconcileGatewayFees();
}
