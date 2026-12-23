// Tranh cho game từ vựng Prepare 2 (tạo bằng AI, 3D hoạt hình; từ trùng Prepare 1 dùng lại tranh Prepare 1).
import w1 from "./assets/prepare2-words/get-dressed.webp";
import w2 from "./assets/prepare2-words/have-breakfast.webp";
import w3 from "./assets/prepare2-words/cheese.webp";
import w4 from "./assets/prepare2-words/farmer.webp";
import w5 from "./assets/prepare2-words/nurse.webp";
import w6 from "./assets/prepare2-words/gloves.webp";
import w7 from "./assets/prepare2-words/scarf.webp";
import w8 from "./assets/prepare2-words/wallet.webp";
import w9 from "./assets/prepare2-words/lemonade.webp";
import w10 from "./assets/prepare2-words/laptop.webp";
import w11 from "./assets/prepare2-words/smartphone.webp";
import w12 from "./assets/prepare2-words/tablet.webp";
import w13 from "./assets/prepare2-words/cold.webp";
import w14 from "./assets/prepare2-words/bank.webp";
import w15 from "./assets/prepare2-words/cinema.webp";
import w16 from "./assets/prepare2-words/hospital.webp";
import w17 from "./assets/prepare2-words/museum.webp";
import w18 from "./assets/prepare2-words/rabbit.webp";
import w19 from "./assets/prepare2-words/slim.webp";
import w20 from "./assets/prepare2-words/go-cycling.webp";
import w21 from "./assets/prepare2-words/go-sailing.webp";
import w22 from "./assets/prepare2-words/go-skating.webp";
import w23 from "./assets/prepare2-words/go-surfing.webp";
import w24 from "./assets/prepare2-words/play-badminton.webp";
import w25 from "./assets/prepare2-words/play-hockey.webp";
import w26 from "./assets/prepare2-words/play-table-tennis.webp";
import w27 from "./assets/prepare2-words/do-gymnastics.webp";
import w28 from "./assets/prepare2-words/bat.webp";
import w29 from "./assets/prepare2-words/racket.webp";
import w30 from "./assets/prepare2-words/stick.webp";
import w31 from "./assets/prepare2-words/board.webp";
import w32 from "./assets/prepare2-words/wake-up.webp";
import w33 from "./assets/prepare2-words/leave-the-house.webp";
import w34 from "./assets/prepare2-words/tidy-your-room.webp";
import w35 from "./assets/prepare2-words/brush-your-hair.webp";
import w36 from "./assets/prepare2-words/cereal.webp";
import w37 from "./assets/prepare2-words/cucumber.webp";
import w38 from "./assets/prepare2-words/honey.webp";
import w39 from "./assets/prepare2-words/toast.webp";
import w40 from "./assets/prepare2-words/yoghurt.webp";
import w41 from "./assets/prepare2-words/drums.webp";
import w42 from "./assets/prepare2-words/piano.webp";
import w43 from "./assets/prepare2-words/violin.webp";
import w44 from "./assets/prepare2-words/saxophone.webp";
import w45 from "./assets/prepare2-words/electric-guitar.webp";
import w46 from "./assets/prepare2-words/jazz.webp";
import w47 from "./assets/prepare2-words/opera.webp";
import w48 from "./assets/prepare2-words/rap.webp";
import w49 from "./assets/prepare2-words/give-a-concert.webp";
import w50 from "./assets/prepare2-words/go-on-tour.webp";
import w51 from "./assets/prepare2-words/play-in-a-band.webp";
import w52 from "./assets/prepare2-words/record-an-album.webp";
import w53 from "./assets/prepare2-words/amazing.webp";
import w54 from "./assets/prepare2-words/horrible.webp";
import w55 from "./assets/prepare2-words/perfect.webp";
import w56 from "./assets/prepare2-words/afraid.webp";
import w57 from "./assets/prepare2-words/angry.webp";
import w58 from "./assets/prepare2-words/nervous.webp";
import w59 from "./assets/prepare2-words/surprised.webp";
import w60 from "./assets/prepare2-words/interested.webp";
import w61 from "./assets/prepare2-words/sorry.webp";
import w62 from "./assets/prepare2-words/happy.webp";
import w63 from "./assets/prepare2-words/upset.webp";
import w64 from "./assets/prepare2-words/worried.webp";
import w65 from "./assets/prepare2-words/climb.webp";
import w66 from "./assets/prepare2-words/cross.webp";
import w67 from "./assets/prepare2-words/die.webp";
import w68 from "./assets/prepare2-words/publish.webp";
import w69 from "./assets/prepare2-words/receive.webp";
import w70 from "./assets/prepare2-words/travel.webp";
import w71 from "./assets/prepare2-words/castle.webp";
import w72 from "./assets/prepare2-words/church.webp";
import w73 from "./assets/prepare2-words/palace.webp";
import w74 from "./assets/prepare2-words/square.webp";
import w75 from "./assets/prepare2-words/statue.webp";
import w76 from "./assets/prepare2-words/stairs.webp";
import w77 from "./assets/prepare2-words/actor.webp";
import w78 from "./assets/prepare2-words/dentist.webp";
import w79 from "./assets/prepare2-words/engineer.webp";
import w80 from "./assets/prepare2-words/mechanic.webp";
import w81 from "./assets/prepare2-words/pilot.webp";
import w82 from "./assets/prepare2-words/shop-assistant.webp";
import w83 from "./assets/prepare2-words/boss.webp";
import w84 from "./assets/prepare2-words/customers.webp";
import w85 from "./assets/prepare2-words/earn.webp";
import w86 from "./assets/prepare2-words/busy.webp";
import w87 from "./assets/prepare2-words/go-camping.webp";
import w88 from "./assets/prepare2-words/go-sightseeing.webp";
import w89 from "./assets/prepare2-words/lie-on-the-beach.webp";
import w90 from "./assets/prepare2-words/stay-at-a-hotel.webp";
import w91 from "./assets/prepare2-words/take-photos.webp";
import w92 from "./assets/prepare2-words/ride-a-bike.webp";
import w93 from "./assets/prepare2-words/airport.webp";
import w94 from "./assets/prepare2-words/ferry.webp";
import w95 from "./assets/prepare2-words/flight.webp";
import w96 from "./assets/prepare2-words/passport.webp";
import w97 from "./assets/prepare2-words/ticket.webp";
import w98 from "./assets/prepare2-words/tour-guide.webp";
import w99 from "./assets/prepare2-words/armchair.webp";
import w100 from "./assets/prepare2-words/blanket.webp";
import w101 from "./assets/prepare2-words/bookshelf.webp";
import w102 from "./assets/prepare2-words/carpet.webp";
import w103 from "./assets/prepare2-words/chest-of-drawers.webp";
import w104 from "./assets/prepare2-words/curtains.webp";
import w105 from "./assets/prepare2-words/cushion.webp";
import w106 from "./assets/prepare2-words/mirror.webp";
import w107 from "./assets/prepare2-words/draw-pictures.webp";
import w108 from "./assets/prepare2-words/write-a-diary.webp";
import w109 from "./assets/prepare2-words/read-magazines.webp";
import w110 from "./assets/prepare2-words/play-the-guitar.webp";
import w111 from "./assets/prepare2-words/boots.webp";
import w112 from "./assets/prepare2-words/cap.webp";
import w113 from "./assets/prepare2-words/jumper.webp";
import w114 from "./assets/prepare2-words/socks.webp";
import w115 from "./assets/prepare2-words/suit.webp";
import w116 from "./assets/prepare2-words/sunglasses.webp";
import w117 from "./assets/prepare2-words/tie.webp";
import w118 from "./assets/prepare2-words/cork.webp";
import w119 from "./assets/prepare2-words/leather.webp";
import w120 from "./assets/prepare2-words/wool.webp";
import w121 from "./assets/prepare2-words/bill.webp";
import w122 from "./assets/prepare2-words/cash.webp";
import w123 from "./assets/prepare2-words/discount.webp";
import w124 from "./assets/prepare2-words/price.webp";
import w125 from "./assets/prepare2-words/purse.webp";
import w126 from "./assets/prepare2-words/receipt.webp";
import w127 from "./assets/prepare2-words/sale.webp";
import w128 from "./assets/prepare2-words/bought.webp";
import w129 from "./assets/prepare2-words/sold.webp";
import w130 from "./assets/prepare2-words/famous-for.webp";
import w131 from "./assets/prepare2-words/sneakers.webp";
import w132 from "./assets/prepare2-words/burger.webp";
import w133 from "./assets/prepare2-words/chips.webp";
import w134 from "./assets/prepare2-words/grapes.webp";
import w135 from "./assets/prepare2-words/mineral-water.webp";
import w136 from "./assets/prepare2-words/mushroom.webp";
import w137 from "./assets/prepare2-words/noodles.webp";
import w138 from "./assets/prepare2-words/omelette.webp";
import w139 from "./assets/prepare2-words/pancakes.webp";
import w140 from "./assets/prepare2-words/salad.webp";
import w141 from "./assets/prepare2-words/seafood.webp";
import w142 from "./assets/prepare2-words/strawberry.webp";
import w143 from "./assets/prepare2-words/headphones.webp";
import w144 from "./assets/prepare2-words/printer.webp";
import w145 from "./assets/prepare2-words/screen.webp";
import w146 from "./assets/prepare2-words/keyboard.webp";
import w147 from "./assets/prepare2-words/chat-online.webp";
import w148 from "./assets/prepare2-words/download.webp";
import w149 from "./assets/prepare2-words/software.webp";
import w150 from "./assets/prepare2-words/virus.webp";
import w151 from "./assets/prepare2-words/surf-the-internet.webp";
import w152 from "./assets/prepare2-words/a-headache.webp";
import w153 from "./assets/prepare2-words/a-temperature.webp";
import w154 from "./assets/prepare2-words/broken-arm.webp";
import w155 from "./assets/prepare2-words/toothache.webp";
import w156 from "./assets/prepare2-words/stomach-ache.webp";
import w157 from "./assets/prepare2-words/sick.webp";
import w158 from "./assets/prepare2-words/hurt.webp";
import w159 from "./assets/prepare2-words/get-fit.webp";
import w160 from "./assets/prepare2-words/have-a-rest.webp";
import w161 from "./assets/prepare2-words/eat-well.webp";
import w162 from "./assets/prepare2-words/enter-a-race.webp";
import w163 from "./assets/prepare2-words/bridge.webp";
import w164 from "./assets/prepare2-words/bus-stop.webp";
import w165 from "./assets/prepare2-words/car-park.webp";
import w166 from "./assets/prepare2-words/library.webp";
import w167 from "./assets/prepare2-words/post-office.webp";
import w168 from "./assets/prepare2-words/roundabout.webp";
import w169 from "./assets/prepare2-words/traffic-lights.webp";
import w170 from "./assets/prepare2-words/raincoat.webp";
import w171 from "./assets/prepare2-words/cliff.webp";
import w172 from "./assets/prepare2-words/island.webp";
import w173 from "./assets/prepare2-words/field.webp";
import w174 from "./assets/prepare2-words/deep.webp";
import w175 from "./assets/prepare2-words/wide.webp";
import w176 from "./assets/prepare2-words/cloudy.webp";
import w177 from "./assets/prepare2-words/foggy.webp";
import w178 from "./assets/prepare2-words/icy.webp";
import w179 from "./assets/prepare2-words/rainy.webp";

