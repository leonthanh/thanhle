import React from "react";
import GameIcon, { badgeIconName } from "../ui/GameIcon";
import "./Rewards.css";

const RewardSummary = ({ reward, status }) => {
  if (status === "saving") {
    return <div className="reward-summary reward-summary--saving" role="status">Saving your XP…</div>;
  }
  if (status !== "done" || !reward) return null;

  const { gain, progress, leveledUp, newBadges = [] } = reward;
  const percent = progress.xpForNextLevel
    ? Math.min(100, Math.round((progress.xpIntoLevel / progress.xpForNextLevel) * 100))
    : 0;

  return (
    <section className="reward-summary" aria-label="Your reward" aria-live="polite">
      <div className="reward-summary__xp">+{gain.totalXp} XP</div>
      {gain.streakBonusXp > 0 && (
        <p className="reward-summary__note"><GameIcon name="flame" size={16} /> {progress.currentStreak}-day streak bonus +{gain.streakBonusXp} XP</p>
      )}
      {gain.dailyCapReached && (
        <p className="reward-summary__note">You reached today&apos;s XP limit. Come back tomorrow!</p>
      )}
      {leveledUp && (
        <p className="reward-summary__levelUp"><GameIcon name="sparkles" size={18} /> Level up! You are now level {progress.level}</p>
      )}
      <div className="reward-summary__level">
        <span>Level {progress.level}</span>
        <div className="reward-summary__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
          <span style={{ width: `${percent}%` }} />
        </div>
        <span>{progress.xpIntoLevel}/{progress.xpForNextLevel}</span>
      </div>
      <div className="reward-summary__streak"><GameIcon name="flame" size={18} /> {progress.currentStreak} day streak</div>
      {newBadges.length > 0 && (
        <ul className="reward-summary__badges">
          {newBadges.map((badge) => (
            <li key={badge.key} title={badge.description}>
              <GameIcon name={badgeIconName(badge.key)} size={18} /> New badge: {badge.title}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default RewardSummary;
