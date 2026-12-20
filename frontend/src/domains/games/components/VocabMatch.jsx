import React, { useMemo, useState } from "react";
import VocabGameShell from "./VocabGameShell";
import WordPicture from "./WordPicture";
import { wordArt } from "../wordArt";
import GameIcon from "../ui/GameIcon";
import { pickWords, shuffle, speakWord } from "../vocabGameUtils";

const PAIRS_PER_ROUND = 10;

const MatchRound = ({ band, words, onFinish }) => {
  const pairs = useMemo(() => pickWords(words, PAIRS_PER_ROUND), [words]);
  const rightOrder = useMemo(() => shuffle(pairs.map((item) => item.word)), [pairs]);
  const [selected, setSelected] = useState(null);
  const [matched, setMatched] = useState(() => new Set());
  const [wrong, setWrong] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [missed, setMissed] = useState(() => new Set());

  const chooseLeft = (word) => {
    if (matched.has(word)) return;
    setSelected(word);
    setWrong(null);
    speakWord(word);
  };

  const chooseRight = (word) => {
    if (matched.has(word) || !selected) return;
    if (selected === word) {
      const next = new Set(matched).add(word);
      setMatched(next);
      setSelected(null);
      if (next.size === pairs.length) {
        const total = pairs.length;
        onFinish({
          correct: Math.max(0, total - mistakes),
          total,
          results: pairs.map((item) => ({ word: item.word, correct: !missed.has(item.word) })),
        });
      }
      return;
    }
    setMistakes((value) => value + 1);
    setMissed((previous) => new Set(previous).add(selected));
    setWrong(word);
    window.setTimeout(() => setWrong(null), 500);
  };

  const meaningOf = (word) => pairs.find((item) => item.word === word)?.vi;
  // Có tranh: từ tiếng Anh xếp hàng ở trên, tranh to bên dưới. Không có tranh: hai cột như cũ.
  const pictured = pairs.some((item) => wordArt(band, item.word));

  return (
    <>
      <p className="vocab-game__hint"><GameIcon name="sound" size={18} /> {pictured ? "Tap an English word, then tap its picture." : "Tap an English word, then tap its Vietnamese meaning."} You will hear the word.</p>
      <div className={pictured ? "vocab-pairs" : "vocab-match"}>
        <ul className={pictured ? "vocab-pairs__words" : "vocab-match__col"} aria-label="English words">
          {pairs.map((item) => (
            <li key={item.word}>
              <button
                type="button"
                className={`vocab-card${selected === item.word ? " is-selected" : ""}${matched.has(item.word) ? " is-matched" : ""}`}
                disabled={matched.has(item.word)}
                onClick={() => chooseLeft(item.word)}
              >
                {item.word}
                {matched.has(item.word) && <GameIcon name="check" size={18} strokeWidth={3} />}
              </button>
            </li>
          ))}
        </ul>
        <ul className={pictured ? "vocab-pairs__pictures" : "vocab-match__col"} aria-label="Vietnamese meanings">
          {rightOrder.map((word) => (
            <li key={word}>
              <button
                type="button"
                className={`vocab-card${pictured ? " vocab-picture" : ""}${matched.has(word) ? " is-matched" : ""}${wrong === word ? " is-wrong" : ""}`}
                disabled={matched.has(word)}
                onClick={() => chooseRight(word)}
              >
                {pictured && <WordPicture band={band} word={word} size="card" />}
                <span>{meaningOf(word)}</span>
                {matched.has(word) && <GameIcon name="check" size={18} strokeWidth={3} />}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="vocab-game__counter">{matched.size}/{pairs.length} matched · {mistakes} mistakes</p>
    </>
  );
};

const VocabMatch = ({ band = "ix35" }) => (
  <VocabGameShell
    gameId={`${band}-vocab-match`}
    band={band}
    title="Word Match"
    intro="Match each English word with its Vietnamese meaning."
    renderGame={({ key, words, onFinish }) => <MatchRound key={key} band={band} words={words} onFinish={onFinish} />}
  />
);

export default VocabMatch;
