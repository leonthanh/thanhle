import React from "react";
import ExamPractice from "./ExamPractice";
import { MOVERS_PARTS, MOVERS_TESTS } from "../moversExamData";

const MoversExam = () => (
  <ExamPractice
    gameId="movers-exam"
    title="Movers Test Practice"
    level="Orange Movers"
    intro="Learn the words, then practise like the Movers exam."
    tests={MOVERS_TESTS}
    parts={MOVERS_PARTS}
  />
);

export default MoversExam;
