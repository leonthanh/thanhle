import React, { useCallback, useEffect, useRef, useState } from "react";
import { MASCOT } from "../monsterImages";
import { createMonsterAudio } from "../monsterAudio";
import {
  PARTS,
  PART_BY_ID,
  QUANTITY_COLORS,
  ROUNDS,
  askOptions,
  numWord,
  randomCounts,
  sentenceText,
  shuffle,
  wordFor,
  wordOptions,
  zeroCounts,
} from "../monsterLogic";
import { useGameReward } from "../rewards/useGameReward";
import RewardSummary from "../rewards/RewardSummary";
import GameIcon from "../ui/GameIcon";
import { BoyIcon, MonsterDefs, MonsterSvg } from "./MonsterParts";
import "./BuildAMonster.css";

const RAINBOW = ["#ff5fa2", "#ff8c1a", "#ffc800", "#5cc45e", "#3ab4f2", "#9b5de5"];
const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round((n >> 16) * (1 + f));
  const g = Math.round(((n >> 8) & 255) * (1 + f));
  const b = Math.round((n & 255) * (1 + f));
  return `rgb(${r},${g},${b})`;
};

const Rainbow = ({ text, className = "" }) => (
  <div className={`mon-title ${className}`} aria-label={text} role="heading" aria-level={1}>
    {Array.from(text).map((ch, i) =>
      ch === " " ? <span key={i} className="mon-title__gap" aria-hidden="true" /> : (
        <span key={i} aria-hidden="true" style={{ color: RAINBOW[i % 6], animationDelay: `${i * 0.08}s` }}>{ch}</span>
      )
    )}
  </div>
);

const Bubble = ({ children, grow, onReplay }) => (
  <div className={`mon-bubble${grow ? " is-grow" : ""}`}>
    <span className="mon-bubble__text">
      <img className="mon-mascot mon-guide" src={MASCOT} alt="" />
      <span>{children}</span>
    </span>
    <button type="button" className="mon-speak" onClick={onReplay} aria-label="Listen again">
      <GameIcon name="sound" size={22} />
    </button>
  </div>
);

const QuantityButton = ({ n, dots, hint, shakeKey, onPick }) => (
  <button
    type="button"
    className={`mon-qbtn${hint ? " is-hint" : ""}${shakeKey === `n${n}` ? " is-shake" : ""}`}
    style={{ "--c": QUANTITY_COLORS[(n - 1) % 10], "--cd": shade(QUANTITY_COLORS[(n - 1) % 10], -0.28) }}
    aria-label={numWord(n)}
    onClick={() => onPick(n)}
  >
    {dots && (
      <span className="mon-dots" aria-hidden="true">
        {Array.from({ length: n }, (_, i) => <i key={i} />)}
      </span>
    )}
    <span className="mon-qn">{n}</span>
    <span className="mon-ql">{numWord(n)}</span>
  </button>
);

