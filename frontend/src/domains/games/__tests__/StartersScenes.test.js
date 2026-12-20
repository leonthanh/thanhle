import { describePicture } from "../components/ExamPractice";
import { MOVERS_TESTS } from "../moversExamData";
import { STARTERS_ART, withStartersArt } from "../startersScenes";
import { STARTERS_TESTS } from "../startersExamData";

// Mọi hình được nhắc tới trong đề, kể cả hình nằm sâu trong câu hỏi.
const pictures = (value) => {
  if (!value || typeof value !== "object") return [];
  return [...(value.img ? [value] : []), ...Object.values(value).flatMap(pictures)];
};

const hasArt = ({ img, place, holds, than, ...rest }) =>
  Boolean(STARTERS_ART[describePicture({ img, place, holds, than, ...rest })]) ||
  (!place && !holds && !than && Boolean(STARTERS_ART[img]));

test.each([...STARTERS_TESTS, ...MOVERS_TESTS])("$title has a cartoon picture for every word and scene", (exam) => {
  expect(exam.words.filter((word) => !STARTERS_ART[word])).toEqual([]);
  expect(pictures(exam).filter((spec) => !hasArt(spec)).map(describePicture)).toEqual([]);
});

test("every Starters and Movers test uses the cartoon art", () => {
  expect(withStartersArt([...STARTERS_TESTS, ...MOVERS_TESTS]).every((exam) => exam.art === STARTERS_ART)).toBe(true);
});
