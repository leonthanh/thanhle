// Text pasted from Word/PDF often carries a stray space inside a contraction
// ("aren’ t", "I ’m"). Keep in sync with the backend scorer (scoring.js).
export const joinContractions = (value) => value
  .replace(/n\s*'\s*t(?![\w'-])/gi, "n't")
  .replace(/([a-z])(?:\s+'|'\s+)(s|re|ve|ll|d|m)(?![\w'-])/gi, "$1'$2");

const normalizeAnswer = (value) => joinContractions(String(value ?? '')
  .normalize('NFKC')
  .replace(/[\u2018\u2019\u201B\u02BC]/g, "'"))
  .trim()
  .toLowerCase()
  .replace(/\s+/g, ' ')
  .replace(/[.]+$/, '');

export const getAcceptedAnswers = (value) => (
  Array.isArray(value)
    ? value.map(normalizeAnswer).filter(Boolean)
    : String(value ?? '').split(/[|/]/).map(normalizeAnswer).filter(Boolean)
);

export const isAnswerAccepted = (answer, expected) => (
  getAcceptedAnswers(expected).includes(normalizeAnswer(answer))
);

export const getPrimaryAnswer = (value) => (
  Array.isArray(value)
    ? String(value[0] ?? '').trim()
    : String(value ?? '').split(/[|/]/)[0].trim()
);