const BuildAMonster = () => {
  const audioRef = useRef(null);
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const starRef = useRef(null);
  const flowRef = useRef(0);
  const busyRef = useRef(false);
  const countsRef = useRef(zeroCounts());
  const starsRef = useRef(0);
  const selRef = useRef(null);
  const targetRef = useRef(null);
  const orderRef = useRef([]);
  const roundRef = useRef(0);
  const wrongRef = useRef({ a: 0, b: 0 });
  const perfectRef = useRef(0);
  const promptRef = useRef("");
  const modeRef = useRef(null);

  const [screen, setScreen] = useState("start"); // start | menu | game
  const [mode, setMode] = useState(null);
  const [counts, setCounts] = useState(zeroCounts);
  const [stars, setStars] = useState(0);
  const [panel, setPanel] = useState({ kind: "pick" });
  const [locked, setLocked] = useState(false);
  const [sentence, setSentence] = useState(null); // { n, partId|null }
  const [progress, setProgress] = useState({ total: PARTS.length, done: 0 });
  const [pops, setPops] = useState({});
  const [popAll, setPopAll] = useState(0);
  const [jump, setJump] = useState(0);
  const [highlight, setHighlight] = useState(null);
  const [hintKey, setHintKey] = useState(null);
  const [shakeKey, setShakeKey] = useState(null);
  const [bump, setBump] = useState(0);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const { reward, status, report, reset } = useGameReward("monster-body-parts");

  const audio = () => {
    if (!audioRef.current) audioRef.current = createMonsterAudio();
    return audioRef.current;
  };
  const sfx = (name) => audio().sfx[name]();
  const say = useCallback((text) => audio().say(text), []);

  const newFlow = () => {
    flowRef.current += 1;
    audio().cancelSpeech();
    return flowRef.current;
  };
  const alive = (id) => id === flowRef.current;

  const writeCounts = (next) => {
    countsRef.current = next;
    setCounts(next);
  };
  const writeStars = (value) => {
    starsRef.current = value;
    setStars(value);
  };

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      flowRef.current += 1;
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  // Ngôi sao bay từ khung quái vật lên ô điểm.
  const rewardStar = () => {
    writeStars(starsRef.current + 1);
    sfx("star");
    const root = rootRef.current;
    const from = stageRef.current?.getBoundingClientRect();
    const to = starRef.current?.getBoundingClientRect();
    const base = root?.getBoundingClientRect();
    if (!root || !from || !to || !base || !root.animate) {
      setBump((value) => value + 1);
      return;
    }
    const el = document.createElement("div");
    el.className = "mon-flystar";
    el.textContent = "";
    el.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true"><path fill="currentColor" d="m12 3 2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9L12 3Z"/></svg>';
    const sx = from.left + from.width / 2 - base.left;
    const sy = from.top + from.height / 2 - base.top;
    el.style.left = `${sx}px`;
    el.style.top = `${sy}px`;
    root.appendChild(el);
    const dx = to.left + to.width / 2 - base.left - sx;
    const dy = to.top + to.height / 2 - base.top - sy;
    const animation = el.animate(
      [
        { transform: "translate(-50%,-50%) scale(0)", opacity: 0 },
        { transform: "translate(-50%,-50%) scale(1.7)", opacity: 1, offset: 0.3 },
        { transform: "translate(-50%,-50%) scale(1.7)", opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.35)`, opacity: 1 },
      ],
      { duration: 1100, easing: "ease-in-out" }
    );
    animation.onfinish = () => {
      el.remove();
      setBump((value) => value + 1);
    };
  };

  const popPart = (partId) => setPops((previous) => ({ ...previous, [partId]: (previous[partId] || 0) + 1 }));
  const doneCount = (c) => PARTS.filter((part) => c[part.id] > 0).length;

  const showEnd = (perfect) => {
    busyRef.current = true;
    const id = newFlow();
    setLocked(false);
    setEnded(true);
    sfx("fanfare");
    const total = modeRef.current === "build" ? PARTS.length : ROUNDS;
    report({ correct: modeRef.current === "build" ? total : perfect, total });
    window.setTimeout(() => alive(id) && say("Great job!"), 700);
  };

  const goMenu = () => {
    newFlow();
    busyRef.current = false;
    sfx("tap");
    setEnded(false);
    setScreen("menu");
  };

  /* ---------- Build a Monster ---------- */
  const startBuild = async () => {
    const id = newFlow();
    modeRef.current = "build";
    setMode("build");
    reset();
    setEnded(false);
    busyRef.current = false;
    selRef.current = null;
    writeCounts(zeroCounts());
    writeStars(0);
    setPops({});
    setSentence(null);
    setHighlight(null);
    setProgress({ total: PARTS.length, done: 0 });
    setPanel({ kind: "pick" });
    promptRef.current = "Pick a body part.";
    setScreen("game");
    await say("Let's build a monster!");
    if (!alive(id)) return;
    await say("Pick a body part.");
  };

  const onPick = async (partId) => {
    if (busyRef.current) return;
    const id = newFlow();
    selRef.current = partId;
    sfx("tap");
    promptRef.current = `${PART_BY_ID[partId].label}. How many?`;
    setPanel({ kind: "qty", partId });
    await say(PART_BY_ID[partId].label);
    if (!alive(id)) return;
    await say("How many?");
  };

  const onBuildQuantity = async (n) => {
    const partId = selRef.current;
    if (busyRef.current || !partId) return;
    busyRef.current = true;
    const id = newFlow();
    sfx("tap");
    setLocked(true);
    const first = !countsRef.current[partId];
    const next = { ...countsRef.current, [partId]: n };
    writeCounts(next);
    popPart(partId);
    sfx("pop");
    setProgress({ total: PARTS.length, done: doneCount(next) });
    setSentence({ n, partId });
    await say(sentenceText(n, partId));
    if (!alive(id)) return;
    sfx("correct");
    setJump((value) => value + 1);
    if (first) {
      rewardStar();
      await wait(1000);
    } else {
      await wait(400);
    }
    if (!alive(id)) return;
    setLocked(false);
    if (PARTS.every((part) => next[part.id] > 0)) {
      showEnd(0);
      return;
    }
    busyRef.current = false;
    selRef.current = null;
    promptRef.current = "Pick a body part.";
    setPanel({ kind: "pick" });
    say("Pick a body part.");
  };

  /* ---------- Challenge ---------- */
  const challengeRound = async (id) => {
    busyRef.current = false;
    wrongRef.current = { a: 0, b: 0 };
    const target = orderRef.current[roundRef.current];
    targetRef.current = target;
    writeCounts(randomCounts(target.id));
    setPopAll((value) => value + 1);
    setHighlight(target.id);
    setSentence(null);
    setHintKey(null);
    setProgress({ total: ROUNDS, done: roundRef.current });
    promptRef.current = `How many ${target.two}?`;
    setPanel({ kind: "ask", options: askOptions(countsRef.current[target.id]) });
    await say(`How many ${target.two}?`);
  };

  const startChallenge = () => {
    const id = newFlow();
    modeRef.current = "challenge";
    setMode("challenge");
    reset();
    setEnded(false);
    busyRef.current = false;
    writeStars(0);
    roundRef.current = 0;
    perfectRef.current = 0;
    orderRef.current = shuffle(PARTS).slice(0, ROUNDS);
    setScreen("game");
    challengeRound(id);
  };

  const onCount = async (n) => {
    if (busyRef.current) return;
    busyRef.current = true;
    const id = newFlow();
    sfx("tap");
    const target = targetRef.current;
    const right = countsRef.current[target.id];
    await say(numWord(n));
    if (!alive(id)) return;
    if (n === right) {
      sfx("correct");
      rewardStar();
      setHintKey(null);
      setSentence({ n: right, partId: null });
      const options = wordOptions(target, right);
      promptRef.current = `I've got ${numWord(right)}... what?`;
      setPanel({ kind: "bank", options, right: wordFor(target.id, right) });
      await wait(900);
      if (!alive(id)) return;
      busyRef.current = false;
      say(`I've got ${numWord(right)}... what?`);
    } else {
      sfx("oops");
      setShakeKey(`n${n}`);
      await say("Try again!");
      if (!alive(id)) return;
      busyRef.current = false;
      wrongRef.current.a += 1;
      if (wrongRef.current.a >= 2) setHintKey(`n${right}`);
    }
  };

  const onWord = async (word) => {
    if (busyRef.current) return;
    busyRef.current = true;
    const id = newFlow();
    sfx("tap");
    await say(word);
    if (!alive(id)) return;
    const target = targetRef.current;
    const n = countsRef.current[target.id];
    if (word === panel.right) {
      setLocked(true);
      sfx("correct");
      setSentence({ n, partId: target.id });
      setHighlight(null);
      setJump((value) => value + 1);
      await say(sentenceText(n, target.id));
      if (!alive(id)) return;
      rewardStar();
      if (!wrongRef.current.a && !wrongRef.current.b) perfectRef.current += 1;
      roundRef.current += 1;
      setProgress({ total: ROUNDS, done: roundRef.current });
      await wait(1100);
      if (!alive(id)) return;
      setLocked(false);
      if (roundRef.current >= ROUNDS) showEnd(perfectRef.current);
      else challengeRound(id);
    } else {
      sfx("oops");
      setShakeKey(`w${word}`);
      await say("Try again!");
      if (!alive(id)) return;
      busyRef.current = false;
      wrongRef.current.b += 1;
      if (wrongRef.current.b >= 2) setHintKey(`w${panel.right}`);
    }
  };

  const replay = () => {
    if (!busyRef.current) say(promptRef.current);
  };

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    audio().setMuted(next);
    if (!next) sfx("tap");
  };
  const toggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    audio().setMusicOn(next);
    if (next) sfx("tap");
  };
  const toggleFullscreen = () => {
    const root = rootRef.current;
    if (!root?.requestFullscreen) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else root.requestFullscreen();
  };

  const play = () => {
    audio().prime();
    audio().startMusic();
    sfx("tap");
    setScreen("menu");
    say("Hello! Let's play!");
  };

  const sentenceView = () => {
    if (!sentence) return null;
    const word = sentence.partId ? (
      <span className="mon-fill" style={{ color: PART_BY_ID[sentence.partId].ink }}>{wordFor(sentence.partId, sentence.n)}</span>
    ) : (
      <span className="mon-blank" aria-label="missing word" />
    );
    return (
      <>
        <span>I’ve got</span> <span className="mon-num">{numWord(sentence.n)}</span> {word}<span>.</span>
      </>
    );
  };

  const topBar = (
    <div className="mon-top">
      <button type="button" className="mon-round" onClick={goMenu} aria-label="Home"><GameIcon name="home" size={26} /></button>
      <div className="mon-progress" role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.done}>
        {Array.from({ length: progress.total }, (_, i) => <i key={i} className={i < progress.done ? "is-on" : ""} />)}
      </div>
      <div className="mon-spacer" />
      <div className="mon-starbox" ref={starRef} key={`bump-${bump}`} data-bump={bump > 0 ? "1" : undefined} aria-label={`${stars} stars`}>
        <GameIcon name="star" size={30} filled />
        <span>{stars}</span>
      </div>
      <button type="button" className="mon-round" onClick={toggleMusic} aria-pressed={musicOn} aria-label={musicOn ? "Music off" : "Music on"}>
        <GameIcon name={musicOn ? "music" : "music-off"} size={26} />
      </button>
      <button type="button" className="mon-round" onClick={toggleSound} aria-pressed={!muted} aria-label={muted ? "Sound on" : "Sound off"}>
        <GameIcon name={muted ? "sound-off" : "sound"} size={26} />
      </button>
      <button type="button" className="mon-round" onClick={toggleFullscreen} aria-label={fullscreen ? "Exit full screen" : "Full screen"}>
        <GameIcon name="expand" size={26} />
      </button>
    </div>
  );

  const panelView = () => {
    if (panel.kind === "pick") {
      return (
        <>
          <Bubble onReplay={replay}>Pick a body part!</Bubble>
          <div className="mon-grid">
            {PARTS.map((part) => (
              <button
                key={part.id}
                type="button"
                className={`mon-pbtn${counts[part.id] ? " is-done" : ""}`}
                style={{ "--c": part.c, "--cd": part.cd }}
                aria-label={part.label}
                onClick={() => onPick(part.id)}
              >
                <BoyIcon partId={part.id} />
                <span>{part.label}</span>
                {counts[part.id] > 0 && <i className="mon-badge" aria-label={`${counts[part.id]} added`}>{counts[part.id]}</i>}
              </button>
            ))}
          </div>
        </>
      );
    }
    if (panel.kind === "qty") {
      const part = PART_BY_ID[panel.partId];
      return (
        <>
          <div className="mon-qtop">
            <button type="button" className="mon-round" aria-label="Back" onClick={() => { if (busyRef.current) return; newFlow(); sfx("tap"); selRef.current = null; promptRef.current = "Pick a body part."; setPanel({ kind: "pick" }); }}>
              <GameIcon name="undo" size={26} />
            </button>
            <div className="mon-chip" style={{ "--c": part.c, "--cd": part.cd }}>
              <BoyIcon partId={part.id} />
              <span>{part.label}</span>
            </div>
            <Bubble grow onReplay={replay}>How many?</Bubble>
          </div>
          <div className="mon-qwrap is-ten">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => <QuantityButton key={n} n={n} dots onPick={onBuildQuantity} />)}
          </div>
        </>
      );
    }
    if (panel.kind === "ask") {
      const target = targetRef.current;
      return (
        <>
          <Bubble onReplay={replay}>How many <b style={{ color: target.ink }}>{target.two}</b>?</Bubble>
          <div className="mon-qwrap is-four">
            {panel.options.map((n) => <QuantityButton key={n} n={n} hint={hintKey === `n${n}`} shakeKey={shakeKey} onPick={onCount} />)}
          </div>
        </>
      );
    }
    return (
      <>
        <Bubble onReplay={replay}>Tap the missing word!</Bubble>
        <div className="mon-bank">
          {panel.options.map(({ part, word }) => (
            <button
              key={part.id}
              type="button"
              className={`mon-wbtn${hintKey === `w${word}` ? " is-hint" : ""}${shakeKey === `w${word}` ? " is-shake" : ""}`}
              style={{ "--c": part.c, "--cd": part.cd }}
              onClick={() => onWord(word)}
            >
              {word}
            </button>
          ))}
        </div>
      </>
    );
  };

  return (
    <section ref={rootRef} className={`mon${fullscreen ? " is-fullscreen" : ""}`} aria-label="Build a Monster game">
      <MonsterDefs />
      <div className="mon-cloud mon-cloud--1" aria-hidden="true" />
      <div className="mon-cloud mon-cloud--2" aria-hidden="true" />

      {screen === "start" && (
        <div className="mon-screen is-center">
          <Rainbow text="Build a Monster" />
          <div className="mon-hero"><img className="mon-mascot" src={MASCOT} alt="" /></div>
          <button type="button" className="mon-mega" onClick={play}><GameIcon name="play" size={34} /> Play!</button>
        </div>
      )}

      {screen === "menu" && (
        <div className="mon-screen is-center">
          <button type="button" className="mon-round mon-corner" onClick={toggleMusic} aria-pressed={musicOn} aria-label={musicOn ? "Music off" : "Music on"}>
            <GameIcon name={musicOn ? "music" : "music-off"} size={26} />
          </button>
          <div className="mon-menu-top">
            <img className="mon-mascot mon-menu-mascot" src={MASCOT} alt="" />
            <Rainbow text="Body Parts" className="is-small" />
          </div>
          <div className="mon-cards">
            <button type="button" className="mon-card" onClick={startBuild}>
              <div className="mon-card__img"><img className="mon-mascot" src={MASCOT} alt="" /></div>
              <span className="mon-qmark is-green" aria-hidden="true">+</span>
              <span>Build a Monster</span>
            </button>
            <button type="button" className="mon-card" onClick={startChallenge}>
              <div className="mon-card__img"><img className="mon-mascot" src={MASCOT} alt="" /></div>
              <span className="mon-qmark" aria-hidden="true">?</span>
              <span>Challenge</span>
            </button>
          </div>
        </div>
      )}

      {screen === "game" && (
        <div className="mon-screen mon-game">
          {topBar}
          <div className="mon-main">
            <section className="mon-stage" ref={stageRef}>
              <div className="mon-svgwrap">
                <MonsterSvg counts={counts} pops={pops} popAll={popAll} highlight={highlight} jump={jump} />
              </div>
              <div className="mon-sentence" data-testid="mon-sentence" aria-live="polite">{sentenceView()}</div>
            </section>
            <section className={`mon-panel${locked ? " is-locked" : ""}`}>{panelView()}</section>
          </div>
        </div>
      )}

      {ended && (
        <div className="mon-end" role="dialog" aria-modal="true" aria-label="Great job">
          <div className="mon-confetti" aria-hidden="true">
            {Array.from({ length: 40 }, (_, i) => (
              <i key={i} style={{ left: `${(i * 37) % 100}%`, background: RAINBOW[i % 6], width: 8 + (i % 5) * 3, height: 8 + (i % 5) * 3, animationDuration: `${2.5 + (i % 6) * 0.5}s`, animationDelay: `${(i % 7) * 0.2}s` }} />
            ))}
          </div>
          {mode === "build"
            ? <div className="mon-end-monster"><MonsterSvg counts={counts} /></div>
            : <img className="mon-mascot mon-end-mascot" src={MASCOT} alt="" />}
          <Rainbow text="Great job!" />
          <div className="mon-endstars" aria-label={`${stars} stars`}>
            {Array.from({ length: Math.min(stars, 16) }, (_, i) => (
              <b key={i} style={{ animationDelay: `${i * 0.12}s` }}><GameIcon name="star" size={34} filled /></b>
            ))}
          </div>
          <RewardSummary reward={reward} status={status} />
          <div className="mon-endbtns">
            <button type="button" className="mon-mega" onClick={() => (mode === "build" ? startBuild() : startChallenge())}>
              <GameIcon name="replay" size={30} /> Play again
            </button>
            <button type="button" className="mon-mega is-blue" onClick={goMenu} aria-label="Menu"><GameIcon name="home" size={30} /></button>
          </div>
        </div>
      )}
    </section>
  );
};

export default BuildAMonster;
