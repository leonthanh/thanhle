// Tranh cho game từ vựng Prepare 1 (tạo bằng AI, 3D hoạt hình).
import w1 from "./assets/prepare1-words/bag.webp";
import w2 from "./assets/prepare1-words/camera.webp";
import w3 from "./assets/prepare1-words/chair.webp";
import w4 from "./assets/prepare1-words/dad.webp";
import w5 from "./assets/prepare1-words/friends.webp";
import w6 from "./assets/prepare1-words/phone.webp";
import w7 from "./assets/prepare1-words/photo.webp";
import w8 from "./assets/prepare1-words/students.webp";
import w9 from "./assets/prepare1-words/table.webp";
import w10 from "./assets/prepare1-words/watch.webp";
import w11 from "./assets/prepare1-words/brazil.webp";
import w12 from "./assets/prepare1-words/china.webp";
import w13 from "./assets/prepare1-words/baby.webp";
import w14 from "./assets/prepare1-words/brother.webp";
import w15 from "./assets/prepare1-words/daughter.webp";
import w16 from "./assets/prepare1-words/father.webp";
import w17 from "./assets/prepare1-words/husband.webp";
import w18 from "./assets/prepare1-words/mother.webp";
import w19 from "./assets/prepare1-words/parents.webp";
import w20 from "./assets/prepare1-words/sister.webp";
import w21 from "./assets/prepare1-words/wife.webp";
import w22 from "./assets/prepare1-words/bored.webp";
import w23 from "./assets/prepare1-words/hungry.webp";
import w24 from "./assets/prepare1-words/sad.webp";
import w25 from "./assets/prepare1-words/bathroom.webp";
import w26 from "./assets/prepare1-words/bedroom.webp";
import w27 from "./assets/prepare1-words/kitchen.webp";
import w28 from "./assets/prepare1-words/living-room.webp";
import w29 from "./assets/prepare1-words/door.webp";
import w30 from "./assets/prepare1-words/floor.webp";
import w31 from "./assets/prepare1-words/window.webp";
import w32 from "./assets/prepare1-words/bed.webp";
import w33 from "./assets/prepare1-words/bookcase.webp";
import w34 from "./assets/prepare1-words/clock.webp";
import w35 from "./assets/prepare1-words/guitar.webp";
import w36 from "./assets/prepare1-words/poster.webp";
import w37 from "./assets/prepare1-words/banana.webp";
import w38 from "./assets/prepare1-words/coat.webp";
import w39 from "./assets/prepare1-words/football.webp";
import w40 from "./assets/prepare1-words/gloves.webp";
import w41 from "./assets/prepare1-words/hat.webp";
import w42 from "./assets/prepare1-words/keys.webp";
import w43 from "./assets/prepare1-words/scarf.webp";
import w44 from "./assets/prepare1-words/wallet.webp";
import w45 from "./assets/prepare1-words/water-bottle.webp";
import w46 from "./assets/prepare1-words/clean.webp";
import w47 from "./assets/prepare1-words/dirty.webp";
import w48 from "./assets/prepare1-words/dark.webp";
import w49 from "./assets/prepare1-words/cook.webp";
import w50 from "./assets/prepare1-words/paint.webp";
import w51 from "./assets/prepare1-words/ride.webp";
import w52 from "./assets/prepare1-words/sail.webp";
import w53 from "./assets/prepare1-words/sing.webp";
import w54 from "./assets/prepare1-words/skate.webp";
import w55 from "./assets/prepare1-words/swim.webp";
import w56 from "./assets/prepare1-words/arm.webp";
import w57 from "./assets/prepare1-words/ear.webp";
import w58 from "./assets/prepare1-words/hand.webp";
import w59 from "./assets/prepare1-words/leg.webp";
import w60 from "./assets/prepare1-words/mouth.webp";
import w61 from "./assets/prepare1-words/biscuits.webp";
import w62 from "./assets/prepare1-words/bread.webp";
import w63 from "./assets/prepare1-words/butter.webp";
import w64 from "./assets/prepare1-words/cheese.webp";
import w65 from "./assets/prepare1-words/chicken.webp";
import w66 from "./assets/prepare1-words/eggs.webp";
import w67 from "./assets/prepare1-words/juice.webp";
import w68 from "./assets/prepare1-words/lemonade.webp";
import w69 from "./assets/prepare1-words/rice.webp";
import w70 from "./assets/prepare1-words/soup.webp";
import w71 from "./assets/prepare1-words/tomatoes.webp";
import w72 from "./assets/prepare1-words/potatoes.webp";
import w73 from "./assets/prepare1-words/get-up.webp";
import w74 from "./assets/prepare1-words/get-dressed.webp";
import w75 from "./assets/prepare1-words/wash-your-face.webp";
import w76 from "./assets/prepare1-words/have-a-shower.webp";
import w77 from "./assets/prepare1-words/have-breakfast.webp";
import w78 from "./assets/prepare1-words/have-lunch.webp";
import w79 from "./assets/prepare1-words/have-dinner.webp";
import w80 from "./assets/prepare1-words/go-to-bed.webp";
import w81 from "./assets/prepare1-words/walk-to-school.webp";
import w82 from "./assets/prepare1-words/catch-the-bus-to-school.webp";
import w83 from "./assets/prepare1-words/half-past.webp";
import w84 from "./assets/prepare1-words/quarter-to.webp";
import w85 from "./assets/prepare1-words/art.webp";
import w86 from "./assets/prepare1-words/english.webp";
import w87 from "./assets/prepare1-words/french.webp";
import w88 from "./assets/prepare1-words/geography.webp";
import w89 from "./assets/prepare1-words/history.webp";
import w90 from "./assets/prepare1-words/maths.webp";
import w91 from "./assets/prepare1-words/music.webp";
import w92 from "./assets/prepare1-words/science.webp";
import w93 from "./assets/prepare1-words/catch.webp";
import w94 from "./assets/prepare1-words/meet.webp";
import w95 from "./assets/prepare1-words/see.webp";
import w96 from "./assets/prepare1-words/think.webp";
import w97 from "./assets/prepare1-words/badminton.webp";
import w98 from "./assets/prepare1-words/baseball.webp";
import w99 from "./assets/prepare1-words/basketball.webp";
import w100 from "./assets/prepare1-words/dancing.webp";
import w101 from "./assets/prepare1-words/hockey.webp";
import w102 from "./assets/prepare1-words/running.webp";
import w103 from "./assets/prepare1-words/swimming.webp";
import w104 from "./assets/prepare1-words/table-tennis.webp";
import w105 from "./assets/prepare1-words/tennis.webp";
import w106 from "./assets/prepare1-words/oranges.webp";
import w107 from "./assets/prepare1-words/feel-better.webp";
import w108 from "./assets/prepare1-words/good-for.webp";
import w109 from "./assets/prepare1-words/athletics.webp";
import w110 from "./assets/prepare1-words/board-games.webp";
import w111 from "./assets/prepare1-words/coding.webp";
import w112 from "./assets/prepare1-words/cookery.webp";
import w113 from "./assets/prepare1-words/drama.webp";
import w114 from "./assets/prepare1-words/horse-riding.webp";
import w115 from "./assets/prepare1-words/judo.webp";
import w116 from "./assets/prepare1-words/yoga.webp";
import w117 from "./assets/prepare1-words/carry-the-shopping.webp";
import w118 from "./assets/prepare1-words/do-the-washing-up.webp";
import w119 from "./assets/prepare1-words/feed-the-cat.webp";
import w120 from "./assets/prepare1-words/walk-the-dog.webp";
import w121 from "./assets/prepare1-words/band.webp";
import w122 from "./assets/prepare1-words/concert.webp";
import w123 from "./assets/prepare1-words/famous-person.webp";
import w124 from "./assets/prepare1-words/fans.webp";
import w125 from "./assets/prepare1-words/movies.webp";
import w126 from "./assets/prepare1-words/newspaper.webp";
import w127 from "./assets/prepare1-words/song.webp";
import w128 from "./assets/prepare1-words/tv-show.webp";

