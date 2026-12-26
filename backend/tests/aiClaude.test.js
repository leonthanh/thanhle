const express = require("express");
const request = require("supertest");

const mockCreate = jest.fn();

jest.mock("@anthropic-ai/sdk", () =>
  jest.fn().mockImplementation(() => ({ beta: { messages: { create: mockCreate } } }))
);

jest.mock("../middlewares/auth", () => ({
  requireAuth: (req, res, next) => next(),
  requireRole: () => (req, res, next) => next(),
}));

const aiRoutes = require("../routes/ai");

const app = express();
app.use(express.json());
app.use("/ai", aiRoutes);

const reply = (text, stopReason = "end_turn") => ({
  content: [
    { type: "thinking", thinking: "" },
    { type: "text", text },
  ],
  stop_reason: stopReason,
});

describe("AI feedback with Claude", () => {
  const originalKey = process.env.ANTHROPIC_API_KEY;

  beforeAll(() => jest.spyOn(console, "error").mockImplementation(() => {}));
  beforeEach(() => {
    process.env.ANTHROPIC_API_KEY = "test-key";
    mockCreate.mockReset();
  });
  afterAll(() => {
    process.env.ANTHROPIC_API_KEY = originalKey;
    jest.restoreAllMocks();
  });

  test("returns the Claude draft without thinking blocks", async () => {
    mockCreate.mockResolvedValue(reply("OVERALL: 6.0"));

    const res = await request(app).post("/ai/generate-feedback").send({ task1: "a1", task2: "a2" });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ suggestion: "OVERALL: 6.0", source: "claude" });
  });

  test("regenerate skips the stored draft", async () => {
    mockCreate.mockResolvedValueOnce(reply("first")).mockResolvedValueOnce(reply("second"));
    const body = { task1: "r1", task2: "r2" };
    const send = (extra) => request(app).post("/ai/generate-feedback").send({ ...body, ...extra });

    await send();
    const stored = await send();
    const fresh = await send({ regenerate: true });

    expect(stored.body).toMatchObject({ suggestion: "first", cached: true });
    expect(fresh.body).toMatchObject({ suggestion: "second", cached: false });
  });

  test("does not return a cut-off draft", async () => {
    mockCreate.mockResolvedValue(reply("TASK 1", "max_tokens"));

    const res = await request(app).post("/ai/generate-feedback").send({ task1: "b1", task2: "b2" });

    expect(res.status).toBe(503);
    expect(res.body.suggestion).toBeUndefined();
  });

  test("does not pass a Claude 401 to the browser", async () => {
    mockCreate.mockRejectedValue(Object.assign(new Error("invalid x-api-key"), { status: 401 }));

    const res = await request(app).post("/ai/generate-feedback").send({ task1: "c1", task2: "c2" });

    expect(res.status).toBe(502);
  });

  test("health check reports a missing key", async () => {
    delete process.env.ANTHROPIC_API_KEY;

    const res = await request(app).get("/ai/health/claude");

    expect(res.body).toMatchObject({ ok: false, configured: false, provider: "claude" });
    expect(mockCreate).not.toHaveBeenCalled();
  });
});
