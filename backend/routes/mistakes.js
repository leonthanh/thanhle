const express = require("express");
const { z } = require("zod");
const { Op, Transaction } = require("sequelize");

const sequelize = require("../db");
const MistakeItem = require("../models/MistakeItem");
const { requireAuth } = require("../middlewares/auth");
const { validate } = require("../middlewares/validate");
const { asyncHandler } = require("../middlewares/asyncHandler");
const { toDateKey } = require("../utils/progressRules");
const { nextState, isDue } = require("../utils/leitner");

const router = express.Router();

const KEY_PATTERN = /^[a-z0-9]+:[a-z0-9 _'-]+$/i;

const batchSchema = z.object({
  items: z
    .array(z.object({ key: z.string().trim().min(3).max(120).regex(KEY_PATTERN), correct: z.boolean() }))
    .min(1)
    .max(50),
});

const dueQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
  prefix: z.string().regex(/^[a-z0-9]{1,20}$/i).optional(), // lọc theo nhóm, vd ix35 / ix45
});

const summarize = (rows, todayKey) => ({
  total: rows.filter((r) => !r.mastered).length,
  due: rows.filter((r) => isDue(r, todayKey)).length,
  mastered: rows.filter((r) => r.mastered).length,
});

// Ghi kết quả một ván: sai -> vào/quay lại hộp 0; đúng với mục đã có -> lên hộp. Đúng mà chưa từng sai -> bỏ qua.
router.post(
  "/batch",
  requireAuth,
  validate({ body: batchSchema }),
  asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const todayKey = toDateKey();
    // Gộp trùng key: nếu có một lần sai trong ván thì tính là sai.
    const merged = new Map();
    req.body.items.forEach(({ key, correct }) => {
      merged.set(key, (merged.get(key) ?? true) && correct);
    });

    await sequelize.transaction(
      { isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED },
      async (transaction) => {
        const existing = await MistakeItem.findAll({
          where: { userId, itemKey: { [Op.in]: [...merged.keys()] } },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        const byKey = new Map(existing.map((row) => [row.itemKey, row]));

        for (const [key, correct] of merged) {
          const row = byKey.get(key);
          const state = nextState(row, correct, todayKey);
          if (!state) continue;
          if (row) await row.update(state, { transaction });
          else await MistakeItem.create({ userId, itemKey: key, ...state }, { transaction });
        }
      }
    );

    const rows = await MistakeItem.findAll({ where: { userId } });
    res.json(summarize(rows, todayKey));
  })
);

router.get(
  "/summary",
  requireAuth,
  asyncHandler(async (req, res) => {
    const rows = await MistakeItem.findAll({ where: { userId: req.user.id } });
    res.json(summarize(rows, toDateKey()));
  })
);

// Các mục đến hạn ôn (cũ nhất trước).
router.get(
  "/due",
  requireAuth,
  validate({ query: dueQuerySchema }),
  asyncHandler(async (req, res) => {
    const todayKey = toDateKey();
    const where = {
      userId: req.user.id,
      mastered: false,
      nextReviewDate: { [Op.lte]: todayKey },
    };
    if (req.query.prefix) where.itemKey = { [Op.like]: `${req.query.prefix}:%` };
    const rows = await MistakeItem.findAll({
      where,
      order: [["nextReviewDate", "ASC"], ["wrongCount", "DESC"]],
      limit: req.query.limit,
    });
    res.json({
      items: rows.map((r) => ({ key: r.itemKey, box: r.box, wrongCount: r.wrongCount })),
    });
  })
);

module.exports = router;
