// Logic thuần của Build a Monster - Body Parts (chuyển từ file HTML của giáo viên).
// drawAll trả về mô tả hình (không phải chuỗi HTML): mỗi mục { gt, k, t } = nhóm biến đổi, tên hình, biến đổi.

import { MONSTER_IMAGES } from "./monsterImages";

export const PARTS = [
  { id: "head", one: "head", two: "heads", c: "#ffd98e", cd: "#e5b04a", ink: "#a87200" },
  { id: "shoulders", one: "shoulder", two: "shoulders", c: "#ffb3c7", cd: "#e5809f", ink: "#c2305f" },
  { id: "arm", one: "arm", two: "arms", c: "#ffd2a8", cd: "#e8a56b", ink: "#b8601a" },
  { id: "hand", one: "hand", two: "hands", c: "#a8e8f0", cd: "#6cc3d0", ink: "#1b8aa0" },
  { id: "leg", one: "leg", two: "legs", c: "#d6ec9a", cd: "#aac95a", ink: "#6b8a00" },
  { id: "knees", one: "knee", two: "knees", c: "#b9e6a3", cd: "#86c466", ink: "#3f8a2a" },
  { id: "toes", one: "toe", two: "toes", c: "#a9d8ff", cd: "#6fb0ea", ink: "#1d6fb8" },
  { id: "eyes", one: "eye", two: "eyes", c: "#d9c2f7", cd: "#aa86e0", ink: "#6b3fb5" },
  { id: "mouth", one: "mouth", two: "mouths", c: "#ffe98a", cd: "#e6c542", ink: "#a47f00" },
  { id: "ears", one: "ear", two: "ears", c: "#ffb8d8", cd: "#e883b3", ink: "#c0307f" },
  { id: "nose", one: "nose", two: "noses", c: "#a8ecd2", cd: "#6cc9a4", ink: "#1f8a64" },
].map((part) => ({ ...part, label: part.one }));

export const PART_BY_ID = Object.fromEntries(PARTS.map((part) => [part.id, part]));
export const ROUNDS = 6;
export const NUMBER_WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export const QUANTITY_COLORS = ["#3ab4f2", "#ff8c1a", "#5cc45e", "#ff5fa2", "#9b5de5", "#e6a800", "#1fb596", "#f0605d", "#5c7cfa", "#8fb800"];

export const numWord = (n) => NUMBER_WORDS[n];
export const wordFor = (partId, n) => (n === 1 ? PART_BY_ID[partId].one : PART_BY_ID[partId].two);
export const sentenceText = (n, partId) => `I've got ${numWord(n)} ${wordFor(partId, n)}.`;
export const zeroCounts = () => Object.fromEntries(PARTS.map((part) => [part.id, 0]));

export const shuffle = (items, random = Math.random) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

// Chế độ Challenge: mỗi bộ phận 1-3 cái (đầu, tay, chân 1-2), bộ phận cần đếm 1-5 cái.
export const randomCounts = (targetId, random = Math.random) => {
  const counts = {};
  PARTS.forEach((part) => {
    const max = part.id === "head" || part.id === "arm" || part.id === "leg" ? 2 : 3;
    counts[part.id] = 1 + Math.floor(random() * max);
  });
  counts[targetId] = 1 + Math.floor(random() * 5);
  return counts;
};

// 4 đáp án số: đáp án đúng + 3 số khác trong 1-6, đã xáo trộn.
export const askOptions = (right, random = Math.random) =>
  shuffle(shuffle([1, 2, 3, 4, 5, 6].filter((n) => n !== right), random).slice(0, 3).concat([right]), random);

// 4 từ để chọn từ còn thiếu: từ đúng + 3 bộ phận khác, cùng số ít/số nhiều.
export const wordOptions = (target, n, random = Math.random) => {
  const others = shuffle(PARTS.filter((part) => part.id !== target.id), random).slice(0, 3);
  return shuffle(others.concat([target]), random).map((part) => ({ part, word: wordFor(part.id, n) }));
};

/* ---------- vẽ quái vật ---------- */
const aspectOf = (key) => MONSTER_IMAGES[key].aspect;
const num = (value) => Math.round(value * 1000) / 1000;

