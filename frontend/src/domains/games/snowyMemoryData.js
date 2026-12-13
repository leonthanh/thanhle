// Dữ liệu Snowy Memory Game (chuyển từ file HTML của giáo viên): 3 vòng, mỗi từ có 2 thẻ giống nhau.
import car from "./assets/snowy-memory/car.webp";
import pencil from "./assets/snowy-memory/pencil.webp";
import book from "./assets/snowy-memory/book.webp";
import ball from "./assets/snowy-memory/ball.webp";
import dog from "./assets/snowy-memory/dog.webp";
import bike from "./assets/snowy-memory/bike.webp";
import chair from "./assets/snowy-memory/chair.webp";
import teddyBear from "./assets/snowy-memory/teddy-bear.webp";
import truck from "./assets/snowy-memory/truck.webp";
import mom from "./assets/snowy-memory/mom.webp";
import dad from "./assets/snowy-memory/dad.webp";
import baby from "./assets/snowy-memory/baby.webp";
import brother from "./assets/snowy-memory/brother.webp";
import sister from "./assets/snowy-memory/sister.webp";
import circle from "./assets/snowy-memory/circle.webp";
import square from "./assets/snowy-memory/square.webp";
import triangle from "./assets/snowy-memory/triangle.webp";
import rectangle from "./assets/snowy-memory/rectangle.webp";
import heart from "./assets/snowy-memory/heart.webp";

export const SNOWY_IMAGES = {
  car, pencil, book, ball, dog, bike,
  chair, "teddy bear": teddyBear, truck, mom, dad, baby, brother, sister,
  circle, square, triangle, rectangle, heart,
};

export const SNOWY_ROUNDS = [
  { id: "toys", title: "1 · Toys & things", words: ["car", "pencil", "book", "ball", "dog", "bike"] },
  { id: "home", title: "2 · Home & family", words: ["chair", "teddy bear", "truck", "mom", "dad", "baby", "brother", "sister"] },
  { id: "shapes", title: "3 · Shapes", words: ["circle", "square", "triangle", "rectangle", "heart"] },
];

export const SNOWY_TEAMS = [
  { id: "a", name: "Team A", icon: "heart" },
  { id: "b", name: "Team B", icon: "sprout" },
];
