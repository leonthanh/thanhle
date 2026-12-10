const express = require("express");
const { z } = require("zod");
const { Op, fn, col, Transaction } = require("sequelize");

const sequelize = require("../db");
const User = require("../models/User");
const UserProgress = require("../models/UserProgress");
const XpEvent = require("../models/XpEvent");
const UserBadge = require("../models/UserBadge");
const { requireAuth } = require("../middlewares/auth");
const { validate } = require("../middlewares/validate");
const { asyncHandler } = require("../middlewares/asyncHandler");
const rules = require("../utils/progressRules");
const { syncTestXp } = require("../utils/testXpSync");

const router = express.Router();

const eventBodySchema = z.object({
  source: z.literal("game"),
  gameId: z.string().trim().min(1).max(80).regex(/^[a-z0-9-_]+$/i),
  correct: z.number().int().min(0).max(1000),
  total: z.number().int().min(1).max(1000),
});

const settingsBodySchema = z
  .object({
    classCode: z.string().trim().max(60).nullable().optional(),
    showOnLeaderboard: z.boolean().optional(),
  })
  .refine((v) => v.classCode !== undefined || v.showOnLeaderboard !== undefined, {
    message: "Nothing to update",
  });

const leaderboardQuerySchema = z.object({
  scope: z.enum(["class", "all"]).default("class"),
  period: z.enum(["week", "all"]).default("week"),
});

const serializeProgress = (progress, todayKey) => {
  const totalXp = progress?.totalXp || 0;
  const lp = rules.levelProgress(totalXp);
  return {
    totalXp,
    level: lp.level,
    xpIntoLevel: lp.xpIntoLevel,
    xpForNextLevel: lp.xpForNextLevel,
    currentStreak: progress ? rules.effectiveStreak(progress, todayKey) : 0,
    longestStreak: progress?.longestStreak || 0,
    gamesPlayed: progress?.gamesPlayed || 0,
    classCode: progress?.classCode || null,
    showOnLeaderboard: progress ? progress.showOnLeaderboard : true,
    activeToday: progress?.lastActiveDate === todayKey,
  };
};

