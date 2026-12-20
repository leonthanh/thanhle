import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { DEFAULT_BAND, getBand, getBandWords } from "../vocabBands";
import { canEarnXp, fetchDueMistakes, logMistakes } from "../rewards/progressApi";
import { useGameReward } from "../rewards/useGameReward";
import RewardSummary from "../rewards/RewardSummary";
import Confetti from "./Confetti";
import WordPicture from "./WordPicture";
import GameIcon from "../ui/GameIcon";
import { mistakeKey, pickWords, shuffle, speakWord } from "../vocabGameUtils";
import "./VocabGames.css";

const REVIEW_SIZE = 10;

// Ôn các từ đã làm sai theo lịch Leitner: nhìn nghĩa tiếng Việt, chọn từ tiếng Anh đúng.
const MistakeReview = ({ band = DEFAULT_BAND }) => {
  const { id: bandId } = getBand(band);
  const allWords = useMemo(() => getBandWords(bandId), [bandId]);
  const wordByKey = useMemo(
    () => new Map(allWords.map((entry) => [mistakeKey(entry.word, bandId), entry])),
    [allWords, bandId]
  );
  const [state, setState] = useState("loading"); // loading | empty | playing | done | error | locked
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [results, setResults] = useState([]);
  const { reward, status, report, reset } = useGameReward(`${bandId}-mistake-review`);

  const load = useCallback(async () => {
    reset();
    setIndex(0);
    setChosen(null);
    setResults([]);
    if (!canEarnXp()) {
      setState("locked");
      return;
    }
    setState("loading");
    try {
      const { items } = await fetchDueMistakes(REVIEW_SIZE, bandId);
      const entries = items.map((item) => wordByKey.get(item.key)).filter(Boolean);
      if (!entries.length) {
        setState("empty");
        return;
      }
      setQueue(
        entries.map((entry) => ({
          entry,
          options: shuffle([
            entry.word,
            ...pickWords(allWords.filter((w) => w.word !== entry.word), 3).map((w) => w.word),
          ]),
        }))
      );
      setState("playing");
    } catch {
      setState("error");
    }
  }, [reset, bandId, wordByKey, allWords]);

  useEffect(() => {
    load();
  }, [load]);

  const current = queue[index];
  const answered = chosen !== null;
  const correctCount = useMemo(() => results.filter((r) => r.correct).length, [results]);

  const choose = (option) => {
    if (answered || !current) return;
    setChosen(option);
    setResults((previous) => [...previous, { word: current.entry.word, correct: option === current.entry.word }]);
    speakWord(current.entry.word);
  };

  const next = () => {
    if (index + 1 < queue.length) {
      setIndex(index + 1);
      setChosen(null);
      return;
    }
    setState("done");
    report({ correct: correctCount, total: queue.length });
    Promise.resolve(logMistakes(results.map((r) => ({ key: mistakeKey(r.word, bandId), correct: r.correct })))).catch(() => {});
  };

  if (state === "loading") {
    return (
      <section className="vocab-game">
        <p className="vocab-game__hint" role="status">Loading your mistake notebook…</p>
      </section>
    );
  }
  if (state === "locked") {
    return (
      <section className="vocab-game">
        <h1 className="vocab-game__title">Mistake Review</h1>
        <p className="vocab-game__intro">Log in with a student account to use your mistake notebook.</p>
      </section>
    );
  }
  if (state === "error") {
    return (
      <section className="vocab-game">
        <p className="vocab-game__intro">Could not load your notebook. Please try again.</p>
        <button type="button" className="vocab-game__primary" onClick={load}>Retry</button>
      </section>
    );
  }
  if (state === "empty") {
    return (
      <section className="vocab-game vocab-game--end">
        <div className="vocab-game__stars" aria-hidden="true"><GameIcon name="sparkles" size={56} className="is-on" /></div>
        <h2>Nothing to review today!</h2>
        <p>Words you miss in the other games will show up here at the right time to practise again.</p>
        <div className="vocab-game__actions">
          <Link className="vocab-game__primary" to="/games">Play more games</Link>
        </div>
      </section>
    );
  }
  if (state === "done") {
    return (
      <section className="vocab-game vocab-game--end" aria-label="Results">
        {correctCount / queue.length >= 0.6 && <Confetti />}
        <div className="vocab-game__stars" aria-hidden="true"><GameIcon name={correctCount === queue.length ? "trophy" : "star"} size={56} className="is-on" filled={correctCount !== queue.length} /></div>
        <h2>{correctCount}/{queue.length} remembered</h2>
        <p>Words you got right will come back later. Missed words return tomorrow.</p>
        <RewardSummary reward={reward} status={status} />
        <div className="vocab-game__actions">
          <button type="button" className="vocab-game__primary" onClick={load}>Review more</button>
          <Link className="vocab-game__ghost" to="/games">All games</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="vocab-game" aria-label="Mistake Review">
      <div className="vocab-game__bar"><b>Mistake Review</b><span>{queue.length} words due</span></div>
      <div className="vocab-progress" role="progressbar" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={index + (answered ? 1 : 0)}>
        <span style={{ width: `${((index + (answered ? 1 : 0)) / queue.length) * 100}%` }} />
      </div>
      <p className="vocab-game__counter">Word {index + 1}/{queue.length}</p>
      <div className="vocab-spell__clue">
        <b>{current.entry.vi}</b>
        <span>{current.entry.definition}</span>
      </div>
      <div className="vocab-quiz__options" role="group" aria-label="Answer choices">
        {current.options.map((option) => {
          const state2 = !answered ? "" : option === current.entry.word ? " is-correct" : option === chosen ? " is-wrong" : " is-dim";
          return (
            <button key={option} type="button" className={`vocab-option${state2}`} disabled={answered} onClick={() => choose(option)}>
              {option}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="vocab-quiz__feedback" role="status">
          <p className={`vocab-quiz__verdict ${chosen === current.entry.word ? "is-right" : "is-miss"}`}>
            <GameIcon name={chosen === current.entry.word ? "check-circle" : "x-circle"} size={20} />
            {chosen === current.entry.word ? "Great memory!" : `It is "${current.entry.word}".`}
          </p>
          <WordPicture band={bandId} word={current.entry.word} />
          <p><i>{current.entry.example}</i></p>
          <button type="button" className="vocab-game__primary" onClick={next}>
            {index + 1 >= queue.length ? <>Finish <GameIcon name="trophy" size={18} /></> : <>Next <GameIcon name="arrow-right" size={18} /></>}
          </button>
        </div>
      )}
    </section>
  );
};

export default MistakeReview;
