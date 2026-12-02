import React, { useEffect, useMemo, useRef, useState } from "react";
import { IPA, ROUND_SIZE, SENTENCE_BANK } from "../ieltsSentenceBuilderData";
import { useGameReward } from "../rewards/useGameReward";
import RewardSummary from "../rewards/RewardSummary";
import GameIcon from "../ui/GameIcon";
import { IX_BAND_45_UNITS } from "../ixBand45Data";
import "./IeltsSentenceBuilder.css";

const PRAISE = [
  "Great job!",
  "Spot on!",
  "Perfect!",
  "Well done!",
  "Excellent!",
  "Nice one!",
  "Brilliant!",
  "You nailed it!",
];
const FEMALE_ENGLISH_VOICE_NAME = /\b(female|woman|samantha|ava|aria|jenny|zira|salli|joanna|kendra|ivy|kimberly|michelle|susan|emma|libby|lucy|natasha|victoria|allison|serena|tessa|sarah|kate|moira|fiona|google us english)\b/i;

// Minh hoạ mỗi câu bằng icon line của unit tương ứng (không dùng emoji).
const getUnitScene = (unit) => {
  const found = IX_BAND_45_UNITS.find((item) => item.id === Number(unit));
  return found ? { icon: found.icon, label: found.title } : { icon: "puzzle", label: "Your sentence" };
};

const shuffle = (items) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

const tokenize = (text) => String(text || "")
  .split(/\s+/)
  .filter(Boolean)
  .map((word, id) => ({ id, text: word }));

