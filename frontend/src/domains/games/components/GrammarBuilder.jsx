import React, { useMemo, useState } from "react";
import VocabGameShell from "./VocabGameShell";
import { GATEWAY_B1_GRAMMAR_UNITS } from "../gatewayB1GrammarData";
import { pickWords, speakWord } from "../vocabGameUtils";
import { checkSentence, toWordTiles } from "../grammarUtils";
import GameIcon from "../ui/GameIcon";
import { sentenceArt } from "../wordArt";

const SENTENCES_PER_ROUND = 10;
const MISSES_BEFORE_ANSWER = 2;

const BuilderRound = ({ band, sentences, onFinish }) => {
  const round = useMemo(
    () => pickWords(sentences, SENTENCES_PER_ROUND).map((entry) => ({ entry, tiles: toWordTiles(entry.text) })),
    [sentences]
  );
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState([]); // id các thẻ từ đã đặt, theo thứ tự
  const [misses, setMisses] = useState(0);
  const [helped, setHelped] = useState(false);
  const [wrongAt, setWrongAt] = useState(() => new Set());
  const [state, setState] = useState("building"); // building | solved | shown
  const [score, setScore] = useState(0);

  const current = round[index];
  if (!current) return null;
  const { entry, tiles } = current;
  const textOf = (id) => tiles.find((tile) => tile.id === id)?.text || "";
  const done = state !== "building";
  const full = placed.length === tiles.length;

  const place = (id) => {
    if (done || placed.includes(id)) return;
    setWrongAt(new Set());
    setPlaced([...placed, id]);
  };

  const remove = (position) => {
    if (done) return;
    setWrongAt(new Set());
    setPlaced(placed.filter((_, i) => i !== position));
  };

  const check = () => {
    const result = checkSentence(entry.text, placed.map(textOf));
    if (result.correct) {
      setState("solved");
      if (!misses && !helped) setScore((value) => value + 1);
      speakWord(entry.text, 0.85);
      return;
    }
    setMisses((value) => value + 1);
    setWrongAt(new Set(result.wrongPositions));
  };

  // Gợi ý: giữ phần đầu đã đúng rồi đặt thêm từ tiếp theo.
  const hint = () => {
    if (done) return;
    const words = entry.text.split(" ");
    let correctPrefix = 0;
    while (correctPrefix < placed.length && textOf(placed[correctPrefix]) === words[correctPrefix]) correctPrefix += 1;
    const kept = placed.slice(0, correctPrefix);
    const nextTile = tiles.find((tile) => tile.text === words[correctPrefix] && !kept.includes(tile.id));
    setHelped(true);
    setWrongAt(new Set());
    if (nextTile) setPlaced([...kept, nextTile.id]);
  };

  const showAnswer = () => {
    setState("shown");
    setWrongAt(new Set());
    speakWord(entry.text, 0.85);
  };

  const next = () => {
    if (index + 1 >= round.length) {
      onFinish({ correct: score, total: round.length });
      return;
    }
    setIndex(index + 1);
    setPlaced([]);
    setMisses(0);
    setHelped(false);
    setWrongAt(new Set());
    setState("building");
  };

  return (
    <>
      <div className="vocab-progress" role="progressbar" aria-label="Round progress" aria-valuemin={0} aria-valuemax={round.length} aria-valuenow={index + (done ? 1 : 0)}>
        <span style={{ width: `${((index + (done ? 1 : 0)) / round.length) * 100}%` }} />
      </div>
      <p className="vocab-game__counter">Sentence {index + 1}/{round.length} · Score {score}</p>

      <div className="vocab-spell__clue vocab-spell__clue--grammar">
        <div className="vocab-art-row">
          {sentenceArt(band, entry.text).map((picture) => (
            <img key={picture.word} className="vocab-art vocab-art--large" src={picture.src} alt="" draggable="false" data-testid={`art-${picture.word}`} />
          ))}
        </div>
        <div className="grammar__text">
          <small className="grammar__point">{entry.point}</small>
          <b className="grammar__meaning">{entry.vi}</b>
        </div>
      </div>

      <div className={`grammar__answer${wrongAt.size ? " is-wrong" : ""}${state === "solved" ? " is-solved" : ""}`} role="group" aria-label="Your sentence">
        {placed.length === 0 && state !== "shown" && <span className="grammar__placeholder">Tap the words in order</span>}
        {state === "shown"
          ? <b>{entry.text}</b>
          : placed.map((id, position) => (
            <button key={id} type="button" className={`grammar__word${wrongAt.has(position) ? " is-miss" : ""}`} disabled={done} onClick={() => remove(position)} aria-label={`Remove ${textOf(id)}`}>
              {textOf(id)}
            </button>
          ))}
      </div>

      {!done && (
        <div className="grammar__bank" role="group" aria-label="Word cards">
          {tiles.filter((tile) => !placed.includes(tile.id)).map((tile) => (
            <button key={tile.id} type="button" className="grammar__word" onClick={() => place(tile.id)}>
              {tile.text}
            </button>
          ))}
        </div>
      )}

      {!done && (
        <div className="vocab-game__actions">
          <button type="button" className="vocab-game__ghost" onClick={hint}><GameIcon name="bulb" size={18} /> Hint</button>
          <button type="button" className="vocab-game__ghost" onClick={() => { setPlaced([]); setWrongAt(new Set()); }}><GameIcon name="replay" size={18} /> Reset</button>
          {misses >= MISSES_BEFORE_ANSWER && (
            <button type="button" className="vocab-game__ghost" onClick={showAnswer}>Show answer</button>
          )}
          <button type="button" className="vocab-game__primary" onClick={check} disabled={!full}><GameIcon name="check" size={18} strokeWidth={2.8} /> Check</button>
        </div>
      )}

      {(done || wrongAt.size > 0) && (
        <div className="vocab-quiz__feedback" role="status">
          <p className={`vocab-quiz__verdict ${state === "solved" ? "is-right" : "is-miss"}`}>
            <GameIcon name={state === "solved" ? "check-circle" : "x-circle"} size={20} />
            {state === "solved" ? "Correct!" : state === "shown" ? "Here is the answer." : "Not yet. Tap a red word to move it."}
          </p>
          <p>Ngữ pháp: {entry.tip}</p>
          {done && (
            <button type="button" className="vocab-game__primary" onClick={next}>
              {index + 1 >= round.length
                ? <>See results <GameIcon name="trophy" size={18} /></>
                : <>Next <GameIcon name="arrow-right" size={18} /></>}
            </button>
          )}
        </div>
      )}
    </>
  );
};

const GrammarBuilder = ({ gameId = "gwb1-grammar", band = "gwb1", label, units = GATEWAY_B1_GRAMMAR_UNITS }) => (
  <VocabGameShell
    gameId={gameId}
    band={band}
    label={label}
    units={units}
    title="Grammar Builder"
    intro="Put the words in order to make a correct sentence. Learn one grammar point at a time."
    renderGame={({ key, words, onFinish }) => <BuilderRound key={key} band={band} sentences={words} onFinish={onFinish} />}
  />
);

export default GrammarBuilder;
