// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const SUMMARY = { overview: "A talk about tides.", key_points: ["The moon pulls the sea."] };

const state = {
  user: { id: "user-1" } as { id: string } | null,
  job: { user_id: "user-1", status: "done", language: "en", current_session_id: "s1" },
  session: { subtitle_txt_content: "tides…" as string | null, ai_summary: null as unknown },
  saveError: null as null | { message: string },
};

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: state.user } }) } }),
}));

// Fake service client: honours the user_id filter and records the saved summary.
vi.mock("@/lib/supabase/service", () => ({
  createServiceClient: () => ({
    from: (table: string) => ({
      select: () => {
        const filters: Record<string, string> = {};
        const query = {
          eq: (column: string, value: string) => {
            filters[column] = value;
            return query;
          },
          maybeSingle: async () => ({
            data: filters["user_id"] === state.job.user_id ? state.job : null,
          }),
          single: async () => ({ data: state.session, error: null }),
        };
        return query;
      },
      update: (values: { ai_summary: unknown }) => ({
        eq: async () => {
          expect(table).toBe("job_sessions");
          if (!state.saveError) state.session.ai_summary = values.ai_summary;
          return { error: state.saveError };
        },
      }),
    }),
  }),
}));

const { POST } = await import("../../app/api/jobs/[id]/summary/route");
const call = () =>
  POST(new Request("http://localhost/api/jobs/job-1/summary", { method: "POST" }), {
    params: Promise.resolve({ id: "job-1" }),
  });

const openai = vi.fn();
const completed = () =>
  Response.json({
    status: "completed",
    output: [
      { type: "reasoning" },
      { type: "message", content: [{ type: "output_text", text: JSON.stringify(SUMMARY) }] },
    ],
  });

describe("POST /api/jobs/[id]/summary", () => {
  beforeEach(() => {
    state.user = { id: "user-1" };
    state.job.status = "done";
    state.session = { subtitle_txt_content: "tides…", ai_summary: null };
    state.saveError = null;
    openai.mockReset().mockImplementation(async () => completed());
    vi.stubGlobal("fetch", openai);
    vi.stubEnv("OPENAI_API_KEY", "sk-test");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("generates once, then serves the saved summary", async () => {
    expect(await (await call()).json()).toEqual({ summary: SUMMARY });
    expect(await (await call()).json()).toEqual({ summary: SUMMARY });
    expect(openai).toHaveBeenCalledTimes(1);
  });

  it("rejects signed-out callers, other users' jobs and unfinished jobs without calling OpenAI", async () => {
    state.user = null;
    expect((await call()).status).toBe(401);
    state.user = { id: "user-2" };
    expect((await call()).status).toBe(404);
    state.user = { id: "user-1" };
    state.job.status = "transcribe";
    expect((await call()).status).toBe(409);
    expect(openai).not.toHaveBeenCalled();
  });

  it("returns 422 for an empty transcript", async () => {
    state.session.subtitle_txt_content = "  ";
    expect((await call()).status).toBe(422);
    expect(openai).not.toHaveBeenCalled();
  });

  it("returns 502 and saves nothing when OpenAI fails or does not finish", async () => {
    openai.mockImplementationOnce(async () => new Response("rate limited", { status: 429 }));
    expect((await call()).status).toBe(502);
    openai.mockImplementationOnce(async () => Response.json({ status: "incomplete", output: [] }));
    expect((await call()).status).toBe(502);
    expect(state.session.ai_summary).toBeNull();
  });

  it("still returns the summary when saving it fails", async () => {
    state.saveError = { message: "down" };
    const response = await call();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ summary: SUMMARY });
  });
});
