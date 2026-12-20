import React from "react";
import ExamPractice from "./ExamPractice";
import { MOVERS_PARTS, MOVERS_TESTS } from "../moversExamData";
import { withStartersArt } from "../startersScenes";

const TESTS = withStartersArt(MOVERS_TESTS);

const MoversExam = () => (
  <ExamPractice
    gameId="movers-exam"
    title="Movers Test Practice"
    level="Orange Movers"
    intro="Learn the words, then practise like the Movers exam."
    tests={TESTS}
    parts={MOVERS_PARTS}
  />
);

export default MoversExam;
