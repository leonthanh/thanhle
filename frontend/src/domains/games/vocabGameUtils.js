// Hàm thuần dùng chung cho các game từ vựng (dễ test, không phụ thuộc React).

export const shuffle = (items, random = Math.random) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export const pickWords = (words, count, random = Math.random) =>
  shuffle(words, random).slice(0, Math.min(count, words.length));

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Thay từ cần học trong câu ví dụ bằng ô trống. Trả về null nếu câu không chứa từ.
export const makeGap = (entry) => {
  const pattern = new RegExp(`\\b${escapeRegExp(entry.word)}\\b`, "i");
  if (!pattern.test(entry.example)) return null;
  return entry.example.replace(pattern, "_____");
};

// 1 đáp án đúng + (optionCount - 1) từ gây nhiễu lấy từ cùng unit, đã xáo trộn.
export const buildGapQuestion = (entry, unitWords, optionCount = 4, random = Math.random) => {
  const sentence = makeGap(entry);
  if (!sentence) return null;
  const distractors = pickWords(
    unitWords.filter((item) => item.word !== entry.word),
    optionCount - 1,
    random
  ).map((item) => item.word);
  return {
    word: entry.word,
    vi: entry.vi,
    sentence,
    options: shuffle([entry.word, ...distractors], random),
  };
};

export const buildGapRound = (unitWords, size = 10, random = Math.random) =>
  pickWords(unitWords, size, random)
    .map((entry) => buildGapQuestion(entry, unitWords, 4, random))
    .filter(Boolean);

// Tách từ thành các ô chữ; bỏ khoảng trắng (từ ghép như "credit card" được ghép liền khi chấm).
export const toLetterTiles = (word, random = Math.random) => {
  const letters = word.replace(/\s+/g, "").split("");
  const tiles = letters.map((letter, index) => ({ id: index, letter }));
  let mixed = shuffle(tiles, random);
  // Tránh trường hợp xáo trộn ra đúng thứ tự gốc.
  for (let attempt = 0; attempt < 5 && letters.length > 1 && mixed.every((t, i) => t.id === i); attempt += 1) {
    mixed = shuffle(tiles, random);
  }
  return mixed;
};

export const normalizeAnswer = (text) => text.replace(/\s+/g, "").toLowerCase();

export const isSpellingCorrect = (word, placedLetters) =>
  normalizeAnswer(word) === normalizeAnswer(placedLetters.join(""));

// Giọng nữ tiếng Anh, xếp từ hay đến thường. Thiết bị có giọng nào thì dùng giọng tốt nhất trong số đó.
const FEMALE_VOICE = /female|woman|sonia|libby|maisie|aria|jenny|ava|emma|michelle|natasha|samantha|serena|kate|martha|karen|moira|tessa|zira|hazel|susan/i;
const voiceScore = (voice, lang) => {
  const name = voice.name || "";
  const female = FEMALE_VOICE.test(name) || /^google us english$/i.test(name);
  let score = 0;
  if (female) {
    score += 100;
    if (/natural|neural/i.test(name)) score += 60; // Edge: "... Online (Natural)"
    else if (/premium|enhanced|siri/i.test(name)) score += 50; // bản giọng tải thêm của Apple
    else if (/google/i.test(name)) score += 40;
    else if (/samantha|serena|kate|martha/i.test(name)) score += 30;
    if (/sonia/i.test(name)) score += 10; // giọng giáo viên chọn
  }
  const code = String(voice.lang || "").replace("_", "-").toLowerCase();
  if (code === lang.toLowerCase()) score += 5;
  else if (code === "en-gb" || code === "en-us") score += 3;
  return score;
};

export const pickEnglishVoice = (voices, lang = "en-GB") =>
  voices
    .filter((v) => /^en/i.test(v.lang))
    .sort((a, b) => voiceScore(b, lang) - voiceScore(a, lang))[0] || null;

// Trình duyệt nạp danh sách giọng chậm: gọi sớm một lần để lần bấm đầu tiên đã có giọng hay.
if (typeof window !== "undefined") window.speechSynthesis?.getVoices?.();

export const speakWord = (text, rate = 0.85, lang = "en-GB") => {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    const voice = pickEnglishVoice(window.speechSynthesis.getVoices?.() || [], lang);
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
};

// Khóa mục trong sổ lỗi sai: "<band>:<từ>" (khớp luật ở backend/routes/mistakes.js).
export const mistakeKey = (word, band = "ix35") => `${band}:${word.toLowerCase()}`;
