// Đồng bộ XP cho bài thi: quét bài nộp đã hoàn thành của học sinh (Reading, Listening,
// Writing, Cambridge, Gateway, General, Exam Levels/Prepare) và cộng XP đúng một lần mỗi bài.
// Không phải sửa từng route nộp bài; mọi lần gọi đều idempotent nhờ XpEvent(refId).

const { Op, Transaction } = require("sequelize");
const sequelize = require("../db");
const rules = require("./progressRules");

const SYNC_WINDOW_DAYS = 3; // chỉ xét bài mới, tránh cộng hồi tố bài cũ
const MAX_PER_SOURCE = 30;

// Cấu hình từng loại bài nộp. graded=false: không có điểm tự động (Writing).
const SOURCES = [
  { key: "reading", model: "ReadingSubmission", correct: "correct", total: "total" },
  { key: "listening", model: "ListeningSubmission", correct: "correct", total: "total" },
  { key: "cambridge", model: "CambridgeSubmission", correct: "score", total: "totalQuestions" },
  { key: "gateway", model: "GatewaySubmission", correct: "score", total: "totalQuestions" },
  { key: "general", model: "GeneralSubmission", correct: "score", total: "totalQuestions" },
  { key: "prepare", model: "ExamLevelSubmission", correct: "score", total: "totalQuestions" },
  { key: "writing", model: "Submission", graded: false },
];

const timestampField = (model) =>
  (model.rawAttributes.updatedAt && "updatedAt") ||
  (model.rawAttributes.createdAt && "createdAt") ||
  null;

const dateOf = (row, tsField) => row.get?.(tsField) || row[tsField] || new Date();

const loadCandidates = async (models, userId, since) => {
  const found = [];
  for (const source of SOURCES) {
    const model = models[source.model];
    if (!model || !model.rawAttributes.userId) continue;

    const where = { userId };
    const tsField = source.graded === false ? "submittedAt" : timestampField(model);
    if (source.graded === false) {
      where.isDraft = false;
      where.submittedAt = { [Op.gte]: since };
    } else {
      if (model.rawAttributes.finished) where.finished = { [Op.ne]: false };
      if (tsField) where[tsField] = { [Op.gte]: since };
    }

    const rows = await model.findAll({ where, limit: MAX_PER_SOURCE, order: [["id", "DESC"]] });
    rows.forEach((row) => {
      const graded = source.graded !== false;
      found.push({
        refId: `${source.key}:${row.id}`,
        key: source.key,
        graded,
        correct: graded ? Number(row[source.correct]) || 0 : 0,
        total: graded ? Number(row[source.total]) || 0 : 0,
        at: dateOf(row, tsField || "createdAt"),
      });
    });
  }
  return found;
};

const syncTestXp = async (userId, { now = new Date() } = {}) => {
  const { UserProgress, XpEvent, UserBadge } = require("../models");
  const models = require("../models");
  const since = new Date(now.getTime() - SYNC_WINDOW_DAYS * 86400000);
  const todayKey = rules.toDateKey(now);

  const candidates = await loadCandidates(models, userId, since);

  return sequelize.transaction(
    { isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED },
    async (transaction) => {
      await UserProgress.findOrCreate({ where: { userId }, defaults: { userId }, transaction });
      const progress = await UserProgress.findOne({
        where: { userId },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      const known = new Set(
        (
          await XpEvent.findAll({
            where: { userId, source: "test", refId: { [Op.in]: candidates.map((c) => c.refId) } },
            attributes: ["refId"],
            transaction,
          })
        ).map((e) => e.refId)
      );

      const fresh = candidates.filter((c) => !known.has(c.refId));
      const awarded = [];
      let gained = 0;
      let streakBonus = 0;
      let lastPerfect = false;

      for (const item of fresh) {
        const calc = rules.calcTestXp(item);
        const activityDate = rules.toDateKey(new Date(item.at));
        await XpEvent.create(
          {
            userId,
            source: "test",
            refId: item.refId,
            xp: calc.xp,
            correct: item.graded ? item.correct : null,
            total: item.graded ? item.total : null,
            activityDate,
          },
          { transaction }
        );
        gained += calc.xp;
        lastPerfect = lastPerfect || calc.perfect;
        awarded.push({ type: item.key, xp: calc.xp });

        // Chỉ bài làm hôm nay mới tính vào streak.
        if (activityDate === todayKey) {
          const streak = rules.advanceStreak(progress, todayKey);
          if (streak.changed) {
            progress.currentStreak = streak.currentStreak;
            progress.longestStreak = streak.longestStreak;
            progress.lastActiveDate = todayKey;
            if (streak.bonusXp > 0) {
              await XpEvent.create(
                { userId, source: "streak", refId: `streak-${streak.currentStreak}`, xp: streak.bonusXp, activityDate: todayKey },
                { transaction }
              );
              streakBonus += streak.bonusXp;
            }
          }
        }
      }

      if (!awarded.length) {
        return { awarded, gainedXp: 0, streakBonusXp: 0, leveledUp: false, newBadges: [], progress };
      }

      const previousLevel = rules.levelFromXp(progress.totalXp);
      progress.totalXp += gained + streakBonus;
      progress.level = rules.levelFromXp(progress.totalXp);
      await progress.save({ transaction });

      const [owned, testsCompleted] = await Promise.all([
        UserBadge.findAll({ where: { userId }, attributes: ["badgeKey"], transaction }),
        XpEvent.count({ where: { userId, source: "test" }, transaction }),
      ]);
      const newBadges = rules.newlyEarnedBadges(
        {
          gamesPlayed: progress.gamesPlayed,
          longestStreak: progress.longestStreak,
          totalXp: progress.totalXp,
          testsCompleted,
          lastEventPerfect: lastPerfect,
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
        awarded,
        gainedXp: gained,
        streakBonusXp: streakBonus,
        leveledUp: progress.level > previousLevel,
        newBadges,
        progress,
      };
    }
  );
};

module.exports = { syncTestXp, SOURCES, SYNC_WINDOW_DAYS };
