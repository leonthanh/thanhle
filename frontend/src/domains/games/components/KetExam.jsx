import React from "react";
import ExamPractice from "./ExamPractice";
import { KET_PARTS, KET_TESTS } from "../ketExamData";
import { KET_SCENES } from "../ketScenes";

// Chỉ hiện những đề đã có tranh.
export const KET_READY_TESTS = KET_TESTS.filter((test) => KET_SCENES[test.id]).map((test) => ({ ...test, art: KET_SCENES[test.id] }));

const KetExam = () => (
  <ExamPractice
    gameId="ket-exam"
    title="KET Test Practice"
    level="Orange KET"
    intro="Learn the words, then practise like the A2 Key exam."
    tests={KET_READY_TESTS}
    parts={KET_PARTS}
  />
);

export default KetExam;
