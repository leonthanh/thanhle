const crypto = require("crypto");
const express = require("express");
require("dotenv").config();

const { requireAuth, requireRole } = require("../middlewares/auth");

const router = express.Router();

router.use(requireAuth, requireRole("teacher", "admin"));

const feedbackCache = new Map();
const inFlightRequests = new Map();
const SUCCESS_CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const DEFAULT_CLAUDE_MODEL = "claude-opus-5-6";
// Thinking tokens count towards this limit, so keep it well above the reply length.
const FEEDBACK_MAX_TOKENS = 8000;

function stripHtml(value = "") {
  return String(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildCacheKey(task1, task2) {
  return crypto
    .createHash("sha256")
    .update(`${stripHtml(task1)}\n---\n${stripHtml(task2)}`)
    .digest("hex");
}

function getCachedFeedback(cacheKey) {
  const cached = feedbackCache.get(cacheKey);
  if (!cached) return null;

  if (cached.expiresAt <= Date.now()) {
    feedbackCache.delete(cacheKey);
    return null;
  }

  return cached;
}

function setCachedFeedback(cacheKey, payload, ttlMs) {
  feedbackCache.set(cacheKey, {
    ...payload,
    expiresAt: Date.now() + ttlMs,
  });
}

function getCacheTtlMsForResult(result = {}) {
  return result?.ok ? SUCCESS_CACHE_TTL_MS : 0;
}

function getClaudeModel() {
  return process.env.CLAUDE_FEEDBACK_MODEL || DEFAULT_CLAUDE_MODEL;
}

let claudeClient = null;

function getClaudeClient() {
  if (!claudeClient) {
    // Loaded on first use: if the package is missing on the server, only AI feedback fails.
    const Anthropic = require("@anthropic-ai/sdk");
    claudeClient = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
      timeout: 90000,
      maxRetries: 2,
    });
  }
  return claudeClient;
}

function describeClaudeError(error, language = "vi") {
  const status = Number(error?.status || 0);
  const detail = String(error?.message || error);
  const en = language === "en";

  if (/credit balance|billing/i.test(detail)) {
    return {
      status: 429,
      reason: "quota_exhausted",
      message: en ? "Claude API credit is exhausted." : "Tài khoản Claude API đã hết credit.",
      detail,
    };
  }

  // 401/403 from Claude must not reach the browser as-is: the app would read it as an expired login.
  if (status === 401 || status === 403) {
    return {
      status: 502,
      reason: "auth_or_permission_error",
      message: en
        ? "The Claude API key is invalid or lacks permission."
        : "Claude API key không đúng hoặc thiếu quyền.",
      detail,
    };
  }

  if (status === 429) {
    return {
      status: 429,
      reason: "rate_limited",
      message: en
        ? "Claude is rate limited. Please try again shortly."
        : "Claude đang giới hạn lượt gọi. Thử lại sau ít phút.",
      detail,
    };
  }

  return {
    status: status >= 500 ? status : 503,
    reason: "claude_error",
    message: en
      ? `Claude is currently unavailable${status ? ` (status ${status})` : ""}.`
      : `Claude tạm thời chưa sẵn sàng${status ? ` (status ${status})` : ""}.`,
    detail,
  };
}

function buildClaudeFailureResult(failure) {
  return {
    ok: false,
    status: failure.status,
    error: failure.message,
    message: failure.message,
    detail: failure.detail || null,
    source: "claude",
    fallback: false,
    upstreamStatus: failure.upstreamStatus || null,
    upstreamDetail: failure.detail || null,
    upstreamProvider: failure.upstreamStatus ? "claude" : null,
  };
}

async function requestClaude({ system, prompt, maxTokens }) {
  const model = getClaudeModel();
  const request = {
    model,
    max_tokens: maxTokens,
    system,
    output_config: { effort: "medium" },
    messages: [{ role: "user", content: prompt }],
  };

  // If the model declines a request, the API retries it on a fallback model.
  if (/^claude-(opus-5|sonnet-5-[56]|fable-5)/.test(model)) {
    request.betas = ["server-side-fallback-2026-07-01"];
    request.fallbacks = "default";
  }

  const response = await getClaudeClient().beta.messages.create(request);
  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n\n")
    .trim();

  return { text, stopReason: response.stop_reason };
}

