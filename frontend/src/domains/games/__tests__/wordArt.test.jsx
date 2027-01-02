import { ORANGE_STARTERS_GRAMMAR_UNITS } from "../orangeStartersGrammarData";
import { ORANGE_MOVERS_GRAMMAR_UNITS } from "../orangeMoversGrammarData";
import { MOVERS_SENTENCE_ART } from "../moversSentenceArt";
import { ORANGE_FLYERS_GRAMMAR_UNITS } from "../orangeFlyersGrammarData";
import { FLYERS_SENTENCE_ART } from "../flyersSentenceArt";
import { ORANGE_KET_GRAMMAR_UNITS } from "../orangeKetGrammarData";
import { ORANGE_PET_GRAMMAR_UNITS } from "../orangePetGrammarData";
import { PET_SENTENCE_ART } from "../petSentenceArt";
import { KET_SENTENCE_ART } from "../ketSentenceArt";
import { STARTERS_SENTENCE_ART } from "../startersSentenceArt";
import { sentenceArt, wordArt } from "../wordArt";
import { ORANGE_STARTERS_UNITS } from "../orangeStartersData";
import { PREPARE1_UNITS } from "../prepare1Data";
import { PREPARE1_ART } from "../prepare1WordArt";
import { PREPARE2_UNITS } from "../prepare2Data";
import { PREPARE2_ART } from "../prepare2WordArt";
import { PREPARE3_UNITS } from "../prepare3Data";
import { PREPARE3_ART } from "../prepare3WordArt";
import { PREPARE4_UNITS } from "../prepare4Data";
import { PREPARE1_GRAMMAR_UNITS } from "../prepare1GrammarData";
import { PREPARE1_SENTENCE_ART } from "../prepare1SentenceArt";
import { PREPARE2_GRAMMAR_UNITS } from "../prepare2GrammarData";
import { PREPARE2_SENTENCE_ART } from "../prepare2SentenceArt";
import { PREPARE5_UNITS } from "../prepare5Data";
import { PREPARE5_ART } from "../prepare5WordArt";
import { PREPARE4_ART } from "../prepare4WordArt";
import { ORANGE_PET_UNITS } from "../orangePetData";
import { ORANGE_KET_UNITS } from "../orangeKetData";
import { ORANGE_FLYERS_UNITS } from "../orangeFlyersData";
import { ORANGE_MOVERS_UNITS } from "../orangeMoversData";

test("each Orange level uses its own cartoon art", () => {
  expect(wordArt("ost", "elephant")).toBeTruthy();
  expect(wordArt("omv", "teddy bear")).toBeTruthy();
  expect(wordArt("ost", "constructor")).toBeUndefined();
  expect(wordArt("ofl", "policeman")).toBeTruthy();
  expect(wordArt("ofl", "elephant")).toBeUndefined();
  expect(wordArt("oke", "passport")).toBeTruthy();
  expect(wordArt("ope", "blouse")).toBeTruthy();
});

test("every Orange Starters word has a picture", () => {
  const words = ORANGE_STARTERS_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(words.filter((word) => !wordArt("ost", word))).toEqual([]);
});

test("every Orange Movers word has a picture", () => {
  const words = ORANGE_MOVERS_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(words.filter((word) => !wordArt("omv", word))).toEqual([]);
});

test("every Orange Flyers word has a picture", () => {
  const words = ORANGE_FLYERS_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(words.filter((word) => !wordArt("ofl", word))).toEqual([]);
});

test("every Orange KET word has a picture", () => {
  const words = ORANGE_KET_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(words.filter((word) => !wordArt("oke", word))).toEqual([]);
});

test("every Orange PET word has a picture", () => {
  const words = ORANGE_PET_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(words.filter((word) => !wordArt("ope", word))).toEqual([]);
});

test("a grammar sentence shows the pictures of the words in it, in order", () => {
  expect(sentenceArt("ost", "A cat and a chair.").map((item) => item.word)).toEqual(["cat", "chair"]);
  expect(sentenceArt("ost", "I can see two dogs.").map((item) => item.word)).toEqual(["dog"]);
  expect(sentenceArt("ost", "I am happy.")).toEqual([]);
  expect(sentenceArt("pr1", "The cat is here.")).toEqual([]);
});

test("a sentence with its own picture shows just that picture, only for levels that have them", () => {
  expect(sentenceArt("ost", "I am seven years old.").map((item) => item.word)).toEqual(["sentence"]);
  expect(sentenceArt("omv", "I was at home yesterday.").map((item) => item.word)).toEqual(["sentence"]);
  expect(sentenceArt("pr1", "I am seven years old.")).toEqual([]);
});

test("every sentence picture belongs to a real Starters sentence", () => {
  const sentences = ORANGE_STARTERS_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(Object.keys(STARTERS_SENTENCE_ART).filter((text) => !sentences.includes(text))).toEqual([]);
});

test("every Orange Starters grammar sentence has its own picture", () => {
  const sentences = ORANGE_STARTERS_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(sentences.filter((text) => !STARTERS_SENTENCE_ART[text])).toEqual([]);
});

test("every sentence picture belongs to a real Movers sentence", () => {
  const sentences = ORANGE_MOVERS_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(Object.keys(MOVERS_SENTENCE_ART).filter((text) => !sentences.includes(text))).toEqual([]);
});

