import React, { useEffect, useMemo, useRef, useState } from "react";
import { CHRISTMAS_ROUNDS } from "../christmasISpyData";
import { createChristmasAudio } from "../christmasAudio";
import { buildSpots, countFound, findSpot } from "../christmasISpyUtils";
import { useGameReward } from "../rewards/useGameReward";
import RewardSummary from "../rewards/RewardSummary";
import GameIcon from "../ui/GameIcon";
import { speakWord } from "../vocabGameUtils";
import Confetti from "./Confetti";
import "./VocabGames.css"; // pháo giấy (Confetti)
import "./ChristmasISpy.css";

const FINGER_PAD_PX = 12;
const NEXT_ROUND_DELAY_MS = 6000;
// Số "ngẫu nhiên" cố định theo chỉ số: bông tuyết rải tự nhiên mà render vẫn ổn định.
const scatter = (index, salt) => {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
};
const FLAKES = Array.from({ length: 70 }, (_, i) => {
  const duration = 6 + scatter(i, 3) * 7;
  return {
    left: `${(scatter(i, 1) * 100).toFixed(2)}%`,
    size: `${(4 + scatter(i, 2) * 7).toFixed(1)}px`,
    duration: `${duration.toFixed(2)}s`,
    delay: `${(-scatter(i, 4) * duration).toFixed(2)}s`,
  };
});

const prefersReducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