async function generateWithClaude(prompt, system, language) {
  if (!process.env.ANTHROPIC_API_KEY) {
    // Shown to teachers in both IX and Cambridge/Orange until the key is bought.
    return buildClaudeFailureResult({
      status: 503,
      message:
        "Chờ sếp duyệt mua API key của Claude. Thầy cô cần dùng AI viết nhận xét, vui lòng báo để đề xuất.",
    });
  }

  try {
    const { text, stopReason } = await requestClaude({
      system,
      prompt,
      maxTokens: FEEDBACK_MAX_TOKENS,
    });

    // A cut-off or declined reply must not be shown to the teacher as a finished draft.
    if (stopReason !== "end_turn" || !text) {
      console.error(`[AI feedback] Claude returned no usable draft (stop_reason: ${stopReason})`);
      return buildClaudeFailureResult({
        status: 503,
        message:
          language === "en"
            ? "Claude could not finish this draft. Please try again."
            : "Claude chưa viết xong nhận xét này. Vui lòng thử lại.",
        detail: `stop_reason: ${stopReason}`,
      });
    }

    return { ok: true, suggestion: text, source: "claude", fallback: false };
  } catch (error) {
    console.error("[AI feedback] Claude request failed:", error?.status || "", error?.message || error);
    return buildClaudeFailureResult({
      ...describeClaudeError(error, language),
      upstreamStatus: error?.status || null,
    });
  }
}

function getUpstreamRateLimitSource(result = {}) {
  return result?.upstreamStatus === 429 && result?.upstreamProvider
    ? `upstream:${result.upstreamProvider}`
    : null;
}

function buildPrompt(task1, task2) {
  return `Bạn là giáo viên IELTS Writing. Hãy chấm NGẮN GỌN bằng tiếng Việt theo tiêu chí IDP IELTS.

Task 1:
${task1}

Task 2:
${task2}

Yêu cầu bắt buộc:
- Rất ngắn gọn, thực dụng, không giải thích dài.
- Mỗi task chỉ 2 dòng:
  1) Band 4 tiêu chí theo mẫu TA/CC/LR/GRA: x.x/x.x/x.x/x.x
  2) Nhận xét tối đa 20 từ.
- LỖI CHÍNH: tối đa 3 gạch đầu dòng, mỗi dòng tối đa 12 từ.
- GỢI Ý: tối đa 3 gạch đầu dòng, mỗi dòng tối đa 12 từ.
- OVERALL: 1 dòng duy nhất (Overall: x.x).
- Toàn bộ phản hồi tối đa 140 từ.

Định dạng bắt buộc:
TASK 1
Band:
Nhận xét:
TASK 2
Band:
Nhận xét:
LỖI CHÍNH
GỢI Ý CẢI THIỆN
OVERALL`;
}

async function checkClaudeHealth() {
  const startedAt = Date.now();

  if (!process.env.ANTHROPIC_API_KEY) {
    return {
      ok: false,
      configured: false,
      status: null,
      reason: "missing_anthropic_api_key",
      message: "ANTHROPIC_API_KEY is missing on server.",
      latencyMs: Date.now() - startedAt,
    };
  }

  try {
    // A real (tiny) request, so an empty credit balance is detected too.
    await requestClaude({
      system: "You are a health check.",
      prompt: "Reply with OK.",
      maxTokens: 1024,
    });
    return {
      ok: true,
      configured: true,
      status: 200,
      reason: null,
      message: "OK",
      latencyMs: Date.now() - startedAt,
    };
  } catch (error) {
    const failure = describeClaudeError(error, "en");
    return {
      ok: false,
      configured: true,
      status: error?.status || failure.status,
      reason: failure.reason,
      message: failure.message,
      detail: failure.detail.slice(0, 600),
      latencyMs: Date.now() - startedAt,
    };
  }
}

async function generateFeedback(task1, task2) {
  return generateWithClaude(
    buildPrompt(task1, task2),
    "Bạn là giáo viên IELTS Writing chuyên nghiệp.",
    "vi"
  );
}

function normalizeCambridgeResponses(responses = []) {
  if (!Array.isArray(responses)) return [];

  return responses
    .map((item, index) => ({
      label:
        typeof item?.label === "string" && item.label.trim()
          ? item.label.trim()
          : `Response ${index + 1}`,
      prompt:
        typeof item?.prompt === "string" && item.prompt.trim()
          ? item.prompt.trim()
          : "",
      answer:
        typeof item?.answer === "string" && item.answer.trim()
          ? item.answer.trim()
          : "",
      questionType:
        typeof item?.questionType === "string" && item.questionType.trim()
          ? item.questionType.trim()
          : "",
    }))
    .filter((item) => item.answer);
}

function buildCambridgePrompt({
  studentName = "",
  testType = "",
  classCode = "",
  responses = [],
}) {
  const responseText = responses
    .map(
      (item) =>
        `${item.label}
Question type: ${item.questionType || "manual review"}
Prompt: ${item.prompt || "No prompt provided"}
Student answer:
${item.answer}`
    )
    .join("\n\n");

  return `You are an experienced Cambridge English teacher helping another teacher review short written responses.

Submission details:
- Student: ${studentName || "Unknown"}
- Test type: ${testType || "Cambridge"}
- Class code: ${classCode || "N/A"}

Responses to review:
${responseText}

Write the feedback in English.
- Start with a short overall impression.
- Then give 3 to 5 concrete improvement points.
- Mention grammar, vocabulary, and task completion where relevant.
- End with a short teacher-ready comment that can be sent to the student.
- Keep the tone supportive and practical.`;
}

