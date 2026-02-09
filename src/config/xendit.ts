import axios from "axios";

export async function fetchGatewayFee(referenceId: string) {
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

  const fee = mutations.find(
    (m: any) => m.type === "FEE"
  );

  return fee ? Math.abs(Number(fee.amount)) : null;
}
