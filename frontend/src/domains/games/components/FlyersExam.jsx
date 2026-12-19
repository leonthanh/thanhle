import React from "react";
import ExamPractice from "./ExamPractice";
import { FLYERS_PARTS, FLYERS_TESTS } from "../flyersExamData";

const FlyersExam = () => (
  <ExamPractice
    gameId="flyers-exam"
    title="Flyers Test Practice"
    level="Orange Flyers"
    intro="Learn the words, then practise like the Flyers exam."
    tests={FLYERS_TESTS}
    parts={FLYERS_PARTS}
  />
);

export default FlyersExam;
