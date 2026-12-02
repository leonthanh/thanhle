import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiPath, authFetch, getStoredUser } from "../utils/api";
import GameIcon from "./GameIcon";
import "./XpChip.css";

const readJson = async (response) => {
  if (!response?.ok) throw new Error("request failed");
  return response.json();
};

// Chip nhỏ trên Navbar: level, XP, streak (icon line). Mở trang sẽ đồng bộ XP bài thi mới hoàn thành.
const XpChip = () => {
  const [progress, setProgress] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (getStoredUser?.()?.role !== "student") return undefined;
    let active = true;

    const load = async () => {
      try {
        const synced = await authFetch(apiPath("progress/sync-tests"), { method: "POST" }).then(readJson);
        if (!active) return;
        if (synced.gainedXp > 0) {
          const bonus = synced.streakBonusXp ? ` (+${synced.streakBonusXp} streak)` : "";
          setToast(`+${synced.gainedXp + (synced.streakBonusXp || 0)} XP from your test${bonus}`);
          window.setTimeout(() => active && setToast(null), 6000);
        }
        if (synced.progress) {
          setProgress(synced.progress);
          return;
        }
        const me = await authFetch(apiPath("progress/me")).then(readJson);
        if (active) setProgress(me.progress);
      } catch {
        // Chip chỉ là phần thêm; lỗi mạng không được ảnh hưởng điều hướng.
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  if (!progress) return null;

  return (
    <Link
      to="/games"
      className="xpChip"
      title={`Level ${progress.level} · ${progress.totalXp} XP · ${progress.currentStreak}-day streak`}
      aria-label={`Level ${progress.level}, ${progress.totalXp} XP, ${progress.currentStreak} day streak. Open Games`}
    >
      <span className="xpChip__level">
        <GameIcon name="trophy" size={14} strokeWidth={2.2} />
        Lv {progress.level}
      </span>
      <span className="xpChip__xp">
        <GameIcon name="star" size={15} />
        {progress.totalXp} XP
      </span>
      <span className={`xpChip__streak${progress.activeToday ? " is-active" : ""}`}>
        <GameIcon name="flame" size={15} />
        {progress.currentStreak}
      </span>
      {toast && <span className="xpChip__toast" role="status">{toast}</span>}
    </Link>
  );
};

export default XpChip;
