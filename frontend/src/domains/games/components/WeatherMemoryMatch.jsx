import React, { useEffect, useRef, useState } from "react";
import sunnyImage from "../assets/weather-memory-match/sunny.jpg";
import sunnyFullImage from "../assets/weather-memory-match/sunny_full.png";
import rainyImage from "../assets/weather-memory-match/rainy.jpg";
import rainyFullImage from "../assets/weather-memory-match/rainy_full.png";
import cloudyImage from "../assets/weather-memory-match/cloudy.jpg";
import cloudyFullImage from "../assets/weather-memory-match/cloudy_full.png";
import windyImage from "../assets/weather-memory-match/windy.jpg";
import windyFullImage from "../assets/weather-memory-match/windy_full.png";
import snowyImage from "../assets/weather-memory-match/snowy.jpg";
import snowyFullImage from "../assets/weather-memory-match/snowy_full.png";
import stormyImage from "../assets/weather-memory-match/stormy.jpg";
import stormyFullImage from "../assets/weather-memory-match/stormy_full.png";
import { useGameReward } from "../rewards/useGameReward";
import RewardSummary from "../rewards/RewardSummary";
import GameIcon from "../ui/GameIcon";
import "./WeatherMemoryMatch.css";

export const WEATHER_WORDS = ["sunny", "rainy", "cloudy", "windy", "snowy", "stormy"];

const WEATHER_IMAGES = {
  sunny: { card: sunnyImage, full: sunnyFullImage },
  rainy: { card: rainyImage, full: rainyFullImage },
  cloudy: { card: cloudyImage, full: cloudyFullImage },
  windy: { card: windyImage, full: windyFullImage },
  snowy: { card: snowyImage, full: snowyFullImage },
  stormy: { card: stormyImage, full: stormyFullImage },
};

const TEAMS = ["Team Sun", "Team Rain"];
const CONFETTI_COLORS = ["#ffc928", "#f2711c", "#3b5bdb", "#2fa36b", "#29b6f6"];