export const PREPARE1_ART = {
  "bag": w1,
  "camera": w2,
  "chair": w3,
  "dad": w4,
  "friends": w5,
  "phone": w6,
  "photo": w7,
  "students": w8,
  "table": w9,
  "watch": w10,
  "Brazil": w11,
  "China": w12,
  "baby": w13,
  "brother": w14,
  "daughter": w15,
  "father": w16,
  "husband": w17,
  "mother": w18,
  "parents": w19,
  "sister": w20,
  "wife": w21,
  "bored": w22,
  "hungry": w23,
  "sad": w24,
  "bathroom": w25,
  "bedroom": w26,
  "kitchen": w27,
  "living room": w28,
  "door": w29,
  "floor": w30,
  "window": w31,
  "bed": w32,
  "bookcase": w33,
  "clock": w34,
  "guitar": w35,
  "poster": w36,
  "banana": w37,
  "coat": w38,
  "football": w39,
  "gloves": w40,
  "hat": w41,
  "keys": w42,
  "scarf": w43,
  "wallet": w44,
  "water bottle": w45,
  "clean": w46,
  "dirty": w47,
  "dark": w48,
  "cook": w49,
  "paint": w50,
  "ride": w51,
  "sail": w52,
  "sing": w53,
  "skate": w54,
  "swim": w55,
  "arm": w56,
  "ear": w57,
  "hand": w58,
  "leg": w59,
  "mouth": w60,
  "biscuits": w61,
  "bread": w62,
  "butter": w63,
  "cheese": w64,
  "chicken": w65,
  "eggs": w66,
  "juice": w67,
  "lemonade": w68,
  "rice": w69,
  "soup": w70,
  "tomatoes": w71,
  "potatoes": w72,
  "get up": w73,
  "get dressed": w74,
  "wash your face": w75,
  "have a shower": w76,
  "have breakfast": w77,
  "have lunch": w78,
  "have dinner": w79,
  "go to bed": w80,
  "walk to school": w81,
  "catch the bus to school": w82,
  "half past": w83,
  "quarter to": w84,
  "art": w85,
  "English": w86,
  "French": w87,
  "geography": w88,
  "history": w89,
  "maths": w90,
  "music": w91,
  "science": w92,
  "catch": w93,
  "meet": w94,
  "see": w95,
  "think": w96,
  "badminton": w97,
  "baseball": w98,
  "basketball": w99,
  "dancing": w100,
  "hockey": w101,
  "running": w102,
  "swimming": w103,
  "table tennis": w104,
  "tennis": w105,
  "oranges": w106,
  "feel better": w107,
  "good for": w108,
  "athletics": w109,
  "board games": w110,
  "coding": w111,
  "cookery": w112,
  "drama": w113,
  "horse riding": w114,
  "judo": w115,
  "yoga": w116,
  "carry the shopping": w117,
  "do the washing-up": w118,
  "feed the cat": w119,
  "walk the dog": w120,
  "band": w121,
  "concert": w122,
  "famous person": w123,
  "fans": w124,
  "movies": w125,
  "newspaper": w126,
  "song": w127,
  "TV show": w128,
};
