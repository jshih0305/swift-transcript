// @vitest-environment node
import Stripe from "stripe";
import { beforeEach, describe, expect, it, vi } from "vitest";

const SECRET = "whsec_test_secret";
process.env.STRIPE_SECRET_KEY = "sk_test_dummy";
process.env.STRIPE_WEBHOOK_SECRET = SECRET;

// Fake service-role client: stands in for the apply_credit_transaction database function,
// which saves the ledger row and the balance together or not at all.
const state = {
  rpcError: null as null | { code: string },
  calls: [] as { fn: string; args: Record<string, unknown> }[],
  balance: 30,
};
vi.mock("@/lib/supabase/service", () => ({
  createServiceClient: () => ({
    rpc: async (fn: string, args: { p_amount: number }) => {
      state.calls.push({ fn, args });
      if (state.rpcError) return { data: null, error: state.rpcError };
      state.balance += args.p_amount;
      return { data: state.balance, error: null };
    },
  }),
}));

const { POST } = await import("../../app/api/stripe/webhook/route");

function signedRequest(payload: object, secret = SECRET) {
  const body = JSON.stringify(payload);
  const header = Stripe.webhooks.generateTestHeaderString({ payload: body, secret });
  return new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: { "stripe-signature": header },
    body,
  });
}

const completed = {
  id: "evt_1",
  type: "checkout.session.completed",
  data: {
    object: {
      payment_status: "paid",
      payment_intent: "pi_123",
      metadata: { user_id: "user-1", product_id: "prod-1", credits: "10" },
    },
  },
};

describe("POST /api/stripe/webhook", () => {
  beforeEach(() => {
    state.rpcError = null;
    state.calls = [];
    state.balance = 30;
  });

  it("rejects a bad signature without touching the database", async () => {
    const res = await POST(signedRequest(completed, "whsec_wrong"));
    expect(res.status).toBe(400);
    expect(state.calls).toHaveLength(0);
  });

  it("credits the user once for a paid checkout", async () => {
    const res = await POST(signedRequest(completed));
    expect(res.status).toBe(200);
    expect(state.calls).toEqual([
      {
        fn: "apply_credit_transaction",
        args: expect.objectContaining({
          p_user_id: "user-1",
          p_amount: 10,
          p_type: "purchase",
          p_payment_intent_id: "pi_123",
        }),
      },
    ]);
    expect(state.balance).toBe(40);
  });

  it("treats a duplicate payment_intent as success and does not re-credit", async () => {
    state.rpcError = { code: "23505" };
    const res = await POST(signedRequest(completed));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ duplicate: true });
    expect(state.balance).toBe(30);
  });

  it("returns 500 when the credit fails, so Stripe retries, and the retry credits it", async () => {
    state.rpcError = { code: "08006" };
    expect((await POST(signedRequest(completed))).status).toBe(500);
    expect(state.balance).toBe(30);

    state.rpcError = null;
    expect((await POST(signedRequest(completed))).status).toBe(200);
    expect(state.balance).toBe(40);
  });

  it("ignores other event types", async () => {
    const res = await POST(signedRequest({ ...completed, type: "payment_intent.created" }));
    expect(res.status).toBe(200);
    expect(state.calls).toHaveLength(0);
  });
});