async function generateCambridgeFeedback({
  studentName = "",
  testType = "",
  classCode = "",
  responses = [],
}) {
  const normalizedResponses = normalizeCambridgeResponses(responses);

  if (!normalizedResponses.length) {
    return {
      ok: false,
      status: 400,
      error: "Missing Cambridge open-ended responses.",
      message: "Missing Cambridge open-ended responses.",
      detail: null,
      source: "claude",
      fallback: false,
      upstreamStatus: null,
      upstreamDetail: null,
      upstreamProvider: null,
    };
  }

  const prompt = buildCambridgePrompt({
    studentName,
    testType,
    classCode,
    responses: normalizedResponses,
  });

  return generateWithClaude(
    prompt,
    "You are an experienced Cambridge English teacher. Reply in plain text without Markdown.",
    "en"
  );
}

router.post("/generate-feedback", async (req, res) => {
  const { task1, task2, regenerate } = req.body || {};

  if (!task1 || !task2) {
    return res.status(400).json({
      error: "Thiếu nội dung Task 1 hoặc Task 2.",
    });
  }

  const cacheKey = buildCacheKey(task1, task2);
  // "regenerate" asks for a new draft, so the stored one is skipped.
  const cached = regenerate === true ? null : getCachedFeedback(cacheKey);
  if (cached && cached?.ok && cached?.suggestion) {
    return res.json({
      suggestion: cached.suggestion,
      source: cached.source,
      warning: cached.warning || null,
      fallback: Boolean(cached.fallback),
      upstreamStatus: cached.upstreamStatus || null,
      upstreamDetail: cached.upstreamDetail || null,
      upstreamProvider: cached.upstreamProvider || null,
      rateLimitSource: getUpstreamRateLimitSource(cached),
      cached: true,
    });
  } else if (cached) {
    feedbackCache.delete(cacheKey);
  }

  if (inFlightRequests.has(cacheKey)) {
    try {
      const sharedResult = await inFlightRequests.get(cacheKey);
      if (!sharedResult?.ok) {
        return res.status(sharedResult?.status || 503).json({
          error: sharedResult?.error || sharedResult?.message || "Claude is unavailable.",
          message: sharedResult?.message || sharedResult?.error || "Claude is unavailable.",
          detail: sharedResult?.detail || null,
          source: sharedResult?.source || "claude",
          fallback: false,
          upstreamStatus: sharedResult?.upstreamStatus || null,
          upstreamDetail: sharedResult?.upstreamDetail || null,
          upstreamProvider: sharedResult?.upstreamProvider || null,
          rateLimitSource: getUpstreamRateLimitSource(sharedResult),
          cached: false,
          shared: true,
        });
      }

      return res.json({
        suggestion: sharedResult.suggestion,
        source: sharedResult.source,
        warning: sharedResult.warning || null,
        fallback: Boolean(sharedResult.fallback),
        upstreamStatus: sharedResult.upstreamStatus || null,
        upstreamDetail: sharedResult.upstreamDetail || null,
        upstreamProvider: sharedResult.upstreamProvider || null,
        rateLimitSource: getUpstreamRateLimitSource(sharedResult),
        cached: false,
        shared: true,
      });
    } catch (error) {
      console.error("[AI feedback] Shared request failed:", error);
    }
  }

  const requestPromise = generateFeedback(task1, task2);
  inFlightRequests.set(cacheKey, requestPromise);

  try {
    const result = await requestPromise;
    if (!result?.ok) {
      return res.status(result?.status || 503).json({
        error: result?.error || result?.message || "Claude is unavailable.",
        message: result?.message || result?.error || "Claude is unavailable.",
        detail: result?.detail || null,
        source: result?.source || "claude",
        fallback: false,
        upstreamStatus: result?.upstreamStatus || null,
        upstreamDetail: result?.upstreamDetail || null,
        upstreamProvider: result?.upstreamProvider || null,
        rateLimitSource: getUpstreamRateLimitSource(result),
        cached: false,
      });
    }

    const ttlMs = getCacheTtlMsForResult(result);
    if (ttlMs > 0) {
      setCachedFeedback(cacheKey, result, ttlMs);
    }

    return res.json({
      suggestion: result.suggestion,
      source: result.source,
      warning: result.warning || null,
      fallback: Boolean(result.fallback),
      upstreamStatus: result.upstreamStatus || null,
      upstreamDetail: result.upstreamDetail || null,
      upstreamProvider: result.upstreamProvider || null,
      rateLimitSource: getUpstreamRateLimitSource(result),
      cached: false,
    });
  } catch (error) {
    console.error("[AI feedback] Route error:", error);
    return res.status(500).json({
      error: "Không thể tạo nhận xét AI lúc này.",
      detail: error?.message || String(error),
    });
  } finally {
    inFlightRequests.delete(cacheKey);
  }
});