const use = (k, cx, cy, w, flip, rot) => {
  const sc = w / 100;
  return {
    k,
    t: `translate(${num(cx)} ${num(cy)})${rot ? ` rotate(${num(rot)})` : ""} scale(${num(flip ? -sc : sc)} ${num(sc)}) translate(-50 ${num(-aspectOf(k) * 50)})`,
  };
};

const useBox = (k, cx, cy, w, h) => ({
  k,
  t: `translate(${num(cx)} ${num(cy)}) scale(${num(w / 100)} ${num(h / (aspectOf(k) * 100))}) translate(-50 ${num(-aspectOf(k) * 50)})`,
});

const HEAD_ROWS = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [4, 3], 8: [4, 4], 9: [5, 4], 10: [5, 5] };

const headLayout = (count) => {
  const rows = HEAD_ROWS[count];
  const perRow = rows[0];
  let d = Math.min(160, 300 / (1 + 0.88 * (perRow - 1)));
  if (rows.length === 2) d = Math.min(d, 104);
  const step = d * 0.88;
  const out = [];
  rows.forEach((inRow, r) => {
    const by = 248 - d / 2 - r * d * 0.75;
    for (let i = 0; i < inRow; i += 1) out.push({ bx: 200 + (i - (inRow - 1) / 2) * step, by, d, r });
  });
  return out.sort((a, b) => b.r - a.r);
};

// Chia `count` đều cho `groups` nhóm: nhóm đứng trước nhận phần dư.
export const share = (count, index, groups) => Math.floor(count / groups) + (index < count % groups ? 1 : 0);

const packUse = (key, k, zx, zy, zw, zh, maxW) => {
  if (!k) return [];
  const as = aspectOf(key);
  const rows = k <= 3 ? 1 : k <= 6 ? 2 : 3;
  const per = Math.ceil(k / rows);
  const cell = zw / per;
  const w = Math.min(maxW, cell * 0.96, (zh / rows / as) * 0.96);
  const out = [];
  let placed = 0;
  for (let r = 0; r < rows; r += 1) {
    const inRow = Math.min(per, k - placed);
    if (inRow <= 0) break;
    const y = zy + (zh * (r + 0.5)) / rows;
    for (let c = 0; c < inRow; c += 1) {
      const x = zx + zw / 2 + (c - (inRow - 1) / 2) * cell;
      out.push(use(key, x, y, w, key === "eye" && x > 0.5));
    }
    placed += inRow;
  }
  return out;
};

const earsFor = (count) => {
  const left = Math.ceil(count / 2);
  const right = Math.floor(count / 2);
  const out = [];
  [[-1, left], [1, right]].forEach(([side, n]) => {
    for (let j = 0; j < n; j += 1) {
      const th = n === 1 ? 62 : 38 + j * (54 / (n - 1));
      const w = Math.min(46, 140 / (n + 1));
      const x = side * 74 * Math.sin((th * Math.PI) / 180);
      const y = -74 * Math.cos((th * Math.PI) / 180);
      out.push(use("ear", x, y, w, side < 0, side * (th - 55) * 0.6));
    }
  });
  return out;
};

const armLayout = (count) => {
  const left = Math.ceil(count / 2);
  const right = Math.floor(count / 2);
  const list = [];
  for (let j = 0; j < Math.max(left, right); j += 1) {
    if (j < left) list.push({ side: -1, j, n: left });
    if (j < right) list.push({ side: 1, j, n: right });
  }
  list.forEach((a) => {
    a.aw = a.n === 1 ? 46 : a.n === 2 ? 42 : Math.max(24, 40 - 4 * (a.n - 2));
    a.rot = a.n === 1 ? 7 : 6 + a.j * (34 / (a.n - 1));
    a.tf = `translate(${200 + a.side * 118} 322)${a.side > 0 ? " scale(-1 1)" : ""} rotate(${a.rot})`;
  });
  return list;
};

const withGroup = (items, gt) => items.map((item) => ({ ...item, gt }));

