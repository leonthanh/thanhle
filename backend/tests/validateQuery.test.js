const { z } = require("zod");
const { validate } = require("../middlewares/validate");

describe("validate middleware (Express 5 req.query)", () => {
  test("applies coerced values and defaults to req.query", () => {
    const req = {};
    // Mô phỏng Express 5: req.query là getter không có setter.
    Object.defineProperty(req, "query", { get: () => ({ limit: "5" }), configurable: true });
    const next = jest.fn();
    validate({
      query: z.object({ limit: z.coerce.number().int().default(10), scope: z.enum(["a", "b"]).default("a") }),
    })(req, {}, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.query).toEqual({ limit: 5, scope: "a" });
  });

  test("rejects invalid queries", () => {
    const req = {};
    Object.defineProperty(req, "query", { get: () => ({ limit: "abc" }), configurable: true });
    const next = jest.fn();
    validate({ query: z.object({ limit: z.coerce.number().int() }) })(req, {}, next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "VALIDATION_ERROR" });
  });
});