test("every Orange Movers grammar sentence has its own picture", () => {
  const sentences = ORANGE_MOVERS_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(sentences.filter((text) => !MOVERS_SENTENCE_ART[text])).toEqual([]);
});

test("every sentence picture belongs to a real Flyers sentence", () => {
  const sentences = ORANGE_FLYERS_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(Object.keys(FLYERS_SENTENCE_ART).filter((text) => !sentences.includes(text))).toEqual([]);
});

test("every Orange Flyers grammar sentence has its own picture", () => {
  const sentences = ORANGE_FLYERS_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(sentences.filter((text) => !FLYERS_SENTENCE_ART[text])).toEqual([]);
});

test("every KET sentence picture belongs to a real KET sentence", () => {
  const sentences = ORANGE_KET_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(Object.keys(KET_SENTENCE_ART).filter((text) => !sentences.includes(text))).toEqual([]);
});

test("every Orange KET grammar sentence has its own picture", () => {
  const sentences = ORANGE_KET_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(sentences.filter((text) => !KET_SENTENCE_ART[text])).toEqual([]);
});

test("every PET sentence picture belongs to a real PET sentence", () => {
  const sentences = ORANGE_PET_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(Object.keys(PET_SENTENCE_ART).filter((text) => !sentences.includes(text))).toEqual([]);
});

test("every Orange PET grammar sentence has its own picture", () => {
  const sentences = ORANGE_PET_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(sentences.filter((text) => !PET_SENTENCE_ART[text])).toEqual([]);
});

test("every Prepare 1 picture belongs to a real Prepare 1 word", () => {
  const words = PREPARE1_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(Object.keys(PREPARE1_ART).filter((word) => !words.includes(word))).toEqual([]);
  expect(wordArt("pr1", "bag")).toBeTruthy();
});

test("every Prepare 1 word has a picture", () => {
  const words = PREPARE1_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(words.filter((word) => !wordArt("pr1", word))).toEqual([]);
});

test("every Prepare 2 picture belongs to a real Prepare 2 word", () => {
  const words = PREPARE2_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(Object.keys(PREPARE2_ART).filter((word) => !words.includes(word))).toEqual([]);
  expect(wordArt("pr2", "racket")).toBeTruthy();
  // Từ trùng Prepare 1 dùng lại tranh Prepare 1.
  expect(wordArt("pr2", "nurse")).toBeTruthy();
});

test("every Prepare 2 word has a picture", () => {
  const words = PREPARE2_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(words.filter((word) => !wordArt("pr2", word))).toEqual([]);
});

test("every Prepare 3 picture belongs to a real Prepare 3 word", () => {
  const words = PREPARE3_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(Object.keys(PREPARE3_ART).filter((word) => !words.includes(word))).toEqual([]);
  expect(wordArt("pr3", "suitcase")).toBeTruthy();
  // Từ trùng Prepare 1/2 dùng lại tranh cũ.
  expect(wordArt("pr3", "elephant")).toBeTruthy();
});

test("every Prepare 3 word has a picture", () => {
  const words = PREPARE3_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(words.filter((word) => !wordArt("pr3", word))).toEqual([]);
});

test("every Prepare 4 picture belongs to a real Prepare 4 word", () => {
  const words = PREPARE4_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(Object.keys(PREPARE4_ART).filter((word) => !words.includes(word))).toEqual([]);
  expect(wordArt("pr4", "attractive")).toBeTruthy();
  // Từ trùng Prepare 1/2/3 dùng lại tranh cũ.
  expect(wordArt("pr4", "athletics")).toBeTruthy();
});

test("every Prepare 4 word has a picture", () => {
  const words = PREPARE4_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(words.filter((word) => !wordArt("pr4", word))).toEqual([]);
});

test("every Prepare 5 picture belongs to a real Prepare 5 word", () => {
  const words = PREPARE5_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(Object.keys(PREPARE5_ART).filter((word) => !words.includes(word))).toEqual([]);
  expect(wordArt("pr5", "charges")).toBeTruthy();
  // Từ trùng Prepare 1-4 dùng lại tranh cũ.
  expect(wordArt("pr5", "discount")).toBeTruthy();
});

test("every Prepare 5 word has a picture", () => {
  const words = PREPARE5_UNITS.flatMap((unit) => unit.words.map((entry) => entry.word));
  expect(words.filter((word) => !wordArt("pr5", word))).toEqual([]);
});

test("every Prepare 1 sentence picture belongs to a real Prepare 1 grammar sentence", () => {
  const sentences = PREPARE1_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(Object.keys(PREPARE1_SENTENCE_ART).filter((text) => !sentences.includes(text))).toEqual([]);
  expect(sentenceArt("pr1", "I am a student.")).toEqual([{ word: "sentence", src: PREPARE1_SENTENCE_ART["I am a student."] }]);
});

test("every Prepare 1 grammar sentence has its own picture", () => {
  const sentences = PREPARE1_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(sentences.filter((text) => !PREPARE1_SENTENCE_ART[text])).toEqual([]);
});

test("every Prepare 2 sentence picture belongs to a real Prepare 2 grammar sentence", () => {
  const sentences = PREPARE2_GRAMMAR_UNITS.flatMap((unit) => unit.words.map((entry) => entry.text));
  expect(Object.keys(PREPARE2_SENTENCE_ART).filter((text) => !sentences.includes(text))).toEqual([]);
  expect(sentenceArt("pr2", "I always play badminton on Saturdays.")[0].word).toBe("sentence");
});