export const drawAll = (c) => {
  const out = {};
  const face = c.eyes + c.nose + c.mouth + c.ears;
  const headCount = c.head > 0 ? c.head : face > 0 ? 1 : 0;
  const heads = headCount ? headLayout(headCount) : [];
  const priority = [...heads].sort((a, b) => a.r - b.r || Math.abs(a.bx - 200) - Math.abs(b.bx - 200));
  priority.forEach((h, i) => {
    h.ne = share(c.ears, i, headCount);
    h.ee = share(c.eyes, i, headCount);
    h.nn = share(c.nose, i, headCount);
    h.nm = share(c.mouth, i, headCount);
  });
  const onHead = (fn) => heads.flatMap((h) => withGroup(fn(h), `translate(${num(h.bx)} ${num(h.by)}) scale(${num(h.d / 160)})`));
  out.ears = onHead((h) => (h.ne ? earsFor(h.ne) : []));
  out.head = heads.map((h) => use("head", h.bx, h.by - 0.044 * h.d, h.d));
  out.eyes = onHead((h) => packUse("eye", h.ee, -54, -54, 108, 54, 60));
  out.nose = onHead((h) => packUse("nose", h.nn, -30, 0, 60, 30, 32));
  out.mouth = onHead((h) => packUse("mouth", h.nm, -46, 30, 92, 38, 66));

  const armCount = c.arm > 0 ? c.arm : c.shoulders + c.hand > 0 ? 2 : 0;
  const ARM_LENGTH = 92;
  const arms = armCount ? armLayout(armCount) : [];
  arms.forEach((a, i) => {
    a.ns = share(c.shoulders, i, armCount);
    a.nh = share(c.hand, i, armCount);
  });
  const onArm = (fn) => arms.flatMap((a) => withGroup(fn(a), a.tf));
  out.arm = onArm((a) => [useBox("arm", 0, ARM_LENGTH / 2, a.aw, ARM_LENGTH)]);
  out.shoulders = onArm((a) => (a.ns ? packUse("shoulder", a.ns, -a.aw * 0.8, -a.aw * 0.35, a.aw * 1.6, a.aw * 1.25, a.aw * 1.5) : []));
  out.hand = onArm((a) => (a.nh ? packUse("hand", a.nh, -a.aw * 0.9, ARM_LENGTH - a.aw * 0.55, a.aw * 1.8, a.aw * 1.6, a.aw * 1.4) : []));

  const legCount = c.leg > 0 ? c.leg : c.knees + c.toes > 0 ? 2 : 0;
  const LEG_HEIGHT = 96;
  const LEG_TOP = 462;
  let bottom = 490;
  const legs = [];
  if (legCount) {
    const cell = Math.min(100, 240 / legCount);
    const lw = Math.min(44, cell * 0.95);
    for (let i = 0; i < legCount; i += 1) legs.push({ x: 200 + (i - (legCount - 1) / 2) * cell, lw });
    [...legs].sort((a, b) => Math.abs(a.x - 200) - Math.abs(b.x - 200)).forEach((l, i) => {
      l.nk = share(c.knees, i, legCount);
      l.nt = share(c.toes, i, legCount);
    });
    bottom = LEG_TOP + LEG_HEIGHT + (c.toes ? 30 : 8);
  }
  out.leg = legs.map((l) => useBox("leg", l.x, LEG_TOP + LEG_HEIGHT / 2, l.lw, LEG_HEIGHT));
  out.knees = legs.flatMap((l) => (l.nk ? packUse("knee", l.nk, l.x - l.lw * 0.85, LEG_TOP + 22, l.lw * 1.7, LEG_HEIGHT - 44, l.lw * 1.5) : []));
  out.toes = legs.flatMap((l) => (l.nt ? packUse("toe", l.nt, l.x - l.lw * 0.95, LEG_TOP + LEG_HEIGHT - 24, l.lw * 1.9, 50, l.lw * 1.1) : []));
  out.shadowY = bottom + 8;
  return out;
};

export const BEHIND_PARTS = ["leg", "knees", "toes"];
export const FRONT_PARTS = ["arm", "shoulders", "hand", "head", "eyes", "nose", "mouth"];
export const BODY_TRANSFORM = use("body", 200, 352, 240).t;
