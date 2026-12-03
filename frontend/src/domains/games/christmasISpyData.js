// Dữ liệu game Christmas I-Spy Count, tách tự động từ file HTML của giáo viên.
// p: tâm vòng khoanh, r: bán kính, box: vùng bấm [x1, y1, x2, y2] theo pixel ảnh gốc.
import round1Scene from "./assets/christmas-i-spy/round1-scene.jpg";
import r1Item1 from "./assets/christmas-i-spy/round1-candy-canes.jpg";
import r1Item2 from "./assets/christmas-i-spy/round1-jingle-bells.jpg";
import r1Item3 from "./assets/christmas-i-spy/round1-pink-stars.jpg";
import r1Item4 from "./assets/christmas-i-spy/round1-elves.jpg";
import r1Item5 from "./assets/christmas-i-spy/round1-snowflakes.jpg";
import r1Item6 from "./assets/christmas-i-spy/round1-reindeer.jpg";
import r1Item7 from "./assets/christmas-i-spy/round1-wrapped-gifts.jpg";
import r1Item8 from "./assets/christmas-i-spy/round1-ornament-balls.jpg";
import r1Item9 from "./assets/christmas-i-spy/round1-gingerbread-men.jpg";
import round2Scene from "./assets/christmas-i-spy/round2-scene.jpg";
import r2Item1 from "./assets/christmas-i-spy/round2-red-baubles.jpg";
import r2Item2 from "./assets/christmas-i-spy/round2-red-bows.jpg";
import r2Item3 from "./assets/christmas-i-spy/round2-pine-cones.jpg";
import r2Item4 from "./assets/christmas-i-spy/round2-gold-stars.jpg";
import r2Item5 from "./assets/christmas-i-spy/round2-presents.jpg";
import r2Item6 from "./assets/christmas-i-spy/round2-candles.jpg";
import r2Item7 from "./assets/christmas-i-spy/round2-stocking.jpg";
import r2Item8 from "./assets/christmas-i-spy/round2-snow-globe.jpg";
import r2Item9 from "./assets/christmas-i-spy/round2-puppy.jpg";
import r2Item10 from "./assets/christmas-i-spy/round2-sled.jpg";
import r2Item11 from "./assets/christmas-i-spy/round2-wreath.jpg";
import r2Item12 from "./assets/christmas-i-spy/round2-snowflake.jpg";
import round3Scene from "./assets/christmas-i-spy/round3-scene.jpg";
import r3Item1 from "./assets/christmas-i-spy/round3-snowman.jpg";
import r3Item2 from "./assets/christmas-i-spy/round3-penguins.jpg";
import r3Item3 from "./assets/christmas-i-spy/round3-polar-bear.jpg";
import r3Item4 from "./assets/christmas-i-spy/round3-seal.jpg";
import r3Item5 from "./assets/christmas-i-spy/round3-arctic-fox.jpg";
import r3Item6 from "./assets/christmas-i-spy/round3-deer.jpg";
import r3Item7 from "./assets/christmas-i-spy/round3-squirrel.jpg";
import r3Item8 from "./assets/christmas-i-spy/round3-rabbits.jpg";
import r3Item9 from "./assets/christmas-i-spy/round3-owl.jpg";
import r3Item10 from "./assets/christmas-i-spy/round3-fox.jpg";
import r3Item11 from "./assets/christmas-i-spy/round3-winter-birds.jpg";
import r3Item12 from "./assets/christmas-i-spy/round3-snow-crystals.jpg";
import r3Item13 from "./assets/christmas-i-spy/round3-pine-cones.jpg";
import r3Item14 from "./assets/christmas-i-spy/round3-holly.jpg";

