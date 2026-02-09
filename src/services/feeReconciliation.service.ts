import axios from "axios";
import { db } from "../config/db";

async function fetchGatewayFee(referenceId: string): Promise<number | null> {
  const res = await axios.get(
    "https://api.xendit.co/balance_mutations",
    {
      params: { reference_id: referenceId },
      auth: {
        username: process.env.XENDIT_BALANCE_KEY!,
        password: "",
      },
    }
  );

  const mutations = res.data?.data || [];
  const fee = mutations.find((m: any) => m.type === "FEE");

  return fee ? Math.abs(Number(fee.amount)) : null;
}

export async function reconcileGatewayFees() {
  const conn = await db.getConnection();

  try {
    const [rows]: any = await conn.query(`
      SELECT
        payment_id,
        gateway_transaction_ref,
        gross_amount
      FROM Payment
      WHERE gateway_fee IS NULL
        AND created_at < NOW() - INTERVAL 2 MINUTE
      LIMIT 20
    `);

    if (!rows.length) {
      console.log("🟢 No unreconciled payments");
      return;
    }

    for (const p of rows) {
      const fee = await fetchGatewayFee(p.gateway_transaction_ref);

      if (fee === null) {
        console.log(`⏳ Fee not ready for ${p.payment_id}`);
        continue;
      }

      await conn.query(
        `
        UPDATE Payment
        SET
          gateway_fee = ?,
          net_amount = gross_amount - ?
        WHERE payment_id = ?
          AND gateway_fee IS NULL
        `,
        [fee, fee, p.payment_id]
      );

      console.log(
        `✅ Reconciled payment ${p.payment_id} | Fee ₱${fee}`
      );
    }
  } catch (err) {
    console.error("❌ Fee reconciliation error:", err);
  } finally {
    conn.release();
  }
}