// Ghi nhận một lượt chơi; server tự tính XP, không tin số từ client.
router.post(
  "/event",
  requireAuth,
  validate({ body: eventBodySchema }),
  asyncHandler(async (req, res) => {
    const { gameId, correct, total } = req.body;
    const userId = req.user.id;
    const todayKey = rules.toDateKey();

    const result = await sequelize.transaction(
      { isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED },
      async (transaction) => {
        await UserProgress.findOrCreate({ where: { userId }, defaults: { userId }, transaction });
        const progress = await UserProgress.findOne({
          where: { userId },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        const [timesPlayedToday, earnedToday] = await Promise.all([
          XpEvent.count({
            where: { userId, source: "game", refId: gameId, activityDate: todayKey },
            transaction,
          }),
          XpEvent.sum("xp", { where: { userId, activityDate: todayKey }, transaction }),
        ]);

        const game = rules.calcGameXp({
          correct,
          total,
          timesPlayedTodayForGame: timesPlayedToday,
        });
        const streak = rules.advanceStreak(progress, todayKey);

        const capLeft = Math.max(0, rules.DAILY_XP_CAP - (earnedToday || 0));
        const gameXp = Math.min(game.xp, capLeft);
        const bonusXp = streak.bonusXp;

        await XpEvent.create(
          {
            userId,
            source: "game",
            refId: gameId,
            xp: gameXp,
            correct: game.correct,
            total: game.total,
            activityDate: todayKey,
          },
          { transaction }
        );
        if (bonusXp > 0) {
          await XpEvent.create(
            { userId, source: "streak", refId: `streak-${streak.currentStreak}`, xp: bonusXp, activityDate: todayKey },
            { transaction }
          );
        }

        const previousLevel = rules.levelFromXp(progress.totalXp);
        progress.totalXp += gameXp + bonusXp;
        progress.level = rules.levelFromXp(progress.totalXp);
        progress.gamesPlayed += 1;
        progress.currentStreak = streak.currentStreak;
        progress.longestStreak = streak.longestStreak;
        progress.lastActiveDate = todayKey;
        await progress.save({ transaction });

        const owned = await UserBadge.findAll({ where: { userId }, attributes: ["badgeKey"], transaction });
        const newBadges = rules.newlyEarnedBadges(
          {
            gamesPlayed: progress.gamesPlayed,
            longestStreak: progress.longestStreak,
            totalXp: progress.totalXp,
            lastEventPerfect: game.perfect,
          },
          owned.map((b) => b.badgeKey)
        );
        if (newBadges.length) {
          await UserBadge.bulkCreate(
            newBadges.map((b) => ({ userId, badgeKey: b.key })),
            { transaction, ignoreDuplicates: true }
          );
        }

        return {
          gain: {
            gameXp,
            streakBonusXp: bonusXp,
            totalXp: gameXp + bonusXp,
            dailyCapReached: gameXp < game.xp,
            accuracy: game.accuracy,
            perfect: game.perfect,
          },
          leveledUp: progress.level > previousLevel,
          newBadges: newBadges.map(rules.publicBadge),
          progress: serializeProgress(progress, todayKey),
        };
      }
    );

    res.json(result);
  })
);

// Quét bài thi mới hoàn thành và cộng XP (idempotent). Frontend gọi khi mở trang/Navbar.
router.post(
  "/sync-tests",
  requireAuth,
  asyncHandler(async (req, res) => {
    if (req.user.role !== "student") {
      return res.json({ awarded: [], gainedXp: 0, streakBonusXp: 0, leveledUp: false, newBadges: [], progress: null });
    }
    const result = await syncTestXp(req.user.id);
    res.json({
      awarded: result.awarded,
      gainedXp: result.gainedXp,
      streakBonusXp: result.streakBonusXp,
      leveledUp: result.leveledUp,
      newBadges: result.newBadges.map(rules.publicBadge),
      progress: serializeProgress(result.progress, rules.toDateKey()),
    });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const todayKey = rules.toDateKey();
    const [progress, owned] = await Promise.all([
      UserProgress.findOne({ where: { userId } }),
      UserBadge.findAll({ where: { userId }, order: [["createdAt", "ASC"]] }),
    ]);
    const earnedKeys = new Set(owned.map((b) => b.badgeKey));
    res.json({
      progress: serializeProgress(progress, todayKey),
      badges: rules.BADGES.map((b) => ({ ...rules.publicBadge(b), earned: earnedKeys.has(b.key) })),
    });
  })
);

router.patch(
  "/me/settings",
  requireAuth,
  validate({ body: settingsBodySchema }),
  asyncHandler(async (req, res) => {
    const userId = req.user.id;
    await UserProgress.findOrCreate({ where: { userId }, defaults: { userId } });
    const updates = {};
    if (req.body.classCode !== undefined) {
      updates.classCode = req.body.classCode ? req.body.classCode.toUpperCase() : null;
    }
    if (req.body.showOnLeaderboard !== undefined) {
      updates.showOnLeaderboard = req.body.showOnLeaderboard;
    }
    await UserProgress.update(updates, { where: { userId } });
    const progress = await UserProgress.findOne({ where: { userId } });
    res.json({ progress: serializeProgress(progress, rules.toDateKey()) });
  })
);

// Bảng xếp hạng công khai tên trong lớp (hoặc toàn hệ thống), mặc định theo tuần.
router.get(
  "/leaderboard",
  requireAuth,
  validate({ query: leaderboardQuerySchema }),
  asyncHandler(async (req, res) => {
    const { scope, period } = req.query;
    const userId = req.user.id;
    const todayKey = rules.toDateKey();

    const me = await UserProgress.findOne({ where: { userId } });
    const classCode = me?.classCode || null;
    if (scope === "class" && !classCode) {
      return res.json({ scope, period, classCode: null, entries: [], me: null });
    }

    const progressWhere = { showOnLeaderboard: true };
    if (scope === "class") progressWhere.classCode = classCode;

    const members = await UserProgress.findAll({
      where: progressWhere,
      attributes: ["userId", "totalXp", "level", "currentStreak", "lastActiveDate"],
    });
    const memberIds = members.map((m) => m.userId);
    if (!memberIds.length) {
      return res.json({ scope, period, classCode, entries: [], me: null });
    }

    const users = await User.findAll({
      where: { id: { [Op.in]: memberIds }, role: "student" },
      attributes: ["id", "name", "avatarUrl"],
    });
    const userById = new Map(users.map((u) => [u.id, u]));

    let xpByUser = new Map(members.map((m) => [m.userId, m.totalXp]));
    if (period === "week") {
      const rows = await XpEvent.findAll({
        where: {
          userId: { [Op.in]: memberIds },
          activityDate: { [Op.gte]: rules.weekStartKey(todayKey) },
        },
        attributes: ["userId", [fn("SUM", col("xp")), "xp"]],
        group: ["userId"],
        raw: true,
      });
      xpByUser = new Map(rows.map((r) => [r.userId, Number(r.xp) || 0]));
    }

    const ranked = members
      .filter((m) => userById.has(m.userId) && (xpByUser.get(m.userId) || 0) > 0)
      .map((m) => ({
        userId: m.userId,
        name: userById.get(m.userId).name,
        avatarUrl: userById.get(m.userId).avatarUrl || null,
        level: rules.levelFromXp(m.totalXp),
        streak: rules.effectiveStreak(m, todayKey),
        xp: xpByUser.get(m.userId) || 0,
      }))
      .sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name))
      .map((row, index) => ({ ...row, rank: index + 1, isMe: row.userId === userId }));

    const entries = ranked.slice(0, 20).map(({ userId: _omit, ...rest }) => rest);
    const meRow = ranked.find((r) => r.isMe);
    res.json({
      scope,
      period,
      classCode,
      entries,
      me: meRow ? { rank: meRow.rank, xp: meRow.xp } : null,
    });
  })
);

module.exports = router;
