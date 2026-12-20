import React, { useMemo, useState } from "react";
import VocabGameShell from "./VocabGameShell";
import WordPicture from "./WordPicture";
import GameIcon from "../ui/GameIcon";
import { buildGapRound, speakWord } from "../vocabGameUtils";

const QUESTIONS_PER_ROUND = 10;

const QuizRound = ({ band, words, onFinish }) => {
  const questions = useMemo(() => buildGapRound(words, QUESTIONS_PER_ROUND), [words]);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [results, setResults] = useState([]);

  const question = questions[index];
  if (!question) return null;
  const answered = chosen !== null;

  const choose = (option) => {
    if (answered) return;
    setChosen(option);
    const isCorrect = option === question.word;
    setScore((value) => value + (isCorrect ? 1 : 0));
    setResults((previous) => [...previous, { word: question.word, correct: isCorrect }]);
    setStreak((value) => (isCorrect ? value + 1 : 0));
    speakWord(question.sentence.replace("_____", question.word));
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      onFinish({ correct: score, total: questions.length, results });
      return;
    }
    setIndex(index + 1);
    setChosen(null);
  };

  return (
    <>
      <div className="vocab-progress" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={index + (answered ? 1 : 0)}>
        <span style={{ width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>
      <p className="vocab-game__counter">Question {index + 1}/{questions.length} · Score {score}{streak >= 3 && <> · <GameIcon name="flame" size={15} /> {streak} in a row</>}</p>
      <p className="vocab-quiz__sentence">{question.sentence}</p>
      <div className="vocab-quiz__options" role="group" aria-label="Answer choices">
        {question.options.map((option) => {
          const state = !answered ? "" : option === question.word ? " is-correct" : option === chosen ? " is-wrong" : " is-dim";
          return (
            <button key={option} type="button" className={`vocab-option${state}`} disabled={answered} onClick={() => choose(option)}>
              {option}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="vocab-quiz__feedback" role="status">
          <WordPicture band={band} word={question.word} />
          <p className={`vocab-quiz__verdict ${chosen === question.word ? "is-right" : "is-miss"}`}>
            <GameIcon name={chosen === question.word ? "check-circle" : "x-circle"} size={20} />
            {chosen === question.word ? "Correct!" : `The answer is "${question.word}".`} <i>{question.word} = {question.vi}</i>
          </p>
          <button type="button" className="vocab-game__primary" onClick={next}>
            {index + 1 >= questions.length ? <>See results <GameIcon name="trophy" size={18} /></> : <>Next <GameIcon name="arrow-right" size={18} /></>}
          </button>
        </div>
      )}
    </>
  );
};

const GapFillQuiz = ({ band = "ix35" }) => (
  <VocabGameShell
    gameId={`${band}-gap-fill`}
    band={band}
    title="Fill the Gap"
    intro="Choose the right word to finish each sentence."
    renderGame={({ key, words, onFinish }) => <QuizRound key={key} band={band} words={words} onFinish={onFinish} />}
  />
);

export default GapFillQuiz;
