// Tranh cho các game từ vựng. Chỉ band có tranh đúng nghĩa mới dùng; từ chưa có tranh thì game hiện như cũ.
import { STARTERS_ART } from "./startersScenes";
import { STARTERS_SENTENCE_ART } from "./startersSentenceArt";
import { FLYERS_ART } from "./flyersWordArt";
import { KET_ART } from "./ketWordArt";
import { PET_ART } from "./petWordArt";

const ART_BY_BAND = { ost: STARTERS_ART, omv: STARTERS_ART, ofl: FLYERS_ART, oke: KET_ART, ope: PET_ART };

export const wordArt = (band, word) => {
  const art = ART_BY_BAND[band];
  return art && Object.prototype.hasOwnProperty.call(art, word) ? art[word] : undefined;
};

// Tranh cho một câu ngữ pháp: ưu tiên tranh vẽ riêng cho câu đó, chưa có thì lấy tối đa 2 từ trong câu.
export const sentenceArt = (band, sentence) => {
  if (band === "ost" && STARTERS_SENTENCE_ART[sentence]) return [{ word: "sentence", src: STARTERS_SENTENCE_ART[sentence] }];
  const text = ` ${sentence.toLowerCase().replace(/[^a-z' ]+/g, " ")} `;
  return Object.keys(ART_BY_BAND[band] || {})
    .filter((word) => text.includes(` ${word} `) || text.includes(` ${word}s `))
    .sort((a, b) => text.indexOf(` ${a}`) - text.indexOf(` ${b}`))
    .slice(0, 2)
    .map((word) => ({ word, src: wordArt(band, word) }));
};