export const CHRISTMAS_ROUNDS = [
  {
    title: "Christmas I-Spy Count!",
    credit: "redcheeksgirl.com",
    width: 887,
    height: 546,
    image: round1Scene,
    items: [
      {
        name: "Candy canes",
        icon: r1Item1,
        spots: [
          { p: [292, 57], r: 25, box: [267, 27, 317, 89], round: false },
          { p: [35, 217], r: 25, box: [17, 180, 57, 253], round: false },
          { p: [213, 248], r: 25, box: [190, 230, 236, 285], round: false },
          { p: [43, 508], r: 25, box: [13, 483, 73, 533], round: false },
          { p: [390, 506], r: 25, box: [373, 476, 407, 540], round: false },
          { p: [538, 355], r: 25, box: [518, 318, 558, 395], round: false },
        ],
      },
      {
        name: "Jingle bells",
        icon: r1Item2,
        spots: [
          { p: [123, 67], r: 25, box: [98, 42, 148, 92], round: true },
          { p: [189, 100], r: 25, box: [164, 75, 214, 125], round: true },
          { p: [128, 257], r: 25, box: [103, 232, 153, 282], round: true },
          { p: [280, 288], r: 25, box: [255, 263, 305, 313], round: true },
          { p: [107, 511], r: 25, box: [82, 486, 132, 536], round: true },
          { p: [571, 525], r: 25, box: [546, 500, 596, 550], round: true },
          { p: [765, 361], r: 25, box: [740, 336, 790, 386], round: true },
        ],
      },
      {
        name: "Pink stars",
        icon: r1Item3,
        spots: [
          { p: [242, 43], r: 25, box: [219, 20, 265, 66], round: true },
          { p: [277, 133], r: 25, box: [254, 110, 300, 156], round: true },
          { p: [398, 94], r: 25, box: [375, 71, 421, 117], round: true },
          { p: [408, 49], r: 25, box: [385, 26, 431, 72], round: true },
          { p: [328, 247], r: 25, box: [305, 224, 351, 270], round: true },
          { p: [571, 32], r: 25, box: [548, 9, 594, 55], round: true },
          { p: [868, 184], r: 25, box: [845, 161, 891, 207], round: true },
          { p: [689, 241], r: 25, box: [666, 218, 712, 264], round: true },
        ],
      },
      {
        name: "Elves",
        icon: r1Item4,
        spots: [
          { p: [72, 60], r: 25, box: [9, 0, 123, 168], round: false },
          { p: [818, 117], r: 25, box: [766, 30, 880, 248], round: false },
          { p: [380, 340], r: 25, box: [320, 273, 423, 456], round: false },
          { p: [571, 323], r: 25, box: [523, 273, 626, 420], round: false },
          { p: [818, 360], r: 25, box: [768, 290, 883, 460], round: false },
        ],
      },
      {
        name: "Snowflakes",
        icon: r1Item5,
        spots: [
          { p: [135, 28], r: 25, box: [107, 0, 163, 56], round: true },
          { p: [364, 40], r: 25, box: [336, 12, 392, 68], round: true },
          { p: [307, 188], r: 25, box: [279, 160, 335, 216], round: true },
          { p: [23, 272], r: 25, box: [-5, 244, 51, 300], round: true },
          { p: [604, 85], r: 25, box: [576, 57, 632, 113], round: true },
          { p: [860, 37], r: 25, box: [832, 9, 888, 65], round: true },
        ],
      },
      {
        name: "Reindeer",
        icon: r1Item6,
        spots: [
          { p: [97, 406], r: 25, box: [8, 310, 165, 478], round: false },
          { p: [690, 373], r: 25, box: [636, 273, 763, 438], round: false },
        ],
      },
      {
        name: "Wrapped gifts",
        icon: r1Item7,
        spots: [
          { p: [23, 363], r: 25, box: [0, 330, 65, 411], round: false },
          { p: [67, 391], r: 25, box: [38, 371, 95, 412], round: false },
          { p: [193, 390], r: 25, box: [152, 343, 235, 432], round: false },
          { p: [269, 408], r: 25, box: [232, 370, 306, 447], round: false },
          { p: [420, 403], r: 25, box: [392, 363, 455, 440], round: false },
          { p: [493, 476], r: 25, box: [461, 432, 531, 515], round: false },
          { p: [768, 503], r: 25, box: [726, 472, 810, 538], round: false },
          { p: [770, 180], r: 25, box: [743, 148, 798, 210], round: false },
        ],
      },
      {
        name: "Ornament balls",
        icon: r1Item8,
        spots: [
          { p: [330, 107], r: 25, box: [309, 86, 351, 128], round: true },
          { p: [145, 138], r: 25, box: [124, 117, 166, 159], round: true },
          { p: [125, 185], r: 25, box: [104, 164, 146, 206], round: true },
          { p: [219, 183], r: 25, box: [198, 162, 240, 204], round: true },
          { p: [174, 215], r: 25, box: [153, 194, 195, 236], round: true },
          { p: [261, 240], r: 25, box: [240, 219, 282, 261], round: true },
          { p: [83, 267], r: 25, box: [62, 246, 104, 288], round: true },
          { p: [207, 308], r: 25, box: [186, 287, 228, 329], round: true },
          { p: [247, 336], r: 25, box: [226, 315, 268, 357], round: true },
          { p: [193, 493], r: 25, box: [172, 472, 214, 514], round: true },
          { p: [252, 495], r: 25, box: [231, 474, 273, 516], round: true },
          { p: [428, 513], r: 25, box: [407, 492, 449, 534], round: true },
          { p: [658, 486], r: 25, box: [637, 465, 679, 507], round: true },
          { p: [858, 486], r: 25, box: [837, 465, 879, 507], round: true },
        ],
      },
      {
        name: "Gingerbread men",
        icon: r1Item9,
        spots: [
          { p: [314, 488], r: 25, box: [287, 453, 342, 526], round: false },
          { p: [592, 455], r: 25, box: [565, 420, 620, 491], round: false },
        ],
      },
    ],
  },
  {
    title: "Teddy Bear I-Spy!",
    credit: "Pomoce dydaktyczne i nie tylko",
    width: 1028,
    height: 726,
    image: round2Scene,
    items: [
      {
        name: "Red baubles",
        icon: r2Item1,
        spots: [
          { p: [372, 392], r: 39, box: [333, 344, 411, 441], round: false },
          { p: [571, 304], r: 37, box: [534, 261, 608, 348], round: false },
          { p: [485, 463], r: 36, box: [449, 421, 521, 506], round: false },
        ],
      },
      {
        name: "Red bows",
        icon: r2Item2,
        spots: [
          { p: [456, 201], r: 35, box: [411, 166, 501, 236], round: false },
          { p: [472, 357], r: 36, box: [428, 321, 516, 394], round: false },
          { p: [789, 96], r: 45, box: [744, 51, 834, 141], round: false },
          { p: [908, 37], r: 31, box: [868, 6, 948, 68], round: false },
          { p: [903, 123], r: 24, box: [871, 101, 936, 146], round: false },
        ],
      },
      {
        name: "Pine cones",
        icon: r2Item3,
        spots: [
          { p: [532, 239], r: 31, box: [501, 204, 564, 274], round: false },
          { p: [640, 390], r: 29, box: [611, 359, 669, 421], round: false },
        ],
      },
      {
        name: "Gold stars",
        icon: r2Item4,
        spots: [
          { p: [496, 48], r: 55, box: [431, -9, 561, 106], round: false },
          { p: [576, 186], r: 32, box: [541, 154, 611, 218], round: false },
          { p: [561, 407], r: 35, box: [526, 371, 596, 444], round: false },
        ],
      },
      {
        name: "Presents",
        icon: r2Item5,
        spots: [
          { p: [166, 653], r: 52, box: [89, 601, 244, 706], round: false },
          { p: [327, 587], r: 43, box: [284, 534, 371, 641], round: false },
          { p: [381, 532], r: 47, box: [334, 484, 429, 581], round: false },
          { p: [636, 527], r: 55, box: [556, 456, 716, 598], round: false },
        ],
      },
      {
        name: "Candles",
        icon: r2Item6,
        spots: [
          { p: [849, 212], r: 24, box: [832, 176, 866, 248], round: false },
          { p: [882, 219], r: 24, box: [867, 191, 898, 248], round: false },
        ],
      },
      {
        name: "Stocking",
        icon: r2Item7,
        spots: [
          { p: [932, 316], r: 44, box: [888, 261, 976, 372], round: false },
        ],
      },
      {
        name: "Snow globe",
        icon: r2Item8,
        spots: [
          { p: [966, 196], r: 50, box: [916, 144, 1016, 248], round: false },
        ],
      },
      {
        name: "Puppy",
        icon: r2Item9,
        spots: [
          { p: [461, 603], r: 55, box: [358, 511, 564, 696], round: false },
        ],
      },
      {
        name: "Sled",
        icon: r2Item10,
        spots: [
          { p: [689, 662], r: 55, box: [574, 601, 804, 724], round: false },
        ],
      },
      {
        name: "Wreath",
        icon: r2Item11,
        spots: [
          { p: [910, 74], r: 55, box: [834, 4, 986, 144], round: false },
        ],
      },
      {
        name: "Snowflake",
        icon: r2Item12,
        spots: [
          { p: [143, 61], r: 24, box: [124, 39, 162, 83], round: false },
        ],
      },
    ],
  },
  {
    title: "Winter Hide and Seek!",
    credit: "",
    width: 736,
    height: 752,
    image: round3Scene,
    items: [
      {
        name: "Snowman",
        icon: r3Item1,
        spots: [
          { p: [619, 495], r: 48, box: [555, 400, 683, 591], round: false },
        ],
      },
      {
        name: "Penguins",
        icon: r3Item2,
        spots: [
          { p: [309, 295], r: 29, box: [280, 247, 338, 343], round: false },
          { p: [408, 476], r: 40, box: [368, 425, 448, 528], round: false },
        ],
      },
      {
        name: "Polar bear",
        icon: r3Item3,
        spots: [
          { p: [100, 448], r: 48, box: [38, 378, 163, 518], round: false },
        ],
      },
      {
        name: "Seal",
        icon: r3Item4,
        spots: [
          { p: [477, 403], r: 22, box: [445, 381, 510, 425], round: false },
        ],
      },
      {
        name: "Arctic fox",
        icon: r3Item5,
        spots: [
          { p: [440, 187], r: 25, box: [406, 162, 475, 212], round: false },
        ],
      },
      {
        name: "Deer",
        icon: r3Item6,
        spots: [
          { p: [113, 293], r: 41, box: [72, 233, 155, 353], round: false },
          { p: [569, 172], r: 28, box: [541, 123, 598, 222], round: false },
        ],
      },
      {
        name: "Squirrel",
        icon: r3Item7,
        spots: [
          { p: [296, 120], r: 38, box: [255, 82, 338, 158], round: false },
        ],
      },
      {
        name: "Rabbits",
        icon: r3Item8,
        spots: [
          { p: [173, 226], r: 21, box: [152, 195, 195, 258], round: false },
          { p: [272, 496], r: 18, box: [255, 468, 290, 525], round: false },
        ],
      },
      {
        name: "Owl",
        icon: r3Item9,
        spots: [
          { p: [103, 103], r: 31, box: [72, 68, 135, 138], round: false },
        ],
      },
      {
        name: "Fox",
        icon: r3Item10,
        spots: [
          { p: [202, 611], r: 37, box: [165, 573, 240, 650], round: false },
        ],
      },
      {
        name: "Winter birds",
        icon: r3Item11,
        spots: [
          { p: [192, 121], r: 21, box: [167, 100, 218, 142], round: false },
          { p: [709, 346], r: 21, box: [688, 323, 730, 370], round: false },
        ],
      },
      {
        name: "Snow crystals",
        icon: r3Item12,
        spots: [
          { p: [22, 159], r: 22, box: [0, 130, 45, 188], round: false },
          { p: [231, 300], r: 19, box: [212, 277, 250, 323], round: false },
          { p: [489, 57], r: 34, box: [455, 22, 523, 93], round: false },
        ],
      },
      {
        name: "Pine cones",
        icon: r3Item13,
        spots: [
          { p: [318, 522], r: 18, box: [302, 506, 334, 538], round: false },
          { p: [233, 719], r: 26, box: [205, 693, 262, 746], round: false },
        ],
      },
      {
        name: "Holly",
        icon: r3Item14,
        spots: [
          { p: [133, 637], r: 34, box: [95, 603, 172, 671], round: false },
          { p: [678, 591], r: 25, box: [653, 565, 703, 618], round: false },
          { p: [189, 335], r: 18, box: [175, 323, 203, 347], round: false },
          { p: [208, 424], r: 18, box: [195, 413, 222, 436], round: false },
        ],
      },
    ],
  },
];
