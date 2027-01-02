// Tranh cho các game từ vựng. Chỉ band có tranh đúng nghĩa mới dùng; từ chưa có tranh thì game hiện như cũ.
import { STARTERS_ART } from "./startersScenes";
import { STARTERS_SENTENCE_ART } from "./startersSentenceArt";
import { MOVERS_SENTENCE_ART } from "./moversSentenceArt";
import { FLYERS_SENTENCE_ART } from "./flyersSentenceArt";
import { KET_SENTENCE_ART } from "./ketSentenceArt";
import { PET_SENTENCE_ART } from "./petSentenceArt";
import { PREPARE1_SENTENCE_ART } from "./prepare1SentenceArt";
import { PREPARE2_SENTENCE_ART } from "./prepare2SentenceArt";
import { FLYERS_ART } from "./flyersWordArt";
import { KET_ART } from "./ketWordArt";
import { PET_ART } from "./petWordArt";
import { PREPARE1_ART } from "./prepare1WordArt";
import { PREPARE2_ART } from "./prepare2WordArt";
import { PREPARE3_ART } from "./prepare3WordArt";
import { PREPARE4_ART } from "./prepare4WordArt";
import { PREPARE5_ART } from "./prepare5WordArt";

const ART_BY_BAND = { ost: STARTERS_ART, omv: STARTERS_ART, ofl: FLYERS_ART, oke: KET_ART, ope: PET_ART, pr1: PREPARE1_ART, pr2: PREPARE2_ART, pr3: PREPARE3_ART, pr4: PREPARE4_ART, pr5: PREPARE5_ART };

// Level nào đã có tranh riêng cho từng câu thì nằm ở đây.
const SENTENCE_ART_BY_BAND = { ost: STARTERS_SENTENCE_ART, omv: MOVERS_SENTENCE_ART, ofl: FLYERS_SENTENCE_ART, oke: KET_SENTENCE_ART, ope: PET_SENTENCE_ART, pr1: PREPARE1_SENTENCE_ART, pr2: PREPARE2_SENTENCE_ART };

export const wordArt = (band, word) => {
  const art = ART_BY_BAND[band];
  return art && Object.prototype.hasOwnProperty.call(art, word) ? art[word] : undefined;
};

// Tranh cho một câu ngữ pháp: ưu tiên tranh vẽ riêng cho câu đó, chưa có thì lấy tối đa 2 từ trong câu.
export const sentenceArt = (band, sentence) => {
  const own = SENTENCE_ART_BY_BAND[band]?.[sentence];
  if (own) return [{ word: "sentence", src: own }];
  const text = ` ${sentence.toLowerCase().replace(/[^a-z' ]+/g, " ")} `;
  return Object.keys(ART_BY_BAND[band] || {})
    .filter((word) => text.includes(` ${word} `) || text.includes(` ${word}s `))
    .sort((a, b) => text.indexOf(` ${a}`) - text.indexOf(` ${b}`))
    .slice(0, 2)
    .map((word) => ({ word, src: wordArt(band, word) }));
};
