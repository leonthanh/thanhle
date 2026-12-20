import React, { useMemo, useState } from "react";
import VocabGameShell from "./VocabGameShell";
import WordPicture from "./WordPicture";
import GameIcon from "../ui/GameIcon";
import { isSpellingCorrect, pickWords, speakWord, toLetterTiles } from "../vocabGameUtils";

const WORDS_PER_ROUND = 10;

const ScrambleRound = ({ band, words, onFinish }) => {
  const round = useMemo(
    () => pickWords(words, WORDS_PER_ROUND).map((entry) => ({ entry, tiles: toLetterTiles(entry.word) })),
    [words]
  );
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState([]); // mảng id ô chữ đã đặt
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState(false);
  const [shake, setShake] = useState(false);
  const [cleanCount, setCleanCount] = useState(0);
  const [results, setResults] = useState([]);

  const { entry, tiles } = round[index] || {};
  if (!entry) return null;

  const letterOf = (id) => tiles.find((tile) => tile.id === id)?.letter || "";

  const place = (id) => {
    if (solved || placed.includes(id)) return;
    const next = [...placed, id];
    setPlaced(next);
    if (next.length !== tiles.length) return;
    if (isSpellingCorrect(entry.word, next.map(letterOf))) {
      setSolved(true);
      if (mistakes === 0) setCleanCount((value) => value + 1);
      setResults((previous) => [...previous, { word: entry.word, correct: mistakes === 0 }]);
      speakWord(entry.word);
    } else {
      setMistakes((value) => value + 1);
      setShake(true);
      window.setTimeout(() => {
        setShake(false);
        setPlaced([]);
      }, 600);
    }
  };

  const remove = (position) => {
    if (solved) return;
    setPlaced((current) => current.filter((_, i) => i !== position));
  };

  const next = () => {
    if (index + 1 >= round.length) {
      onFinish({ correct: cleanCount, total: round.length, results });
      return;
    }
    setIndex(index + 1);
    setPlaced([]);
    setMistakes(0);
    setSolved(false);
  };

  const slotCount = tiles.length;
  return (
    <>
      <p className="vocab-game__counter">Word {index + 1}/{round.length} · {cleanCount} perfect</p>
      <div className="vocab-spell__clue">
        <WordPicture band={band} word={entry.word} />
        <b>{entry.vi}</b>
        <span>{entry.definition}</span>
        <button type="button" className="vocab-game__ghost" onClick={() => speakWord(entry.word)} aria-label="Listen to the word"><GameIcon name="sound" size={18} /> Listen</button>
      </div>
      <div className={`vocab-spell__slots${shake ? " is-shake" : ""}${solved ? " is-solved" : ""}`} aria-label="Your answer">
        {Array.from({ length: slotCount }, (_, i) => (
          <button
            key={i}
            type="button"
            className="vocab-tile vocab-tile--slot"
            onClick={() => remove(i)}
            disabled={placed[i] === undefined || solved}
            aria-label={placed[i] === undefined ? `Empty letter ${i + 1}` : `Remove letter ${letterOf(placed[i])}`}
          >
            {placed[i] === undefined ? "" : letterOf(placed[i])}
          </button>
        ))}
      </div>
      <div className="vocab-spell__tiles" aria-label="Letters">
        {tiles.map((tile) => (
          <button key={tile.id} type="button" className="vocab-tile" disabled={placed.includes(tile.id) || solved} onClick={() => place(tile.id)}>
            {tile.letter}
          </button>
        ))}
      </div>
      {solved && (
        <div className="vocab-quiz__feedback" role="status">
          <p className="vocab-quiz__verdict is-right"><GameIcon name="check-circle" size={20} /> {entry.word}</p>
          <p><i>{entry.example}</i></p>
          <button type="button" className="vocab-game__primary" onClick={next}>
            {index + 1 >= round.length ? <>See results <GameIcon name="trophy" size={18} /></> : <>Next <GameIcon name="arrow-right" size={18} /></>}
          </button>
        </div>
      )}
    </>
  );
};

const SpellingScramble = ({ band = "ix35" }) => (
  <VocabGameShell
    gameId={`${band}-spelling`}
    band={band}
    title="Spelling Scramble"
    intro="Put the letters in order to spell the word. Use the Vietnamese clue and listen to the sound."
    renderGame={({ key, words, onFinish }) => <ScrambleRound key={key} band={band} words={words} onFinish={onFinish} />}
  />
);

export default SpellingScramble;
