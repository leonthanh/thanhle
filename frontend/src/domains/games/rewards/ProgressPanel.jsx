import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  canEarnXp,
  fetchLeaderboard,
  fetchMistakeSummary,
  fetchMyProgress,
  updateProgressSettings,
} from "./progressApi";
import GameIcon, { badgeIconName } from "../ui/GameIcon";
import "./Rewards.css";

// Các band có sổ lỗi sai riêng (id trùng tiền tố khóa trong vocabBands.js).
const NOTEBOOK_BANDS = [
  { id: "ms1", label: "Mindset 1", name: "Mindset for IX 1" },
  { id: "ms2", label: "Mindset 2", name: "Mindset for IX 2" },
  { id: "ms3", label: "Mindset 3", name: "Mindset for IX 3" },
  { id: "ix35", label: "3.5-4.5", name: "Band 3.5-4.5" },
  { id: "ix45", label: "4-5", name: "Band 4-5" },
  { id: "ix56", label: "5-6.5", name: "Band 5-6.5" },
  { id: "ix67", label: "6.5-7.5", name: "Band 6.5-7.5" },
  { id: "gwb1", label: "Gateway", name: "Gateway B1+" },
  { id: "pr1", label: "Prepare 1", name: "Prepare 1" },
  { id: "pr2", label: "Prepare 2", name: "Prepare 2" },
  { id: "pr3", label: "Prepare 3", name: "Prepare 3" },
  { id: "pr4", label: "Prepare 4", name: "Prepare 4" },
  { id: "pr5", label: "Prepare 5", name: "Prepare 5" },
  { id: "ost", label: "Starters", name: "Orange Starters" },
  { id: "omv", label: "Movers", name: "Orange Movers" },
  { id: "ofl", label: "Flyers", name: "Orange Flyers" },
  { id: "oke", label: "KET", name: "Orange KET" },
  { id: "ope", label: "PET", name: "Orange PET" },
];