const shuffleCards = (cards) => {
  const shuffled = [...cards];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

export const createWeatherDeck = (mode = "word") => shuffleCards(
  WEATHER_WORDS.flatMap((word) => [
    { id: `${word}-picture`, word, kind: "picture" },
    { id: `${word}-${mode === "word" ? "word" : "picture-match"}`, word, kind: mode === "word" ? "word" : "picture" },
  ])
);

const createDeckForMode = (mode) => createWeatherDeck(mode);

const WeatherMemoryMatch = () => {
  const [mode, setMode] = useState("word");
  const [deck, setDeck] = useState(() => createDeckForMode("word"));
  const [flippedCards, setFlippedCards] = useState([]);
  const [missedCards, setMissedCards] = useState([]);
  const [matchedWords, setMatchedWords] = useState(() => new Set());
  const [matchedTeams, setMatchedTeams] = useState({});
  const [scores, setScores] = useState([0, 0]);
  const [team, setTeam] = useState(0);
  const [foundPairs, setFoundPairs] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [matchedWord, setMatchedWord] = useState(null);
  const [showMatch, setShowMatch] = useState(false);
  const [showWinner, setShowWinner] = useState(false);
  const { reward, status: rewardStatus, report: reportReward, reset: resetReward } = useGameReward("weather-memory-match");
  const openCardsRef = useRef([]);
  const lockedRef = useRef(false);
  const timersRef = useRef(new Set());
  const audioContextRef = useRef(null);
  const continueButtonRef = useRef(null);
  const playAgainButtonRef = useRef(null);
  const confettiCanvasRef = useRef(null);

  const schedule = (callback, delay) => {
    const timerId = window.setTimeout(() => {
      timersRef.current.delete(timerId);
      callback();
    }, delay);
    timersRef.current.add(timerId);
  };

  const clearScheduledActions = () => {
    timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    timersRef.current.clear();
  };

  const speakWord = (word) => {
    if (!soundOn || !("speechSynthesis" in window)) return;
    const Utterance = window.SpeechSynthesisUtterance;
    if (!Utterance) return;
    window.speechSynthesis.cancel();
    const utterance = new Utterance(word);
    utterance.lang = "en-US";
    utterance.rate = 0.8;
    window.speechSynthesis.speak(utterance);
  };

  const playTone = (frequencies, duration = 0.12) => {
    if (!soundOn) return;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;
    if (!audioContextRef.current) audioContextRef.current = new AudioContextConstructor();
    const context = audioContextRef.current;
    if (context.state === "suspended") void context.resume();

    frequencies.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      const startAt = context.currentTime + index * duration;
      gain.gain.setValueAtTime(0.18, startAt);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration * 1.6);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + duration * 1.7);
    });
  };

  const startNewGame = (nextMode = mode) => {
    clearScheduledActions();
    lockedRef.current = false;
    openCardsRef.current = [];
    setMode(nextMode);
    setDeck(createDeckForMode(nextMode));
    setFlippedCards([]);
    setMissedCards([]);
    setMatchedWords(new Set());
    setMatchedTeams({});
    setScores([0, 0]);
    setTeam(0);
    setFoundPairs(0);
    setMatchedWord(null);
    setShowMatch(false);
    setShowWinner(false);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  };

  const flipCard = (index) => {
    const card = deck[index];
    if (lockedRef.current || matchedWords.has(card.word) || openCardsRef.current.includes(index)) return;

    const opened = [...openCardsRef.current, index];
    openCardsRef.current = opened;
    setFlippedCards(opened);
    playTone([520]);
    if (card.kind === "word") speakWord(card.word);
    if (opened.length < 2) return;

    lockedRef.current = true;
    const [firstIndex, secondIndex] = opened;
    const firstCard = deck[firstIndex];
    const secondCard = deck[secondIndex];

    if (firstCard.word === secondCard.word) {
      schedule(() => {
        setMatchedWords((previous) => new Set([...previous, firstCard.word]));
        setMatchedTeams((previous) => ({ ...previous, [firstCard.word]: team }));
        setScores((previous) => previous.map((score, index) => (
          index === team ? score + 1 : score
        )));
        setFoundPairs((previous) => previous + 1);
        setMatchedWord(firstCard.word);
        setShowMatch(true);
        playTone([660, 880, 1100]);
        speakWord(firstCard.word);
        openCardsRef.current = [];
      }, 600);
      return;
    }

    schedule(() => {
      setMissedCards([firstIndex, secondIndex]);
      playTone([300, 220], 0.15);
    }, 700);
    schedule(() => {
      setFlippedCards((previous) => previous.filter(
        (cardIndex) => cardIndex !== firstIndex && cardIndex !== secondIndex
      ));
      setMissedCards([]);
      openCardsRef.current = [];
      lockedRef.current = false;
      setTeam((previous) => 1 - previous);
    }, 1500);
  };

  const continueAfterMatch = () => {
    setShowMatch(false);
    setMatchedWord(null);
    lockedRef.current = false;
    if (foundPairs >= WEATHER_WORDS.length) setShowWinner(true);
  };

  const toggleSound = () => {
    setSoundOn((previous) => {
      if (previous && "speechSynthesis" in window) window.speechSynthesis.cancel();
      return !previous;
    });
  };

  useEffect(() => {
    if (showMatch) continueButtonRef.current?.focus();
  }, [showMatch]);

  useEffect(() => {
    if (showWinner) playAgainButtonRef.current?.focus();
  }, [showWinner]);

  useEffect(() => {
    if (showWinner) reportReward({ correct: WEATHER_WORDS.length, total: WEATHER_WORDS.length });
    else resetReward();
  }, [showWinner, reportReward, resetReward]);

  useEffect(() => {
    if (!showWinner || !confettiCanvasRef.current) return undefined;
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return undefined;

    const canvas = confettiCanvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return undefined;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.hidden = false;

    const particles = Array.from({ length: 140 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height,
      speed: 2 + Math.random() * 4,
      size: 6 + Math.random() * 8,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * 6,
    }));
    let frame = 0;
    let animationId;
    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((particle) => {
        particle.y += particle.speed;
        particle.rotation += 0.1;
        context.fillStyle = particle.color;
        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.fillRect(-particle.size / 2, -particle.size / 4, particle.size, particle.size / 2);
        context.restore();
      });
      frame += 1;
      if (frame < 220) animationId = window.requestAnimationFrame(draw);
      else canvas.hidden = true;
    };
    animationId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animationId);
      context.clearRect(0, 0, canvas.width, canvas.height);
      canvas.hidden = true;
    };
  }, [showWinner]);

  useEffect(() => () => {
    clearScheduledActions();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const winnerTitle = scores[0] === scores[1]
    ? "It’s a tie!"
    : `${TEAMS[scores[0] > scores[1] ? 0 : 1]} wins!`;

  return (
    <section className="weather-memory" aria-label="Weather Memory Match game">
      <header className="weather-memory__header">
        <div>
          <span className="weather-memory__eyebrow"><GameIcon name="cloud" size={14} /> ORANGE · STARTERS</span>
          <h1>Weather <span>Memory</span> Match</h1>
          <p>Match a picture with its word. Say each weather word aloud.</p>
        </div>
        <div className="weather-memory__controls" role="group" aria-label="Game controls">
          <button
            type="button"
            className={`weather-memory__button${mode === "word" ? " is-selected" : ""}`}
            aria-pressed={mode === "word"}
            onClick={() => startNewGame("word")}
          >
            Picture + Word
          </button>
          <button
            type="button"
            className={`weather-memory__button${mode === "picture" ? " is-selected" : ""}`}
            aria-pressed={mode === "picture"}
            onClick={() => startNewGame("picture")}
          >
            Picture + Picture
          </button>
          <button
            type="button"
            className="weather-memory__button"
            aria-pressed={soundOn}
            onClick={toggleSound}
          >
            <GameIcon name={soundOn ? "sound" : "sound-off"} size={18} /> {soundOn ? "Sound on" : "Sound off"}
          </button>
          <button
            type="button"
            className="weather-memory__button weather-memory__button--new"
            onClick={() => startNewGame()}
          >
            <GameIcon name="replay" size={18} /> New game
          </button>
        </div>
      </header>

      <section className="weather-memory__score" aria-label="Team scores" aria-live="polite">
        {TEAMS.map((name, index) => (
          <div
            key={name}
            className={`weather-memory__team weather-memory__team--${index === 0 ? "sun" : "rain"}${team === index ? " is-turn" : ""}`}
          >
            <span className="weather-memory__teamName">{name}</span>
            <span className="weather-memory__points">{scores[index]}</span>
          </div>
        ))}
        <div className="weather-memory__turn">
          Turn
          <strong>{TEAMS[team]}</strong>
        </div>
      </section>

      <div className="weather-memory__board" role="group" aria-label="Weather memory cards">
        {deck.map((card, index) => {
          const isFlipped = flippedCards.includes(index) || matchedWords.has(card.word);
          const isMatched = matchedWords.has(card.word);
          return (
            <button
              key={card.id}
              type="button"
              className={`weather-memory__card${isFlipped ? " is-flipped" : ""}${isMatched ? ` is-matched weather-memory__card--team${matchedTeams[card.word]}` : ""}${missedCards.includes(index) ? " is-missed" : ""}`}
              aria-label={`Card ${index + 1}, ${isFlipped ? `${card.word}, ${card.kind === "word" ? "word" : "picture"}` : "hidden"}`}
              aria-pressed={isFlipped}
              disabled={isMatched}
              onClick={() => flipCard(index)}
            >
              <span className="weather-memory__cardInner">
                <span className="weather-memory__cardFace weather-memory__cardBack">
                  <span>{index + 1}</span>
                </span>
                <span className="weather-memory__cardFace weather-memory__cardFront">
                  {card.kind === "picture" ? (
                    <img src={WEATHER_IMAGES[card.word].card} alt={card.word} />
                  ) : (
                    <span className="weather-memory__word">{card.word}</span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <footer className="weather-memory__footer">
        <span>Match a pair to score and keep your turn. Miss and the turn changes.</span>
        <span className="weather-memory__wordList">{WEATHER_WORDS.join(" · ")}</span>
      </footer>

      {showMatch && matchedWord && (
        <div className="weather-memory__overlay">
          <section className="weather-memory__dialog" role="dialog" aria-modal="true" aria-labelledby="weather-match-title">
            <img src={WEATHER_IMAGES[matchedWord].full} alt={matchedWord} />
            <h2 id="weather-match-title">{matchedWord}!</h2>
            <p>Great match. Say the word together.</p>
            <div className="weather-memory__dialogActions">
              <button type="button" className="weather-memory__button" onClick={() => speakWord(matchedWord)}>
                <GameIcon name="sound" size={18} /> Listen again
              </button>
              <button
                type="button"
                className="weather-memory__button weather-memory__button--new"
                ref={continueButtonRef}
                onClick={continueAfterMatch}
              >
                Continue
              </button>
            </div>
          </section>
        </div>
      )}

      {showWinner && (
        <div className="weather-memory__overlay">
          <section className="weather-memory__dialog weather-memory__dialog--winner" role="dialog" aria-modal="true" aria-labelledby="weather-winner-title">
            <span className="weather-memory__winnerIcon" aria-hidden="true"><GameIcon name="trophy" size={52} /></span>
            <h2 id="weather-winner-title">{winnerTitle}</h2>
            <p>Team Sun {scores[0]} – {scores[1]} Team Rain</p>
            <RewardSummary reward={reward} status={rewardStatus} />
            <button
              type="button"
              className="weather-memory__button weather-memory__button--new"
              ref={playAgainButtonRef}
              onClick={() => startNewGame()}
            >
              <GameIcon name="replay" size={18} /> Play again
            </button>
          </section>
        </div>
      )}

      <canvas ref={confettiCanvasRef} className="weather-memory__confetti" hidden aria-hidden="true" />
    </section>
  );
};

export default WeatherMemoryMatch;