const ChristmasISpy = () => {
  const [roundIndex, setRoundIndex] = useState(0);
  const [found, setFound] = useState(() => new Set());
  const [hints, setHints] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  // Máy tắt hiệu ứng động thì mặc định không rơi tuyết, nhưng vẫn bật được bằng nút.
  const [snowOn, setSnowOn] = useState(() => !prefersReducedMotion());
  const audioRef = useRef(null);
  const { reward, status, report, reset } = useGameReward("christmas-i-spy");

  const round = CHRISTMAS_ROUNDS[roundIndex];
  const spots = useMemo(() => buildSpots(round), [round]);
  const complete = found.size === spots.length;
  const lastRound = roundIndex === CHRISTMAS_ROUNDS.length - 1;

  const audio = () => {
    if (!audioRef.current) audioRef.current = createChristmasAudio();
    return audioRef.current;
  };

  useEffect(() => () => {
    audioRef.current?.close();
    audioRef.current = null;
    window.speechSynthesis?.cancel();
  }, []);

  const goToRound = (index) => {
    reset();
    setFound(new Set());
    setHints(0);
    setRoundIndex(index);
  };
  const goToRoundRef = useRef(goToRound);
  goToRoundRef.current = goToRound;

  // Tự chuyển vòng sau khi hoàn thành (giữ cách chơi của bản gốc).
  useEffect(() => {
    if (!complete || lastRound) return undefined;
    const timer = window.setTimeout(() => goToRoundRef.current(roundIndex + 1), NEXT_ROUND_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [complete, lastRound, roundIndex]);

  // Trình duyệt chỉ cho phát nhạc sau khi người dùng chạm vào trang.
  const wake = () => {
    if (soundOn) audio().startMusic();
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    if (next) audio().startMusic();
    else {
      audio().stopMusic();
      window.speechSynthesis?.cancel();
    }
  };

  const beep = (...args) => {
    if (soundOn) audio().tone(...args);
  };

  const reveal = (spot, { hinted = false } = {}) => {
    const next = new Set(found).add(spot.id);
    const item = round.items[spot.itemIndex];
    const count = countFound(spots, next, spot.itemIndex);
    setFound(next);
    if (hinted) setHints((value) => value + 1);
    beep(1050 + count * 50);
    beep(1580 + count * 70, 0.07);
    if (count === item.spots.length) {
      [784, 988, 1175, 1568].forEach((hz, i) => beep(hz, 0.3 + i * 0.1, 0.6, 0.15));
      if (soundOn) speakWord(item.name);
    }
    if (next.size === spots.length) {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((hz, i) => beep(hz, 1 + i * 0.16, 0.7, 0.2));
      const total = spots.length;
      report({ correct: Math.max(0, total - hints - (hinted ? 1 : 0)), total });
    }
  };

  const handlePictureClick = (event) => {
    if (complete) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((event.clientX - rect.left) / rect.width) * round.width;
    const y = ((event.clientY - rect.top) / rect.height) * round.height;
    const spot = findSpot(spots, x, y, { pad: (FINGER_PAD_PX * round.width) / rect.width, found });
    if (!spot) beep(220, 0, 0.18, 0.12);
    else if (found.has(spot.id)) beep(440, 0, 0.12, 0.08);
    else reveal(spot);
  };

  // Bấm vào tên trong danh sách = gợi ý một vật chưa tìm thấy.
  const handleHint = (itemIndex) => {
    const spot = spots.find((s) => s.itemIndex === itemIndex && !found.has(s.id));
    if (spot) reveal(spot, { hinted: true });
    else if (soundOn) speakWord(round.items[itemIndex].name);
  };

  return (
    <section className="xmas" aria-label="Christmas I-Spy Count game" onPointerDown={wake}>
      {snowOn && (
        <div className="xmas__snow" data-testid="xmas-snow" aria-hidden="true">
          {FLAKES.map((flake, i) => (
            <span key={i} className="xmas__flake" style={{ left: flake.left, animationDuration: flake.duration, animationDelay: flake.delay }}>
              <i style={{ width: flake.size, height: flake.size }} />
            </span>
          ))}
        </div>
      )}

      <header className="xmas__header">
        <div>
          <span className="xmas__eyebrow">ORANGE · STARTERS · Round {roundIndex + 1}/{CHRISTMAS_ROUNDS.length}</span>
          <h1>{round.title}</h1>
          <p>Tap the picture to find them. Count and say the words!</p>
        </div>
        <div className="xmas__controls">
          <button type="button" className="xmas__button" aria-pressed={soundOn} onPointerDown={(e) => e.stopPropagation()} onClick={toggleSound}>
            <GameIcon name={soundOn ? "sound" : "sound-off"} size={18} /> {soundOn ? "Sound on" : "Sound off"}
          </button>
          <button type="button" className="xmas__button" aria-pressed={snowOn} onClick={() => setSnowOn((value) => !value)}>
            <GameIcon name="snowflake" size={18} /> {snowOn ? "Snow on" : "Snow off"}
          </button>
          <button type="button" className="xmas__button xmas__button--next" onClick={() => goToRound((roundIndex + 1) % CHRISTMAS_ROUNDS.length)}>
            Next round <GameIcon name="arrow-right" size={18} />
          </button>
        </div>
      </header>

      <div className="xmas__board" style={{ "--ratio": round.width / round.height }}>
        <div className="xmas__stage">
          {/* Vùng tranh dùng chuột/chạm; người dùng bàn phím dùng danh sách bên cạnh. */}
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
          <div className="xmas__picture" data-testid="xmas-picture" style={{ aspectRatio: `${round.width} / ${round.height}` }} onClick={handlePictureClick}>
            <img src={round.image} alt={`Christmas scene for round ${roundIndex + 1}`} draggable={false} />
            <svg viewBox={`0 0 ${round.width} ${round.height}`} preserveAspectRatio="none" aria-hidden="true">
              {spots.filter((spot) => found.has(spot.id)).map((spot) => (
                <g key={spot.id} className="xmas__mark">
                  <circle className="xmas__ring xmas__ring--back" cx={spot.p[0]} cy={spot.p[1]} r={spot.r} />
                  <circle className="xmas__ring" cx={spot.p[0]} cy={spot.p[1]} r={spot.r} />
                </g>
              ))}
            </svg>
          </div>
          {round.credit && <p className="xmas__credit">Picture: {round.credit}</p>}
        </div>

        <ul className={`xmas__list${round.items.length > 9 ? " xmas__list--many" : ""}`} aria-label="Things to find">
          {round.items.map((item, itemIndex) => {
            const count = countFound(spots, found, itemIndex);
            const done = count === item.spots.length;
            return (
              <li key={item.name}>
                <button type="button" className={`xmas__item${done ? " is-done" : ""}`} onClick={() => handleHint(itemIndex)} aria-label={`${item.name}: ${count} found${done ? ", complete" : ""}`}>
                  <img src={item.icon} alt="" />
                  <span>{item.name}</span>
                  {done && <GameIcon name="check" size={18} strokeWidth={3} />}
                  <b key={count}>{count}</b>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {complete && (
        <div className="xmas__overlay">
          <Confetti />
          <section className="xmas__dialog" role="dialog" aria-modal="true" aria-labelledby="xmas-done-title">
            <span className="xmas__trophy" aria-hidden="true"><GameIcon name="trophy" size={48} /></span>
            <h2 id="xmas-done-title">{lastRound ? "You found everything!" : "Great counting!"}</h2>
            <p>{spots.length} things found{hints ? `, ${hints} with a hint` : ""}.</p>
            <RewardSummary reward={reward} status={status} />
            <button type="button" className="xmas__button xmas__button--next" onClick={() => goToRound(lastRound ? 0 : roundIndex + 1)}>
              <GameIcon name={lastRound ? "replay" : "arrow-right"} size={18} /> {lastRound ? "Play again" : "Next round"}
            </button>
          </section>
        </div>
      )}
    </section>
  );
};

export default ChristmasISpy;