const RING_RADIUS = 52;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
const AVATAR_COLORS = ["#6366f1", "#ec4899", "#14b8a6", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5e9", "#22c55e"];

const avatarColor = (name = "") =>
  AVATAR_COLORS[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % AVATAR_COLORS.length];

const initialOf = (name = "?") => (name.trim()[0] || "?").toUpperCase();

const streakMessage = (progress) => {
  if (progress.activeToday) return "You're on fire! Come back tomorrow to keep it going.";
  if (progress.currentStreak > 0) return "Play today to keep your streak alive!";
  return "Play a game today to start your streak!";
};

const Avatar = ({ name, size = 36 }) => (
  <span
    className="pp-avatar"
    style={{ width: size, height: size, background: avatarColor(name), fontSize: size * 0.45 }}
    aria-hidden="true"
  >
    {initialOf(name)}
  </span>
);

const ProgressPanel = () => {
  const [data, setData] = useState(null);
  const [board, setBoard] = useState(null);
  const [notebook, setNotebook] = useState(null);
  const [scope, setScope] = useState("class");
  const [period, setPeriod] = useState("week");
  const [classInput, setClassInput] = useState("");
  const [error, setError] = useState("");

  const loadMe = useCallback(async () => {
    const me = await fetchMyProgress();
    setData(me);
    setClassInput(me.progress.classCode || "");
    return me;
  }, []);

  useEffect(() => {
    if (!canEarnXp()) return undefined;
    let active = true;
    loadMe().catch(() => active && setError("Could not load your progress."));
    // Sổ lỗi sai chỉ là phần thêm; lỗi thì ẩn mục này.
    // Gọi bên trong then() để cả lỗi đồng bộ cũng rơi vào catch, không làm sập trang.
    Promise.resolve()
      .then(() => fetchMistakeSummary())
      .then((summary) => active && summary && setNotebook(summary))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [loadMe]);

  useEffect(() => {
    if (!data) return undefined;
    let active = true;
    fetchLeaderboard({ scope, period })
      .then((result) => active && setBoard(result))
      .catch(() => active && setBoard(null));
    return () => {
      active = false;
    };
  }, [data, scope, period]);

  if (!canEarnXp()) return null;
  if (error) return <p className="pp-error" role="alert">{error}</p>;
  if (!data) return null;

  const { progress, badges } = data;
  const percent = Math.min(100, Math.round((progress.xpIntoLevel / progress.xpForNextLevel) * 100));
  const xpToNext = Math.max(0, progress.xpForNextLevel - progress.xpIntoLevel);
  const ringOffset = RING_LENGTH * (1 - percent / 100);
  const earnedCount = badges.filter((badge) => badge.earned).length;
  const entries = board?.entries || [];
  const podium = [entries[1], entries[0], entries[2]].filter(Boolean); // 2 - 1 - 3
  const rest = entries.slice(3);

  const saveClass = async (event) => {
    event.preventDefault();
    try {
      await updateProgressSettings({ classCode: classInput.trim() || null });
      await loadMe();
    } catch {
      setError("Could not save your class code.");
    }
  };

  const toggleVisibility = async () => {
    try {
      await updateProgressSettings({ showOnLeaderboard: !progress.showOnLeaderboard });
      await loadMe();
    } catch {
      setError("Could not update your leaderboard setting.");
    }
  };

  return (
    <section className="pp" aria-label="My progress">
      {/* ===== Thẻ của tôi ===== */}
      <div className="pp-me">
        <div className="pp-me__main">
          <div
            className="pp-ring"
            role="img"
            aria-label={`Level ${progress.level}, ${percent} percent to the next level`}
          >
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle className="pp-ring__track" cx="60" cy="60" r={RING_RADIUS} />
              <circle
                className="pp-ring__bar"
                cx="60"
                cy="60"
                r={RING_RADIUS}
                style={{ "--c": RING_LENGTH, "--o": ringOffset, strokeDasharray: RING_LENGTH, strokeDashoffset: ringOffset }}
              />
            </svg>
            <div className="pp-ring__label">
              <small>LEVEL</small>
              <b>{progress.level}</b>
            </div>
          </div>

          <div className="pp-me__body">
            <div className="pp-me__stats">
              <div className="pp-chip">
                <span className={`pp-flame${progress.currentStreak > 0 ? " is-lit" : ""}`} aria-hidden="true"><GameIcon name="flame" size={20} /></span>
                <b>{progress.currentStreak}</b>
                <small>day streak</small>
              </div>
              <div className="pp-chip">
                <span className="pp-chip__star" aria-hidden="true"><GameIcon name="star" size={20} filled /></span>
                <b>{progress.totalXp}</b>
                <small>total XP</small>
              </div>
              <div className="pp-chip">
                <span aria-hidden="true"><GameIcon name="gamepad" size={20} /></span>
                <b>{progress.gamesPlayed}</b>
                <small>games</small>
              </div>
            </div>

            <p className="pp-me__message">{streakMessage(progress)}</p>

            <div className="pp-xp">
              <div className="pp-xp__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                <span style={{ width: `${percent}%` }} />
              </div>
              <small>{xpToNext} XP to reach Level {progress.level + 1}</small>
            </div>
          </div>
        </div>

        {notebook && (
          <div className={`pp-notebook${notebook.due > 0 ? " has-due" : ""}`}>
            <span className="pp-notebook__icon" aria-hidden="true"><GameIcon name="notebook" size={22} /></span>
            <div className="pp-notebook__text">
              <b>
                {notebook.due > 0
                  ? `${notebook.due} ${notebook.due === 1 ? "word" : "words"} ready to review!`
                  : "Your notebook is up to date"}
              </b>
              <small>{notebook.total} learning · {notebook.mastered} mastered</small>
            </div>
            <div className="pp-notebook__links" role="group" aria-label="Review by band">
              {NOTEBOOK_BANDS.map(({ id, label, name }) => (
                <Link key={id} to={`/games/${id}-mistake-review`} className="pp-notebook__link" aria-label={`Review ${name}`} title={`Review ${name}`}>
                  <span>{label}</span>
                  <GameIcon name="arrow-right" size={12} strokeWidth={2.8} />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="pp-badges">
          <div className="pp-badges__head">
            <b>Badges</b>
            <span>{earnedCount}/{badges.length} collected</span>
          </div>
          <ul aria-label="Badges">
            {badges.map((badge, index) => (
              <li
                key={badge.key}
                className={badge.earned ? "is-earned" : ""}
                style={{ animationDelay: `${index * 35}ms` }}
                title={`${badge.title}: ${badge.description}`}
              >
                <span className="pp-badges__icon" aria-hidden="true"><GameIcon name={badge.earned ? badgeIconName(badge.key) : "lock"} size={20} /></span>
                <span className="pp-sr-only">{badge.title}. {badge.earned ? "Earned" : `Locked. ${badge.description}`}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ===== Bảng xếp hạng ===== */}
      <div className="pp-board">
        <div className="pp-board__head">
          <h2><GameIcon name="trophy" size={22} /> Leaderboard</h2>
          {board?.me && <span className="pp-board__me">You: #{board.me.rank} · {board.me.xp} XP</span>}
        </div>

        <div className="pp-tabs" role="group" aria-label="Leaderboard filters">
          <button type="button" className={scope === "class" ? "is-active" : ""} aria-pressed={scope === "class"} onClick={() => setScope("class")}>My class</button>
          <button type="button" className={scope === "all" ? "is-active" : ""} aria-pressed={scope === "all"} onClick={() => setScope("all")}>Everyone</button>
          <span className="pp-tabs__sep" aria-hidden="true" />
          <button type="button" className={period === "week" ? "is-active" : ""} aria-pressed={period === "week"} onClick={() => setPeriod("week")}>This week</button>
          <button type="button" className={period === "all" ? "is-active" : ""} aria-pressed={period === "all"} onClick={() => setPeriod("all")}>All time</button>
        </div>

        {scope === "class" && !progress.classCode ? (
          <form className="pp-join" onSubmit={saveClass}>
            <label htmlFor="progress-class-code">
              <GameIcon name="school" size={22} />
              <span>Enter your class code to see your classmates</span>
            </label>
            <div>
              <input id="progress-class-code" value={classInput} maxLength={60} onChange={(e) => setClassInput(e.target.value)} placeholder="e.g. IX35-A" />
              <button type="submit" disabled={!classInput.trim()}>Join class</button>
            </div>
          </form>
        ) : entries.length ? (
          <>
            <ol className="pp-podium" aria-label="Top three">
              {podium.map((entry) => (
                <li key={`${entry.rank}-${entry.name}`} className={`pp-podium__item pp-podium__item--${entry.rank}${entry.isMe ? " is-me" : ""}`}>
                  <span className="pp-podium__medal" aria-hidden="true"><GameIcon name="medal" size={entry.rank === 1 ? 26 : 22} strokeWidth={2.2} /></span>
                  <Avatar name={entry.name} size={entry.rank === 1 ? 44 : 36} />
                  <b className="pp-podium__name">{entry.name}{entry.isMe ? " (you)" : ""}</b>
                  <span className="pp-podium__xp">{entry.xp} XP</span>
                  <span className="pp-podium__step">#{entry.rank}</span>
                </li>
              ))}
            </ol>
            {rest.length > 0 && (
              <ol className="pp-list" start={4}>
                {rest.map((entry, index) => (
                  <li key={`${entry.rank}-${entry.name}`} className={entry.isMe ? "is-me" : ""} style={{ animationDelay: `${index * 50}ms` }}>
                    <span className="pp-list__rank">{entry.rank}</span>
                    <Avatar name={entry.name} size={28} />
                    <span className="pp-list__name">{entry.name}{entry.isMe ? " (you)" : ""}</span>
                    <small>Lv {entry.level}</small>
                    <b>{entry.xp} XP</b>
                  </li>
                ))}
              </ol>
            )}
          </>
        ) : (
          <div className="pp-empty">
            <span aria-hidden="true"><GameIcon name="rocket" size={30} /></span>
            <p>Nobody has earned XP here yet. Play a game and take the first place!</p>
          </div>
        )}

        <div className="pp-board__footer">
          {progress.classCode && (
            <form onSubmit={saveClass}>
              <label htmlFor="progress-class-code-edit">Class</label>
              <input id="progress-class-code-edit" value={classInput} maxLength={60} onChange={(e) => setClassInput(e.target.value)} />
              <button type="submit">Save</button>
            </form>
          )}
          <label className="pp-toggle">
            <input type="checkbox" checked={progress.showOnLeaderboard} onChange={toggleVisibility} />
            Show my name on the leaderboard
          </label>
        </div>
      </div>
    </section>
  );
};

export default ProgressPanel;
