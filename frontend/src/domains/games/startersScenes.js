// Tranh hoạt hình (tạo bằng AI trong Canva) cho Starters; Movers dùng chung các từ trùng.
// Khóa là từ, hoặc câu mô tả của describePicture cho cảnh vị trí/đồ cầm tay.
import birdImg from "./assets/starters-exam/scenes/bird.webp";
import catImg from "./assets/starters-exam/scenes/cat.webp";
import duckImg from "./assets/starters-exam/scenes/duck.webp";
import elephantImg from "./assets/starters-exam/scenes/elephant.webp";
import fishImg from "./assets/starters-exam/scenes/fish.webp";
import frogImg from "./assets/starters-exam/scenes/frog.webp";
import giraffeImg from "./assets/starters-exam/scenes/giraffe.webp";
import horseImg from "./assets/starters-exam/scenes/horse.webp";
import monkeyImg from "./assets/starters-exam/scenes/monkey.webp";
import spiderImg from "./assets/starters-exam/scenes/spider.webp";
import tigerImg from "./assets/starters-exam/scenes/tiger.webp";
import zebraImg from "./assets/starters-exam/scenes/zebra.webp";

export const STARTERS_ART = {
  cat: catImg,
  monkey: monkeyImg,
  elephant: elephantImg,
  giraffe: giraffeImg,
  tiger: tigerImg,
  zebra: zebraImg,
  frog: frogImg,
  duck: duckImg,
  horse: horseImg,
  spider: spiderImg,
  fish: fishImg,
  bird: birdImg,
};

// Đề nào đủ tranh cho mọi từ cần học thì chuyển sang tranh.
export const withStartersArt = (tests) =>
  tests.map((test) => (test.words.every((word) => STARTERS_ART[word]) ? { ...test, art: STARTERS_ART } : test));
