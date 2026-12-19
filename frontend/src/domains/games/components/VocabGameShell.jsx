import React, { useCallback, useMemo, useState } from "react";
import { DEFAULT_BAND, getBand } from "../vocabBands";
import { useGameReward } from "../rewards/useGameReward";
import RewardSummary from "../rewards/RewardSummary";
import Confetti from "./Confetti";
import VoiceTip from "./VoiceTip";
import GameIcon from "../ui/GameIcon";
import { canEarnXp, logMistakes } from "../rewards/progressApi";
import { mistakeKey } from "../vocabGameUtils";
import "./VocabGames.css";

const ALL_UNITS = "all";

// Khung dùng chung: chọn unit -> chơi -> tổng kết + XP. Game chỉ cần render phần chơi.
const VocabGameShell = ({ gameId, band = DEFAULT_BAND, label, units: customUnits, title, intro, roundSize, renderGame }) => {
  const { units: bandUnits, label: defaultLabel } = getBand(band);
  const bandLabel = label || defaultLabel;
  const units = customUnits || bandUnits; // game ngữ pháp truyền bộ câu riêng
  const [unitId, setUnitId] = useState(null);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState(null);
  const { reward, status, report, reset } = useGameReward(gameId);

  const words = useMemo(() => {
    if (unitId === null) return [];
    return unitId === ALL_UNITS
      ? units.flatMap((unit) => unit.words)
      : units.find((unit) => unit.id === unitId)?.words || [];
  }, [unitId, units]);

  const unitTitle = unitId === ALL_UNITS
    ? "All units"
    : units.find((unit) => unit.id === unitId)?.title || "";

  const handleFinish = useCallback(
    ({ correct, total, results = [] }) => {
      setResult({ correct, total });
      report({ correct, total });
      if (results.length && canEarnXp()) {
        // Lưu từ làm sai vào sổ lỗi sai; lỗi mạng không được ảnh hưởng ván chơi.
        Promise.resolve(logMistakes(results.map((item) => ({ key: mistakeKey(item.word, band), correct: item.correct }))))
          .catch(() => {});
      }
    },
    [report, band]
  );

  const start = (nextUnit) => {
    reset();
    setResult(null);
    setUnitId(nextUnit);
    setRound((value) => value + 1);
  };

  const playAgain = () => {
    reset();
    setResult(null);
    setRound((value) => value + 1);
  };

  if (unitId === null) {
    return (
      <section className="vocab-game" aria-label={title}>
        <h1 className="vocab-game__title">{title}</h1>
        <p className="vocab-game__intro">{intro} <small>({bandLabel})</small></p>
        <VoiceTip />
        <h2 className="vocab-game__subtitle">Choose a unit</h2>
        <div className="vocab-game__units">
          {units.map((unit) => (
            <button key={unit.id} type="button" className="vocab-game__unit" onClick={() => start(unit.id)}>
              <span className="vocab-game__unitIcon" aria-hidden="true"><GameIcon name={unit.icon} size={30} /></span>
              <b>Unit {unit.id}</b>
              <small>{unit.title}</small>
            </button>
          ))}
          <button type="button" className="vocab-game__unit vocab-game__unit--all" onClick={() => start(ALL_UNITS)}>
            <span className="vocab-game__unitIcon" aria-hidden="true"><GameIcon name="shuffle" size={30} /></span>
            <b>Mix</b>
            <small>All units</small>
          </button>
        </div>
      </section>
    );
  }

  if (result) {
    const percent = result.total ? Math.round((result.correct / result.total) * 100) : 0;
    const starCount = percent >= 90 ? 3 : percent >= 60 ? 2 : 1;
    return (
      <section className="vocab-game vocab-game--end" aria-label="Results">
        {percent >= 60 && <Confetti />}
        <div className="vocab-game__stars" role="img" aria-label={`${starCount} out of 3 stars`}>
          {[1, 2, 3].map((n) => (
            <GameIcon key={n} name="star" size={54} filled={n <= starCount} className={n <= starCount ? "is-on" : "is-off"} />
          ))}
        </div>
        <h2>{result.correct}/{result.total} correct</h2>
        <p>{unitTitle}</p>
        <RewardSummary reward={reward} status={status} />
        <div className="vocab-game__actions">
          <button type="button" className="vocab-game__primary" onClick={playAgain}><GameIcon name="replay" size={18} /> Play again</button>
          <button type="button" className="vocab-game__ghost" onClick={() => { reset(); setResult(null); setUnitId(null); }}>
            <GameIcon name="grid" size={18} /> Change unit
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="vocab-game" aria-label={title}>
      <div className="vocab-game__bar">
        <b>{title}</b>
        <span>{unitTitle}</span>
        <button type="button" className="vocab-game__link" onClick={() => setUnitId(null)}>Change unit</button>
      </div>
      {renderGame({ key: `${unitId}-${round}`, words, roundSize, onFinish: handleFinish })}
    </section>
  );
};

export default VocabGameShell;