router.post("/generate-cambridge-feedback", async (req, res) => {
  const {
    studentName = "",
    testType = "",
    classCode = "",
    responses = [],
  } = req.body || {};

  const normalizedResponses = normalizeCambridgeResponses(responses);
  if (!normalizedResponses.length) {
    return res.status(400).json({
      error: "Missing Cambridge open-ended responses.",
    });
  }

  const cacheKey = buildCacheKey(
    JSON.stringify({ studentName, testType, classCode }),
    JSON.stringify(normalizedResponses)
  );
  const cached = getCachedFeedback(cacheKey);
  if (cached && cached?.ok && cached?.suggestion) {
    return res.json({
      suggestion: cached.suggestion,
      source: cached.source,
      warning: cached.warning || null,
      fallback: Boolean(cached.fallback),
      upstreamStatus: cached.upstreamStatus || null,
      upstreamDetail: cached.upstreamDetail || null,
      upstreamProvider: cached.upstreamProvider || null,
      rateLimitSource: getUpstreamRateLimitSource(cached),
      cached: true,
    });
  } else if (cached) {
    feedbackCache.delete(cacheKey);
  }

  if (inFlightRequests.has(cacheKey)) {
    try {
      const sharedResult = await inFlightRequests.get(cacheKey);
      if (!sharedResult?.ok) {
        return res.status(sharedResult?.status || 503).json({
          error: sharedResult?.error || sharedResult?.message || "Claude is unavailable.",
          message: sharedResult?.message || sharedResult?.error || "Claude is unavailable.",
          detail: sharedResult?.detail || null,
          source: sharedResult?.source || "claude",
          fallback: false,
          upstreamStatus: sharedResult?.upstreamStatus || null,
          upstreamDetail: sharedResult?.upstreamDetail || null,
          upstreamProvider: sharedResult?.upstreamProvider || null,
          rateLimitSource: getUpstreamRateLimitSource(sharedResult),
          cached: false,
          shared: true,
        });
      }

      return res.json({
        suggestion: sharedResult.suggestion,
        source: sharedResult.source,
        warning: sharedResult.warning || null,
        fallback: Boolean(sharedResult.fallback),
        upstreamStatus: sharedResult.upstreamStatus || null,
        upstreamDetail: sharedResult.upstreamDetail || null,
        upstreamProvider: sharedResult.upstreamProvider || null,
        rateLimitSource: getUpstreamRateLimitSource(sharedResult),
        cached: false,
        shared: true,
      });
    } catch (error) {
      console.error("[AI feedback] Shared Cambridge request failed:", error);
    }
  }

  const requestPromise = generateCambridgeFeedback({
    studentName,
    testType,
    classCode,
    responses: normalizedResponses,
  });
  inFlightRequests.set(cacheKey, requestPromise);

  try {
    const result = await requestPromise;
    if (!result?.ok) {
      return res.status(result?.status || 503).json({
        error: result?.error || result?.message || "Claude is unavailable.",
        message: result?.message || result?.error || "Claude is unavailable.",
        detail: result?.detail || null,
        source: result?.source || "claude",
        fallback: false,
        upstreamStatus: result?.upstreamStatus || null,
        upstreamDetail: result?.upstreamDetail || null,
        upstreamProvider: result?.upstreamProvider || null,
        rateLimitSource: getUpstreamRateLimitSource(result),
        cached: false,
      });
    }

    const ttlMs = getCacheTtlMsForResult(result);
    if (ttlMs > 0) {
      setCachedFeedback(cacheKey, result, ttlMs);
    }

    return res.json({
      suggestion: result.suggestion,
      source: result.source,
      warning: result.warning || null,
      fallback: Boolean(result.fallback),
      upstreamStatus: result.upstreamStatus || null,
      upstreamDetail: result.upstreamDetail || null,
      upstreamProvider: result.upstreamProvider || null,
      rateLimitSource: getUpstreamRateLimitSource(result),
      cached: false,
    });
  } catch (error) {
    console.error("[AI feedback] Cambridge route error:", error);
    return res.status(500).json({
      error: "Could not generate Cambridge AI feedback right now.",
      detail: error?.message || String(error),
    });
  } finally {
    inFlightRequests.delete(cacheKey);
  }
});

router.get("/health/claude", async (req, res) => {
  const result = await checkClaudeHealth();

  return res.json({
    provider: "claude",
    model: getClaudeModel(),
    timestamp: new Date().toISOString(),
    ...result,
  });
});

module.exports = router;
