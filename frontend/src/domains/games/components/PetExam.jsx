import React from "react";
import ExamPractice from "./ExamPractice";
import { PET_PARTS, PET_TESTS } from "../petExamData";
import { PET_SCENES } from "../petScenes";

// Chỉ hiện những đề đã có tranh.
export const PET_READY_TESTS = PET_TESTS.filter((test) => PET_SCENES[test.id]).map((test) => ({ ...test, art: PET_SCENES[test.id] }));

const PetExam = () => (
  <ExamPractice
    gameId="pet-exam"
    title="PET Test Practice"
    level="Orange PET"
    intro="Learn the words, then practise like the B1 Preliminary exam."
    tests={PET_READY_TESTS}
    parts={PET_PARTS}
  />
);

export default PetExam;