const normalizeWord = (word) => word.toLowerCase().replace(/[^a-z'-]/g, "");

export const selectFemaleEnglishVoice = (voices = []) => {
  const englishVoices = voices.filter((voice) => /^en(?:[-_]|$)/i.test(voice.lang || ""));
  const usVoices = englishVoices.filter((voice) => /^en[-_]US/i.test(voice.lang || ""));
  const candidates = [
    ...usVoices,
    ...englishVoices.filter((voice) => !usVoices.includes(voice)),
  ];
  return candidates.find((voice) => (
    String(voice.gender || "").toLowerCase() === "female"
    || /female|woman/i.test(voice.name || "")
  )) || candidates.find((voice) => FEMALE_ENGLISH_VOICE_NAME.test(voice.name || ""))
    || usVoices[0]
    || englishVoices[0]
    || null;
};

const getSentenceIpa = (text) => {
  const pronunciations = String(text || "").split(/\s+/).map((word) => IPA[normalizeWord(word)]);
  return pronunciations.some((pronunciation) => !pronunciation)
    ? null
    : pronunciations.join(" ");
};

const loadMissedSentences = () => {
  if (typeof window === "undefined") return new Map();
  try {
    const raw = window.localStorage.getItem("ieltsMissed");
    if (!raw) return new Map();
    const entries = JSON.parse(raw);
    if (!Array.isArray(entries)) {
      throw new TypeError("Saved missed sentences must be an array.");
    }
    return new Map(entries.filter((entry) => (
      Array.isArray(entry)
      && entry.length === 2
      && typeof entry[0] === "string"
      && Number.isFinite(Number(entry[1]))
    )).map(([text, unit]) => [text, Number(unit)]));
  } catch (error) {
    console.error("Could not read saved missed sentences.", error);
    return new Map();
  }
};

const chooseRound = (unit, customMode, customSentences, seen, missed) => {
  const pool = customMode
    ? customSentences
    : SENTENCE_BANK
      .filter((sentence) => unit === "all" || String(sentence.u) === String(unit))
      .map((sentence) => ({ text: sentence.t, unit: sentence.u }));
  const nextSeen = new Set(seen);
  let fresh = pool.filter((sentence) => !nextSeen.has(sentence.text));
  const roundLength = Math.min(ROUND_SIZE, pool.length);

  if (fresh.length < roundLength) {
    pool.forEach((sentence) => nextSeen.delete(sentence.text));
    fresh = [...pool];
  }

  const selected = shuffle(fresh).slice(0, roundLength);
  selected.forEach((sentence) => nextSeen.add(sentence.text));

  if (!customMode) {
    const reviewItems = shuffle([...missed.entries()]
      .filter(([, missedUnit]) => unit === "all" || String(missedUnit) === String(unit))
      .filter(([text]) => !selected.some((sentence) => sentence.text === text))
      .map(([text, missedUnit]) => ({ text, unit: missedUnit, review: true })))
      .slice(0, 2);

    reviewItems.forEach((sentence, index) => {
      if (selected.length >= ROUND_SIZE) selected.splice(selected.length - 1 - index, 1);
      const position = Math.floor(Math.random() * (selected.length + 1));
      selected.splice(position, 0, sentence);
    });
  }

  return { questions: selected, seen: nextSeen };
};

const countSentencesByUnit = () => SENTENCE_BANK.reduce((counts, sentence) => ({
  ...counts,
  [sentence.u]: (counts[sentence.u] || 0) + 1,
}), {});

const SENTENCES_BY_UNIT = countSentencesByUnit();

const IeltsSentenceBuilder = () => {
  const [selectedUnit, setSelectedUnit] = useState("all");
  const [timerLimit, setTimerLimit] = useState(60);
  const [muted, setMuted] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const [customList, setCustomList] = useState([]);
  const [customText, setCustomText] = useState("");
  const [customError, setCustomError] = useState("");
  const [missedSentences, setMissedSentences] = useState(loadMissedSentences);
  const seenRef = useRef(new Set());
  const missedRef = useRef(missedSentences);
  const [initialRound] = useState(() => {
    const round = chooseRound("all", false, [], new Set(), missedSentences);
    seenRef.current = round.seen;
    return round.questions;
  });
  const [questions, setQuestions] = useState(initialRound);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [tokens, setTokens] = useState(() => tokenize(initialRound[0]?.text));
  const [tileOrder, setTileOrder] = useState(() => shuffle(tokenize(initialRound[0]?.text).map((word) => word.id)));
  const [slots, setSlots] = useState(() => new Array(tokenize(initialRound[0]?.text).length).fill(null));
  const [lockedSlot, setLockedSlot] = useState(-1);
  const [wrongSlots, setWrongSlots] = useState(new Set());
  const [wrongCount, setWrongCount] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [answerFeedback, setAnswerFeedback] = useState(null);
  const [message, setMessage] = useState("");
  const [results, setResults] = useState([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [speechVoices, setSpeechVoices] = useState([]);
  const [isEndScreen, setIsEndScreen] = useState(false);
  const { reward, status: rewardStatus, report: reportReward, reset: resetReward } = useGameReward("ielts-sentence-builder");
  const resultsRef = useRef(results);
  resultsRef.current = results;
  const totalQuestionsRef = useRef(0);

  useEffect(() => {
    if (isEndScreen) {
      const total = totalQuestionsRef.current;
      const earned = resultsRef.current.reduce((sum, item) => sum + item.points, 0);
      reportReward({ correct: Math.round(Math.min(1, earned / Math.max(total * 10, 1)) * total), total });
    } else {
      resetReward();
    }
  }, [isEndScreen, reportReward, resetReward]);
  const [activeSpokenWord, setActiveSpokenWord] = useState(-1);
  const [confettiPieces, setConfettiPieces] = useState([]);
  const dragRef = useRef(null);
  const skipClickRef = useRef(false);
  const audioContextRef = useRef(null);
  const speechTimerRef = useRef(null);
  const timerExpiredRef = useRef(() => {});
  const playBeepRef = useRef(() => {});

  const currentQuestion = questions[questionIndex] || null;
  const unitOptions = useMemo(() => [
    { value: "all", label: `All units (${SENTENCE_BANK.length} sentences)` },
    ...Object.keys(SENTENCES_BY_UNIT).sort((a, b) => Number(a) - Number(b)).map((unit) => ({
      value: unit,
      label: `Unit ${unit} (${SENTENCES_BY_UNIT[unit]})`,
    })),
  ], []);

  useEffect(() => {
    const speech = window.speechSynthesis;
    if (!speech || typeof speech.getVoices !== "function") return undefined;
    const refreshVoices = () => setSpeechVoices(speech.getVoices());
    refreshVoices();
    if (typeof speech.addEventListener !== "function") return undefined;
    speech.addEventListener("voiceschanged", refreshVoices);
    return () => speech.removeEventListener("voiceschanged", refreshVoices);
  }, []);

  const saveMissed = (nextMissed) => {
    missedRef.current = nextMissed;
    setMissedSentences(nextMissed);
    try {
      window.localStorage.setItem("ieltsMissed", JSON.stringify([...nextMissed.entries()]));
    } catch (error) {
      console.error("Could not save missed sentences.", error);
    }
  };

  const playBeep = (isCorrect, tick = false) => {
    if (muted) return;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;
    if (!audioContextRef.current) audioContextRef.current = new AudioContextConstructor();
    const context = audioContextRef.current;
    if (context.state === "suspended") void context.resume();

    const notes = tick ? [880] : isCorrect ? [523, 659, 784] : [220, 170];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const startAt = context.currentTime + index * (tick ? 0 : 0.11);
      oscillator.type = tick ? "triangle" : isCorrect ? "triangle" : "sawtooth";
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      gain.connect(context.destination);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(tick ? 0.08 : 0.12, startAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + (tick ? 0.1 : 0.2));
      oscillator.start(startAt);
      oscillator.stop(startAt + (tick ? 0.12 : 0.22));
    });
  };
  playBeepRef.current = playBeep;

  const speak = (text, rate = 0.9) => {
    if (!("speechSynthesis" in window) || !window.SpeechSynthesisUtterance) return false;
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = rate;
    const availableVoices = speechVoices.length
      ? speechVoices
      : window.speechSynthesis.getVoices();
    const voice = selectFemaleEnglishVoice(availableVoices);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }

    const wordOffsets = [];
    let offset = 0;
    String(text).split(/\s+/).forEach((word) => {
      wordOffsets.push(offset);
      offset += word.length + 1;
    });
    utterance.onboundary = (event) => {
      if (event.name && event.name !== "word") return;
      let wordIndex = 0;
      wordOffsets.forEach((wordOffset, index) => {
        if (event.charIndex >= wordOffset) wordIndex = index;
      });
      setActiveSpokenWord(wordIndex);
    };
    utterance.onend = () => setActiveSpokenWord(-1);
    window.speechSynthesis.speak(utterance);
    return true;
  };

  const playConfetti = (count = 28) => {
    const shapes = ["sq", "dot", "star", "tri"];
    const colors = ["#fde047", "#34d399", "#ffffff", "#fb7185", "#38bdf8", "#fb923c"];
    setConfettiPieces(Array.from({ length: count }, (_, index) => ({
      id: `${Date.now()}-${index}`,
      shape: shapes[index % shapes.length],
      color: colors[index % colors.length],
      x: (Math.random() * 2 - 1) * Math.min(340, window.innerWidth / 2),
      y: Math.random() * -260 - 30,
      rotation: Math.random() * 720 - 360,
      delay: Math.random() * 150,
    })));
    window.setTimeout(() => setConfettiPieces([]), 1450);
  };

  const loadQuestion = (question, index) => {
    if (speechTimerRef.current) {
      window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
    }
    if (!question) {
      setIsEndScreen(true);
      return;
    }
    const nextTokens = tokenize(question.text);
    setQuestionIndex(index);
    setTokens(nextTokens);
    setTileOrder(shuffle(nextTokens.map((word) => word.id)));
    setSlots(new Array(nextTokens.length).fill(null));
    setLockedSlot(-1);
    setWrongSlots(new Set());
    setWrongCount(0);
    setHintUsed(false);
    setSolved(false);
    setAnswerFeedback(null);
    setMessage("");
    setActiveSpokenWord(-1);
    setIsEndScreen(false);
  };

  const startGame = (nextQuestions) => {
    if (!nextQuestions.length) {
      setMessage("No sentences found for this selection.");
      return;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setQuestions(nextQuestions);
    setResults([]);
    setStreak(0);
    setBestStreak(0);
    setIsEndScreen(false);
    loadQuestion(nextQuestions[0], 0);
  };

  const startNewRound = (overrides = {}) => {
    const nextUnit = overrides.unit ?? selectedUnit;
    const nextCustomMode = overrides.customMode ?? customMode;
    const nextCustomList = overrides.customList ?? customList;
    const selection = chooseRound(
      nextUnit,
      nextCustomMode,
      nextCustomList,
      seenRef.current,
      missedRef.current
    );
    seenRef.current = selection.seen;
    setSelectedUnit(nextUnit);
    setCustomMode(nextCustomMode);
    setCustomList(nextCustomList);
    startGame(selection.questions);
  };

  const completeQuestion = (timedOut = false) => {
    if (solved || !currentQuestion) return;
    const correctSlots = timedOut ? tokens.map((token) => token.id) : slots;
    if (timedOut) setSlots(correctSlots);

    const isPerfect = !timedOut && wrongCount === 0 && !hintUsed;
    const nextStreak = isPerfect ? streak + 1 : 0;
    const fast = !timedOut && timerLimit > 0 && timeLeft >= timerLimit / 2;
    const bonus = isPerfect && nextStreak >= 3 ? Math.min(nextStreak - 2, 3) : 0;
    const speedBonus = fast ? 2 : 0;
    const points = timedOut
      ? 0
      : Math.max(1, 10 - 2 * wrongCount - (hintUsed ? 3 : 0)) + bonus + speedBonus;
    const result = {
      text: currentQuestion.text,
      points,
      mistakes: wrongCount,
      hintUsed,
      perfect: isPerfect,
      timedOut,
    };
    const nextResults = [...results, result];
    const nextMissed = new Map(missedRef.current);
    if (isPerfect) nextMissed.delete(currentQuestion.text);
    else nextMissed.set(currentQuestion.text, currentQuestion.unit);

    setSolved(true);
    setWrongSlots(new Set());
    setStreak(nextStreak);
    setBestStreak((previous) => Math.max(previous, nextStreak));
    setResults(nextResults);
    setAnswerFeedback({
      ...result,
      bonus,
      speedBonus,
      praise: PRAISE[Math.floor(Math.random() * PRAISE.length)],
      ipa: getSentenceIpa(currentQuestion.text),
    });
    setMessage("");
    saveMissed(nextMissed);
    if (isPerfect && nextStreak >= 3) playConfetti(44);
    else if (!timedOut) playConfetti(28);
    playBeep(!timedOut);
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    speechTimerRef.current = window.setTimeout(() => speak(currentQuestion.text, 0.9), 450);
  };
  timerExpiredRef.current = () => completeQuestion(true);

  useEffect(() => {
    if (!currentQuestion || solved) return undefined;
    setTimeLeft(timerLimit);
    if (timerLimit <= 0) return undefined;

    let remaining = timerLimit;
    const intervalId = window.setInterval(() => {
      remaining -= 1;
      setTimeLeft(remaining);
      if (remaining <= 5 && remaining > 0) playBeepRef.current(false, true);
      if (remaining <= 0) {
        window.clearInterval(intervalId);
        timerExpiredRef.current();
      }
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [currentQuestion, solved, timerLimit]);

  useEffect(() => () => {
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      void audioContextRef.current.close();
    }
  }, []);

  const updateMisses = () => {
    setWrongSlots(new Set());
    setMessage("");
  };

  const placeToken = (tokenId, targetIndex, sourceIndex = -1) => {
    if (
      solved
      || (lockedSlot >= 0 && targetIndex === lockedSlot)
      || (sourceIndex >= 0 && sourceIndex === lockedSlot)
    ) return;
    setSlots((previous) => {
      const next = [...previous];
      if (sourceIndex >= 0) {
        const displaced = next[targetIndex];
        next[sourceIndex] = null;
        if (displaced !== null && sourceIndex !== lockedSlot) next[sourceIndex] = displaced;
      }
      next[targetIndex] = tokenId;
      return next;
    });
    updateMisses();
  };

  const removeToken = (slotIndex) => {
    if (solved || slotIndex === lockedSlot) return;
    setSlots((previous) => previous.map((tokenId, index) => (
      index === slotIndex ? null : tokenId
    )));
    updateMisses();
  };

  const handleBankTokenClick = (tokenId) => {
    if (solved || skipClickRef.current) {
      skipClickRef.current = false;
      return;
    }
    const emptyIndex = slots.findIndex((slot) => slot === null);
    if (emptyIndex >= 0) placeToken(tokenId, emptyIndex);
  };

  const handleSlotTokenClick = (slotIndex) => {
    if (skipClickRef.current) {
      skipClickRef.current = false;
      return;
    }
    removeToken(slotIndex);
  };

  const beginDrag = (event, tokenId, sourceIndex) => {
    if (solved) {
      event.preventDefault();
      return;
    }
    dragRef.current = { tokenId, sourceIndex };
    skipClickRef.current = true;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(tokenId));
  };

  const finishDrag = () => {
    window.setTimeout(() => {
      skipClickRef.current = false;
      dragRef.current = null;
    }, 0);
  };

  const dropOnSlot = (event, targetIndex) => {
    event.preventDefault();
    const dragged = dragRef.current;
    if (!dragged) return;
    placeToken(dragged.tokenId, targetIndex, dragged.sourceIndex);
    dragRef.current = null;
  };

  const dropOnBank = (event) => {
    event.preventDefault();
    const dragged = dragRef.current;
    if (dragged?.sourceIndex >= 0) removeToken(dragged.sourceIndex);
    dragRef.current = null;
  };

  const handleHint = () => {
    if (solved || !tokens.length) return;
    const firstWord = tokens[0].text;
    const firstIsCorrect = slots[0] !== null && tokens[slots[0]]?.text === firstWord;
    let nextSlots = [...slots];
    if (!firstIsCorrect) {
      const candidates = tokens.filter((token) => token.text === firstWord);
      const hintedToken = candidates.find((token) => !slots.includes(token.id)) || candidates[0];
      const sourceIndex = nextSlots.indexOf(hintedToken.id);
      if (sourceIndex >= 0) nextSlots[sourceIndex] = null;
      nextSlots[0] = hintedToken.id;
    }
    setSlots(nextSlots);
    setLockedSlot(0);
    setHintUsed(true);
    setWrongSlots(new Set());
    setMessage(`The first word is “${firstWord}” (−3 points).`);
  };

  const handleCheck = () => {
    if (solved) return;
    if (slots.some((tokenId) => tokenId === null)) {
      setMessage("Place all the words first, then press Check.");
      return;
    }
    const incorrectPositions = new Set();
    slots.forEach((tokenId, index) => {
      if (tokens[tokenId]?.text !== tokens[index]?.text) incorrectPositions.add(index);
    });
    if (!incorrectPositions.size) {
      completeQuestion();
      return;
    }
    setWrongCount((previous) => previous + 1);
    setWrongSlots(incorrectPositions);
    setMessage("Not quite — the red words are in the wrong place. Try again!");
    playBeep(false);
  };

  const handleNext = () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (questionIndex + 1 >= questions.length) {
      setIsEndScreen(true);
      return;
    }
    loadQuestion(questions[questionIndex + 1], questionIndex + 1);
  };

  const handleCustomStart = () => {
    const list = customText.split("\n")
      .map((line) => line.trim())
      .filter((line) => line.split(/\s+/).length >= 3)
      .map((text) => ({ text, unit: 0 }));
    if (!list.length) {
      setCustomError("Enter at least one sentence with three or more words.");
      return;
    }
    setCustomError("");
    seenRef.current = new Set();
    setSelectedUnit("all");
    setCustomMode(true);
    setCustomList(list);
    startGame(shuffle(list).slice(0, 30));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetToBook = () => {
    setCustomError("");
    seenRef.current = new Set();
    startNewRound({ unit: "all", customMode: false, customList: [] });
  };

  const handleUnitChange = (event) => {
    const nextUnit = event.target.value;
    setCustomError("");
    startNewRound({ unit: nextUnit, customMode: false, customList: [] });
  };

  const handleRandomRound = () => {
    setCustomError("");
    startNewRound({ customMode: false, customList: [] });
  };

  const handleReplay = () => startGame(shuffle(questions));

  const handleReviewMissed = () => {
    const reviewRound = shuffle([...missedRef.current.entries()]
      .map(([text, unit]) => ({ text, unit, review: true })))
      .slice(0, ROUND_SIZE);
    if (reviewRound.length) startGame(reviewRound);
  };

  const handleMute = () => {
    setMuted((previous) => !previous);
  };

  const tokenText = (tokenId) => tokens[tokenId]?.text || "";
  const scene = getUnitScene(currentQuestion?.unit);
  const mistakeLabel = wrongCount === 1 ? "Mistake" : "Mistakes";
  const totalQuestions = questions.length;
  totalQuestionsRef.current = totalQuestions;
  const progressPercent = isEndScreen
    ? 100
    : totalQuestions
      ? ((questionIndex + (solved ? 1 : 0)) / totalQuestions) * 100
      : 0;
  const points = results.reduce((total, result) => total + result.points, 0);
  const totalPossiblePoints = Math.max(totalQuestions * 10, 1);
  const scorePercent = Math.min(1, points / totalPossiblePoints);
  const perfectCount = results.filter((result) => result.perfect).length;
  const starCount = scorePercent >= 0.9 ? 3 : scorePercent >= 0.65 ? 2 : 1;
  const medal = scorePercent >= 0.9 ? "Gold" : scorePercent >= 0.65 ? "Silver" : "Bronze";
  const endComment = perfectCount === totalQuestions
    ? "Perfect round! Every sentence was right first time."
    : scorePercent >= 0.9
      ? "Excellent! Your sentence building is very accurate."
      : scorePercent >= 0.65
        ? "Well done! Review the sentences where you lost points."
        : "Keep going! Play another round to improve your score.";

  return (
    <section className="sentence-builder" aria-label="IELTS Sentence Builder game">
      <header className="sentence-builder__header">
        <div>
          <div className="sentence-builder__titleRow">
            <h1>IELTS Sentence Builder</h1>
            <span className="sentence-builder__band">Band 4.0-5.0</span>
          </div>
          <p>Complete IELTS · Units 1-10</p>
        </div>
        <div className="sentence-builder__scores" aria-live="polite">
          <span className="sentence-builder__streak" aria-label={`${streak} perfect streak`}>
            <GameIcon name="flame" size={16} /> {streak}
          </span>
          <span className="sentence-builder__score" aria-label={`${points} points`}>
            <GameIcon name="star" size={16} filled /> {points}
          </span>
          <button
            type="button"
            className="sentence-builder__mute"
            aria-label={muted ? "Turn sound effects on" : "Turn sound effects off"}
            aria-pressed={!muted}
            onClick={handleMute}
          >
            <GameIcon name={muted ? "sound-off" : "sound"} size={18} />
          </button>
        </div>
      </header>

      <div className="sentence-builder__controls" role="group" aria-label="Round settings">
        <label htmlFor="sentence-builder-unit">Unit</label>
        <select
          id="sentence-builder-unit"
          value={selectedUnit}
          onChange={handleUnitChange}
          disabled={customMode}
        >
          {unitOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <label htmlFor="sentence-builder-timer">Timer</label>
        <select
          id="sentence-builder-timer"
          value={timerLimit}
          onChange={(event) => setTimerLimit(Number(event.target.value))}
        >
          {[0, 30, 45, 60, 90].map((seconds) => (
            <option key={seconds} value={seconds}>{seconds ? `${seconds}s` : "Off"}</option>
          ))}
        </select>
        <button type="button" className="sentence-builder__random" onClick={handleRandomRound}>
          <GameIcon name="shuffle" size={18} /> Random
        </button>
      </div>

      {isEndScreen ? (
        <section className="sentence-builder__card sentence-builder__end" aria-label="Round results">
          <div className="sentence-builder__stars" role="img" aria-label={`${starCount} stars`}>
            {[1, 2, 3].map((n) => (
              <GameIcon key={n} name="star" size={52} filled={n <= starCount} className={n <= starCount ? "is-on" : "is-off"} />
            ))}
          </div>
          <div className="sentence-builder__bigScore">
            {points}<span> pts</span>
          </div>
          <p className="sentence-builder__medal">{medal}</p>
          <div className="sentence-builder__stats">
            <span><b>{perfectCount}/{totalQuestions}</b>first try</span>
            <span><b><GameIcon name="flame" size={20} /> {bestStreak}</b>best streak</span>
          </div>
          <p className="sentence-builder__endComment">{endComment}</p>
          <RewardSummary reward={reward} status={rewardStatus} />
          <ul className="sentence-builder__reviewList">
            {results.map((result, index) => (
              <li key={`${result.text}-${index}`}>
                <span>{index + 1}. {result.text}</span>
                <b>
                  {result.points}
                  {result.perfect && <GameIcon name="sparkles" size={14} />}
                  {result.mistakes ? ` · ${result.mistakes} mistake${result.mistakes > 1 ? "s" : ""}` : ""}
                  {result.hintUsed && <> · <GameIcon name="bulb" size={14} /></>}
                </b>
              </li>
            ))}
          </ul>
          <div className="sentence-builder__endActions">
            <button type="button" className="sentence-builder__primary" onClick={handleRandomRound}>
              <GameIcon name="shuffle" size={18} /> New random round
            </button>
            <button type="button" className="sentence-builder__ghost" onClick={handleReplay}>
              <GameIcon name="replay" size={18} /> Replay this round
            </button>
            {missedSentences.size > 0 && (
              <button type="button" className="sentence-builder__ghost" onClick={handleReviewMissed}>
                <GameIcon name="notebook" size={18} /> Review missed ({missedSentences.size})
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          {timerLimit > 0 && (
            <div className={`sentence-builder__timer${timeLeft <= 10 ? " is-low" : ""}`} aria-label={`${timeLeft} seconds remaining`}>
              <div className="sentence-builder__timerTrack">
                <div
                  className="sentence-builder__timerFill"
                  style={{ width: `${Math.max(0, (timeLeft / timerLimit) * 100)}%` }}
                />
              </div>
              <span>{timeLeft}s</span>
            </div>
          )}
          <div
            className="sentence-builder__progress"
            role="progressbar"
            aria-label="Round progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progressPercent)}
          >
            <span style={{ width: `${progressPercent}%` }} />
          </div>
          <div className="sentence-builder__questionMeta">
            <span>Question {questionIndex + 1}/{totalQuestions}</span>
            <span>{wrongCount ? `${mistakeLabel}: ${wrongCount}` : ""}</span>
          </div>

          <section className="sentence-builder__card">
            <p className="sentence-builder__task">
              Put the words in the correct order. Drag and drop, or tap the words one by one.
              {currentQuestion && (
                <span className={`sentence-builder__unitBadge${currentQuestion.review ? " is-review" : ""}`}>
                  {currentQuestion.unit ? `Unit ${currentQuestion.unit}` : "Custom"}
                  {currentQuestion.review ? " · Review" : ""}
                </span>
              )}
            </p>
            <div className={`sentence-builder__scene${solved && answerFeedback?.perfect ? " is-win" : ""}`} aria-hidden="true">
              <span className="sentence-builder__sceneIcon"><GameIcon name={scene.icon} size={40} /></span>
              <span className="sentence-builder__sceneLabel">{scene.label}</span>
            </div>

            <div className="sentence-builder__label">Your answer</div>
            <div
              className="sentence-builder__answer"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const dragged = dragRef.current;
                if (dragged?.sourceIndex >= 0) removeToken(dragged.sourceIndex);
                dragRef.current = null;
              }}
            >
              {slots.map((tokenId, index) => (
                <div
                  key={index}
                  className={`sentence-builder__slot${tokenId === null ? "" : " is-filled"}${index === lockedSlot ? " is-locked" : ""}${wrongSlots.has(index) ? " is-wrong" : ""}${solved ? " is-correct" : ""}`}
                  aria-label={`Answer position ${index + 1}${tokenId === null ? ", empty" : `, ${tokenText(tokenId)}`}`}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => dropOnSlot(event, index)}
                >
                  {tokenId === null ? (
                    <span>{index + 1}</span>
                  ) : (
                    <button
                      type="button"
                      className="sentence-builder__tile sentence-builder__tile--placed"
                      draggable={!solved && index !== lockedSlot}
                      disabled={solved || index === lockedSlot}
                      aria-label={`Remove answer word ${tokenText(tokenId)}`}
                      onClick={() => handleSlotTokenClick(index)}
                      onDragStart={(event) => beginDrag(event, tokenId, index)}
                      onDragEnd={finishDrag}
                    >
                      {tokenText(tokenId)}
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="sentence-builder__label">Word cards</div>
            <div
              className="sentence-builder__bank"
              onDragOver={(event) => event.preventDefault()}
              onDrop={dropOnBank}
              aria-label="Word cards"
            >
              {tileOrder.filter((tokenId) => !slots.includes(tokenId)).map((tokenId) => (
                <button
                  key={tokenId}
                  type="button"
                  className="sentence-builder__tile"
                  draggable={!solved}
                  disabled={solved}
                  aria-label={`Add word ${tokenText(tokenId)}`}
                  onClick={() => handleBankTokenClick(tokenId)}
                  onDragStart={(event) => beginDrag(event, tokenId, -1)}
                  onDragEnd={finishDrag}
                >
                  {tokenText(tokenId)}
                </button>
              ))}
              {!tileOrder.some((tokenId) => !slots.includes(tokenId)) && (
                <span className="sentence-builder__bankEmpty">All cards used</span>
              )}
            </div>

            <div className={`sentence-builder__message${message ? " has-message" : ""}${wrongSlots.size ? " is-error" : ""}${solved && answerFeedback && !answerFeedback.timedOut ? " is-success" : ""}`} role="status" aria-live="polite">
              {message && <span>{message}</span>}
              {answerFeedback && (
                <>
                  <div className={`sentence-builder__praise${answerFeedback.timedOut ? " is-timeout" : ""}`}>
                    {answerFeedback.timedOut
                      ? "Time’s up! Here is the answer. +0"
                      : <><GameIcon name={answerFeedback.perfect ? "sparkles" : "check-circle"} size={20} /> {answerFeedback.praise} +{answerFeedback.points}</>}
                    {answerFeedback.bonus > 0 && <small> · <GameIcon name="flame" size={14} /> streak +{answerFeedback.bonus}</small>}
                    {answerFeedback.speedBonus > 0 && <small> · <GameIcon name="bolt" size={14} /> speed +{answerFeedback.speedBonus}</small>}
                  </div>
                  <div className="sentence-builder__correctSentence">
                    {tokens.map((token, index) => (
                      <React.Fragment key={token.id}>
                        {index > 0 ? " " : ""}
                        <button
                          type="button"
                          className={activeSpokenWord === index ? "is-speaking" : ""}
                          aria-label={`Speak ${token.text}`}
                          onClick={() => speak(token.text, 0.75)}
                        >
                          {token.text}
                        </button>
                      </React.Fragment>
                    ))}
                  </div>
                  {answerFeedback.ipa && <div className="sentence-builder__ipa">/{answerFeedback.ipa}/</div>}
                  <div className="sentence-builder__wordInfo">
                    {activeSpokenWord >= 0 && tokens[activeSpokenWord] ? (
                      <><b>{tokens[activeSpokenWord].text.replace(/[.,?!]/g, "")}</b> {IPA[normalizeWord(tokens[activeSpokenWord].text)] ? `/${IPA[normalizeWord(tokens[activeSpokenWord].text)]}/` : ""}</>
                    ) : "Tap any word to hear it."}
                  </div>
                  <div className="sentence-builder__speechControls">
                    <button type="button" className="sentence-builder__ghost" onClick={() => speak(currentQuestion.text, 0.9)}>
                      <GameIcon name="sound" size={18} /> Normal
                    </button>
                    <button type="button" className="sentence-builder__ghost" onClick={() => speak(currentQuestion.text, 0.55)}>
                      <GameIcon name="clock" size={18} /> Slow
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="sentence-builder__actions">
              {!solved ? (
                <>
                  <button
                    type="button"
                    className="sentence-builder__ghost"
                    disabled={hintUsed}
                    onClick={handleHint}
                  >
                    <GameIcon name="bulb" size={18} /> Hint
                  </button>
                  <button
                    type="button"
                    className="sentence-builder__ghost"
                    onClick={() => {
                      setSlots((previous) => previous.map((tokenId, index) => (
                        index === lockedSlot ? tokenId : null
                      )));
                      updateMisses();
                    }}
                  >
                    <GameIcon name="replay" size={18} /> Reset
                  </button>
                  <button type="button" className="sentence-builder__primary" onClick={handleCheck}>
                    <GameIcon name="check" size={18} strokeWidth={2.6} /> Check
                  </button>
                </>
              ) : (
                <button type="button" className="sentence-builder__next" onClick={handleNext}>
                  {questionIndex === totalQuestions - 1
                    ? <>See results <GameIcon name="trophy" size={18} /></>
                    : <>Next <GameIcon name="arrow-right" size={18} /></>}
                </button>
              )}
            </div>
          </section>
        </>
      )}

      <details className="sentence-builder__teacherTools">
        <summary><GameIcon name="gear" size={16} /> Teacher: use your own sentences</summary>
        <p>Enter one sentence per line (at least three words). These replace the book sentences for this session.</p>
        <textarea
          aria-label="Custom sentences"
          value={customText}
          onChange={(event) => setCustomText(event.target.value)}
          placeholder="She plays tennis every day."
        />
        {customError && <p className="sentence-builder__customError" role="alert">{customError}</p>}
        <div className="sentence-builder__actions">
          <button type="button" className="sentence-builder__primary" onClick={handleCustomStart}>
            Use these &amp; start
          </button>
          <button type="button" className="sentence-builder__ghost" onClick={handleResetToBook}>
            Back to book sentences
          </button>
        </div>
      </details>

      <div className="sentence-builder__confetti" aria-hidden="true">
        {confettiPieces.map((piece) => (
          <span
            key={piece.id}
            className={`sentence-builder__piece sentence-builder__piece--${piece.shape}`}
            style={{
              "--piece-color": piece.color,
              left: `calc(50% + ${piece.x}px)`,
              top: `calc(42% + ${piece.y}px)`,
              "--confetti-x": `${piece.x}px`,
              "--confetti-y": `${piece.y}px`,
              "--confetti-rotation": `${piece.rotation}deg`,
              animationDelay: `${piece.delay}ms`,
            }}
          />
        ))}
      </div>
    </section>
  );
};

export default IeltsSentenceBuilder;