export const PREPARE2_ART = {
  "get dressed": w1,
  "have breakfast": w2,
  "cheese": w3,
  "farmer": w4,
  "nurse": w5,
  "gloves": w6,
  "scarf": w7,
  "wallet": w8,
  "lemonade": w9,
  "laptop": w10,
  "smartphone": w11,
  "tablet": w12,
  "cold": w13,
  "bank": w14,
  "cinema": w15,
  "hospital": w16,
  "museum": w17,
  "rabbit": w18,
  "slim": w19,
  "go cycling": w20,
  "go sailing": w21,
  "go skating": w22,
  "go surfing": w23,
  "play badminton": w24,
  "play hockey": w25,
  "play table tennis": w26,
  "do gymnastics": w27,
  "bat": w28,
  "racket": w29,
  "stick": w30,
  "board": w31,
  "wake up": w32,
  "leave the house": w33,
  "tidy your room": w34,
  "brush your hair": w35,
  "cereal": w36,
  "cucumber": w37,
  "honey": w38,
  "toast": w39,
  "yoghurt": w40,
  "drums": w41,
  "piano": w42,
  "violin": w43,
  "saxophone": w44,
  "electric guitar": w45,
  "jazz": w46,
  "opera": w47,
  "rap": w48,
  "give a concert": w49,
  "go on tour": w50,
  "play in a band": w51,
  "record an album": w52,
  "amazing": w53,
  "horrible": w54,
  "perfect": w55,
  "afraid": w56,
  "angry": w57,
  "nervous": w58,
  "surprised": w59,
  "interested": w60,
  "sorry": w61,
  "happy": w62,
  "upset": w63,
  "worried": w64,
  "climb": w65,
  "cross": w66,
  "die": w67,
  "publish": w68,
  "receive": w69,
  "travel": w70,
  "castle": w71,
  "church": w72,
  "palace": w73,
  "square": w74,
  "statue": w75,
  "stairs": w76,
  "actor": w77,
  "dentist": w78,
  "engineer": w79,
  "mechanic": w80,
  "pilot": w81,
  "shop assistant": w82,
  "boss": w83,
  "customers": w84,
  "earn": w85,
  "busy": w86,
  "go camping": w87,
  "go sightseeing": w88,
  "lie on the beach": w89,
  "stay at a hotel": w90,
  "take photos": w91,
  "ride a bike": w92,
  "airport": w93,
  "ferry": w94,
  "flight": w95,
  "passport": w96,
  "ticket": w97,
  "tour guide": w98,
  "armchair": w99,
  "blanket": w100,
  "bookshelf": w101,
  "carpet": w102,
  "chest of drawers": w103,
  "curtains": w104,
  "cushion": w105,
  "mirror": w106,
  "draw pictures": w107,
  "write a diary": w108,
  "read magazines": w109,
  "play the guitar": w110,
  "boots": w111,
  "cap": w112,
  "jumper": w113,
  "socks": w114,
  "suit": w115,
  "sunglasses": w116,
  "tie": w117,
  "cork": w118,
  "leather": w119,
  "wool": w120,
  "bill": w121,
  "cash": w122,
  "discount": w123,
  "price": w124,
  "purse": w125,
  "receipt": w126,
  "sale": w127,
  "bought": w128,
  "sold": w129,
  "famous for": w130,
  "sneakers": w131,
  "burger": w132,
  "chips": w133,
  "grapes": w134,
  "mineral water": w135,
  "mushroom": w136,
  "noodles": w137,
  "omelette": w138,
  "pancakes": w139,
  "salad": w140,
  "seafood": w141,
  "strawberry": w142,
  "headphones": w143,
  "printer": w144,
  "screen": w145,
  "keyboard": w146,
  "chat online": w147,
  "download": w148,
  "software": w149,
  "virus": w150,
  "surf the internet": w151,
  "a headache": w152,
  "a temperature": w153,
  "broken arm": w154,
  "toothache": w155,
  "stomach ache": w156,
  "sick": w157,
  "hurt": w158,
  "get fit": w159,
  "have a rest": w160,
  "eat well": w161,
  "enter a race": w162,
  "bridge": w163,
  "bus stop": w164,
  "car park": w165,
  "library": w166,
  "post office": w167,
  "roundabout": w168,
  "traffic lights": w169,
  "raincoat": w170,
  "cliff": w171,
  "island": w172,
  "field": w173,
  "deep": w174,
  "wide": w175,
  "cloudy": w176,
  "foggy": w177,
  "icy": w178,
  "rainy": w179,
};
