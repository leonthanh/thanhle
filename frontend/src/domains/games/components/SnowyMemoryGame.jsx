import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createChristmasAudio } from "../christmasAudio";
import { SNOWY_IMAGES, SNOWY_ROUNDS, SNOWY_TEAMS } from "../snowyMemoryData";
import { bestGrid, buildDeck, matchMessage, winnerMessage } from "../snowyMemoryUtils";
import { useGameReward } from "../rewards/useGameReward";
import RewardSummary from "../rewards/RewardSummary";
import GameIcon from "../ui/GameIcon";
import { speakWord } from "../vocabGameUtils";
import Confetti from "./Confetti";
import SnowOverlay from "./SnowOverlay";
import "./VocabGames.css"; // pháo giấy (Confetti)
import "./SnowyMemoryGame.css";

const MISS_DELAY_MS = 1500;
const DEFAULT_BOARD = { width: 900, height: 500 };
const CHROME_HEIGHT_PX = 400; // phần khung phía trên bàn chơi (tiêu đề, nút, điểm)

const prefersReducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

const SnowyMemoryGame = () => {
  const [roundIndex, setRoundIndex] = useState(0);
  const [deck, setDeck] = useState(() => buildDeck(SNOWY_ROUNDS[0].words));
  const [up, setUp] = useState(() => new Set()); // id thẻ đang lật
  const [done, setDone] = useState(() => new Set()); // từ đã ghép đúng
  const [turn, setTurn] = useState(0);
  const [scores, setScores] = useState([0, 0]);
  const [message, setMessage] = useState("Find two pictures that are the same!");
  const [musicOn, setMusicOn] = useState(true);
  const [snowOn, setSnowOn] = useState(() => !prefersReducedMotion());
  const [grid, setGrid] = useState({ cols: 4, size: 120 });
  const boardRef = useRef(null);
  const audioRef = useRef(null);
  const firstRef = useRef(null);
  const busyRef = useRef(false);
  const timerRef = useRef(null);
  const { reward, status, report, reset } = useGameReward("snowy-memory-game");

  const round = SNOWY_ROUNDS[roundIndex];
  const finished = done.size === round.words.length;

  const audio = () => {
    if (!audioRef.current) audioRef.current = createChristmasAudio();
    return audioRef.current;
  };

  useEffect(() => () => {
    window.clearTimeout(timerRef.current);
    audioRef.current?.close();
    audioRef.current = null;
    window.speechSynthesis?.cancel();
  }, []);

  // Cỡ thẻ theo khung chơi: chiều rộng của bàn, chiều cao còn lại của màn hình.
  const fit = useCallback(() => {
    const board = boardRef.current;
    const width = board?.clientWidth || DEFAULT_BOARD.width;
    const height = board?.clientWidth
      ? Math.max(260, window.innerHeight - CHROME_HEIGHT_PX)
      : DEFAULT_BOARD.height;
    setGrid(bestGrid(deck.length, width, height));
  }, [deck.length]);

  useLayoutEffect(() => {
    fit();
    window.addEventListener("resize", fit);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    if (observer && boardRef.current) observer.observe(boardRef.current);
    return () => {
      window.removeEventListener("resize", fit);
      observer?.disconnect();
    };
  }, [fit]);

  const startRound = (index) => {
    window.clearTimeout(timerRef.current);
    window.speechSynthesis?.cancel();
    firstRef.current = null;
    busyRef.current = false;
    reset();
    setRoundIndex(index);
    setDeck(buildDeck(SNOWY_ROUNDS[index].words));
    setUp(new Set());
    setDone(new Set());
    setTurn(0);
    setScores([0, 0]);
    setMessage("Find two pictures that are the same!");
  };

  // Trình duyệt chỉ cho phát nhạc sau khi người dùng chạm vào trang.
  const wake = () => {
    if (musicOn) audio().startMusic();
  };

  const toggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    if (next) audio().startMusic();
    else audio().stopMusic();
  };

  const beep = (hz, delay, length, volume) => {
    audio().duck();
    audio().tone(hz, delay, length, volume);
  };

  const flip = (card) => {
    if (busyRef.current || up.has(card.id) || done.has(card.word)) return;
    const nextUp = new Set(up).add(card.id);
    setUp(nextUp);
    audio().duck();
    speakWord(card.word, 0.8, "en-US");

    const first = firstRef.current;
    if (!first) {
      firstRef.current = card;
      return;
    }
    firstRef.current = null;
    busyRef.current = true;

    if (first.word === card.word) {
      const nextDone = new Set(done).add(card.word);
      const nextScores = scores.map((score, i) => (i === turn ? score + 1 : score));
      setDone(nextDone);
      setScores(nextScores);
      busyRef.current = false;
      [784, 988, 1175, 1568].forEach((hz, i) => beep(hz, 0.6 + i * 0.09, 0.35, 0.15));
      if (nextDone.size === round.words.length) {
        [523, 659, 784, 1047, 784, 1047, 1319].forEach((hz, i) => beep(hz, 1.1 + i * 0.14, 0.45, 0.18));
        setMessage(winnerMessage(nextScores, SNOWY_TEAMS));
        report({ correct: round.words.length, total: round.words.length });
      } else {
        setMessage(matchMessage(card.word));
      }
      return;
    }

    setMessage("Try again!");
    [233, 175].forEach((hz, i) => beep(hz, 0.7 + i * 0.2, 0.3, 0.12));
    timerRef.current = window.setTimeout(() => {
      setUp((previous) => {
        const next = new Set(previous);
        next.delete(first.id);
        next.delete(card.id);
        return next;
      });
      setTurn((value) => 1 - value);
      busyRef.current = false;
    }, MISS_DELAY_MS);
  };

  return (
    <section className="snowy" aria-label="Snowy Memory Game" onPointerDown={wake}>
      {snowOn && <SnowOverlay />}

      <header className="snowy__header">
        <div>
          <span className="snowy__eyebrow">ORANGE · STARTERS</span>
          <h1>Snowy Memory Game</h1>
        </div>
        <div className="snowy__controls">
          <button type="button" className="snowy__button" aria-pressed={musicOn} onPointerDown={(e) => e.stopPropagation()} onClick={toggleMusic}>
            <GameIcon name={musicOn ? "music" : "music-off"} size={18} /> {musicOn ? "Music on" : "Music off"}
          </button>
          <button type="button" className="snowy__button" aria-pressed={snowOn} onClick={() => setSnowOn((value) => !value)}>
            <GameIcon name="snowflake" size={18} /> {snowOn ? "Snow on" : "Snow off"}
          </button>
          <button type="button" className="snowy__button snowy__button--play" onClick={() => startRound(roundIndex)}>
            <GameIcon name="replay" size={18} /> Play again
          </button>
        </div>
      </header>

      <div className="snowy__rounds" role="group" aria-label="Rounds">
        {SNOWY_ROUNDS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={`snowy__tab${index === roundIndex ? " is-active" : ""}`}
            aria-pressed={index === roundIndex}
            onClick={() => startRound(index)}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="snowy__teams" aria-label="Scores">
        {SNOWY_TEAMS.map((team, index) => (
          <div
            key={team.id}
            role="group"
            aria-label={team.name}
            aria-current={turn === index && !finished ? "true" : undefined}
            className={`snowy__team snowy__team--${team.id}${turn === index && !finished ? " is-turn" : ""}`}
          >
            <GameIcon name={team.icon} size={22} />
            <span>{team.name}</span>
            <b>{scores[index]}</b>
          </div>
        ))}
      </div>

      <div className="snowy__board" ref={boardRef}>
        <div
          className="snowy__grid"
          style={{ "--s": `${grid.size}px`, gridTemplateColumns: `repeat(${grid.cols}, ${grid.size}px)` }}
        >
          {deck.map((card, index) => {
            const isUp = up.has(card.id) || done.has(card.word);
            return (
              <button
                key={card.id}
                type="button"
                className={`snowy__card${isUp ? " is-up" : ""}${done.has(card.word) ? " is-done" : ""}`}
                aria-label={isUp ? card.word : `Card ${index + 1}`}
                onClick={() => flip(card)}
              >
                <span className="snowy__inner">
                  <span className="snowy__face snowy__back" aria-hidden="true">
                    <GameIcon name="snowflake" size={Math.max(18, grid.size * 0.2)} />
                    <b>{index + 1}</b>
                  </span>
                  <span className="snowy__face snowy__front">
                    <img src={SNOWY_IMAGES[card.word]} alt="" draggable={false} />
                    <span className="snowy__word">{card.word}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="snowy__message" role="status" aria-live="polite">{message}</p>

      {finished && (
        <div className="snowy__overlay">
          <Confetti />
          <section className="snowy__dialog" role="dialog" aria-modal="true" aria-labelledby="snowy-done-title">
            <span className="snowy__trophy" aria-hidden="true"><GameIcon name="trophy" size={48} /></span>
            <h2 id="snowy-done-title">{winnerMessage(scores, SNOWY_TEAMS)}</h2>
            <p>{SNOWY_TEAMS[0].name} {scores[0]} – {scores[1]} {SNOWY_TEAMS[1].name}</p>
            <RewardSummary reward={reward} status={status} />
            <div className="snowy__dialogActions">
              <button type="button" className="snowy__button snowy__button--play" onClick={() => startRound(roundIndex)}>
                <GameIcon name="replay" size={18} /> Play again
              </button>
              {roundIndex < SNOWY_ROUNDS.length - 1 && (
                <button type="button" className="snowy__button" onClick={() => startRound(roundIndex + 1)}>
                  Next round <GameIcon name="arrow-right" size={18} />
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  );
};

export default SnowyMemoryGame;
