import React from "react";
import ExamPractice from "./ExamPractice";
import { EXAM_PARTS, STARTERS_TESTS } from "../startersExamData";
import { withStartersArt } from "../startersScenes";

const TESTS = withStartersArt(STARTERS_TESTS);

const StartersExam = () => (
  <ExamPractice
    gameId="starters-exam"
    title="Starters Test Practice"
    level="Orange Starters"
    intro="Learn the words, then practise like the Starters exam."
    tests={TESTS}
    parts={EXAM_PARTS}
  />
);

export default StartersExam;
